import * as crypto from 'crypto';
import * as functions from 'firebase-functions/v1';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { error as logError } from 'firebase-functions/logger';
import * as admin from 'firebase-admin';

admin.initializeApp();

function getPaystackSecret(): string {
  const cfg = functions.config().paystack as { secret?: string } | undefined;
  if (cfg?.secret) return String(cfg.secret).trim();
  const env = process.env.PAYSTACK_SECRET_KEY;
  if (env) return env.trim();
  throw new Error('Missing Paystack secret: set functions.config paystack.secret or PAYSTACK_SECRET_KEY');
}

function getPublicAppUrl(): string {
  const cfg = functions.config().app as { url?: string } | undefined;
  if (cfg?.url) return String(cfg.url).replace(/\/$/, '');
  const env = process.env.APP_PUBLIC_URL;
  if (env) return env.replace(/\/$/, '');
  return 'http://localhost:5173';
}

/**
 * Client calls this after creating an order with status awaiting_payment.
 * Initializes a Paystack transaction and returns the hosted payment URL.
 *
 * Gen-2 callable with explicit CORS so browser preflight from localhost / production web origins succeeds.
 */
export const initPaystack = onCall(
  { region: 'us-central1', cors: true },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Sign in required');
    }
    const orderId = request.data?.orderId as string | undefined;
    if (!orderId) {
      throw new HttpsError('invalid-argument', 'orderId is required');
    }

    const secret = getPaystackSecret();
    const db = admin.firestore();
    const ref = db.collection('orders').doc(orderId);
    const snap = await ref.get();
    if (!snap.exists) {
      throw new HttpsError('not-found', 'Order not found');
    }
    const o = snap.data()!;
    if (o.userId !== request.auth.uid) {
      throw new HttpsError('permission-denied', 'Not your order');
    }
    if (o.paymentStatus !== 'pending' || o.status !== 'awaiting_payment') {
      throw new HttpsError('failed-precondition', 'This order is not awaiting payment');
    }

    const email = (o.customerEmail as string) || (request.auth.token.email as string | undefined);
    if (!email) {
      throw new HttpsError('failed-precondition', 'Order has no customer email');
    }

    const amountKobo = Math.round(Number(o.total) * 100);
    if (!Number.isFinite(amountKobo) || amountKobo < 100) {
      throw new HttpsError('failed-precondition', 'Invalid order total');
    }

    const callbackUrl = `${getPublicAppUrl()}/order/${orderId}`;

    const res = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        amount: amountKobo,
        reference: orderId,
        callback_url: callbackUrl,
        metadata: { orderId, userId: request.auth.uid },
      }),
    });

    const json = (await res.json()) as {
      status: boolean;
      message?: string;
      data?: { authorization_url: string; access_code: string };
    };

    if (!json.status || !json.data?.authorization_url) {
      logError('Paystack initialize failed', json);
      throw new HttpsError('internal', json.message || 'Could not start Paystack checkout');
    }

    await ref.update({
      paystackReference: orderId,
      paystackAccessCode: json.data.access_code ?? null,
    });

    return { authorizationUrl: json.data.authorization_url };
  }
);

/**
 * Paystack webhook — configure URL in Paystack Dashboard → Settings → Webhooks.
 * URL: https://<region>-<project>.cloudfunctions.net/paystackWebhook
 */
export const paystackWebhook = functions.https.onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed');
    return;
  }

  let secret: string;
  try {
    secret = getPaystackSecret();
  } catch (e) {
    functions.logger.error(e);
    res.status(500).send('Misconfigured');
    return;
  }

  const signature = req.headers['x-paystack-signature'] as string | undefined;
  const rawBody = (req as functions.https.Request).rawBody;

  if (!rawBody || !signature) {
    res.status(400).send('Missing signature or body');
    return;
  }

  const hash = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
  if (hash !== signature) {
    res.status(400).send('Invalid signature');
    return;
  }

  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(rawBody.toString());
  } catch {
    res.status(400).send('Invalid JSON');
    return;
  }

  if (event.event === 'charge.success' && event.data?.reference) {
    const reference = event.data.reference;
    const verifyRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${secret}` } }
    );
    const verifyJson = (await verifyRes.json()) as {
      status: boolean;
      data?: { status?: string };
    };

    if (verifyJson.status && verifyJson.data?.status === 'success') {
      const orderRef = admin.firestore().collection('orders').doc(reference);
      const doc = await orderRef.get();
      if (doc.exists) {
        await orderRef.update({
          paymentStatus: 'paid',
          status: 'preparing',
          etaMinutesMin: 25,
          etaMinutesMax: 35,
          progress: 0.25,
          kitchenNote:
            'The chef is putting the finishing touches on your order. Quality takes time!',
          courierName: 'Tunde Afolabi',
          paidAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
    }
  }

  res.status(200).json({ received: true });
});
