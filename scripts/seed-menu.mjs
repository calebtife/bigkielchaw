#!/usr/bin/env node
/**
 * Seeds Firestore `menuItems` from scripts/menu-seed.json.
 *
 * Prerequisites:
 *   npm install firebase-admin
 *   export GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccount.json
 *   (or use gcloud application-default login for local dev)
 *
 *   Optional: FIREBASE_PROJECT_ID=your-project-id
 */
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

import admin from 'firebase-admin';

const items = JSON.parse(readFileSync(join(__dirname, 'menu-seed.json'), 'utf8'));

if (!admin.apps.length) {
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT;
  admin.initializeApp(projectId ? { projectId } : {});
}

const db = admin.firestore();

async function main() {
  let n = 0;
  for (const item of items) {
    await db.collection('menuItems').add({
      ...item,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    n += 1;
  }
  console.log(`Seeded ${n} menu items into menuItems.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
