import { Link } from 'react-router';
import { Facebook, Instagram, Twitter } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="mt-auto w-full bg-zinc-100 px-4 py-10 dark:bg-zinc-950 sm:px-6">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 border-t border-zinc-200 pt-10 dark:border-zinc-800 md:grid-cols-4 md:gap-10">
        <div>
          <div className="mb-4 font-headline text-xl font-black text-primary">Big Kiel&apos;s Chaw</div>
          <p className="mb-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Redefining the fast food experience with premium ingredients and editorial flair.
          </p>
          <div className="flex gap-4 text-zinc-400">
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-primary"
              aria-label="Facebook"
            >
              <Facebook className="size-5" />
            </a>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-primary"
              aria-label="Instagram"
            >
              <Instagram className="size-5" />
            </a>
            <a
              href="https://twitter.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-primary"
              aria-label="X (Twitter)"
            >
              <Twitter className="size-5" />
            </a>
          </div>
        </div>
        <div>
          <h4 className="mb-4 font-bold text-on-surface dark:text-zinc-100">Navigation</h4>
          <ul className="space-y-3 text-sm">
            <li>
              <Link
                to="/menu"
                className="text-zinc-500 decoration-primary underline-offset-4 transition-all hover:text-primary hover:underline"
              >
                Menu
              </Link>
            </li>
            <li>
              <Link
                to="/location"
                className="text-zinc-500 decoration-primary underline-offset-4 transition-all hover:text-primary hover:underline"
              >
                Locations
              </Link>
            </li>
            <li>
              <Link
                to="/cart"
                className="text-zinc-500 decoration-primary underline-offset-4 transition-all hover:text-primary hover:underline"
              >
                Cart
              </Link>
            </li>
            <li>
              <Link
                to="/dashboard"
                className="text-zinc-500 decoration-primary underline-offset-4 transition-all hover:text-primary hover:underline"
              >
                Account
              </Link>
            </li>
            <li>
              <Link
                to="/settings"
                className="text-zinc-500 decoration-primary underline-offset-4 transition-all hover:text-primary hover:underline"
              >
                Settings
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-bold text-on-surface dark:text-zinc-100">Company</h4>
          <ul className="space-y-3 text-sm">
            <li>
              <a
                href="mailto:hello@bigkielschaw.com?subject=Privacy%20policy"
                className="text-zinc-500 decoration-primary underline-offset-4 transition-all hover:text-primary hover:underline"
              >
                Privacy Policy
              </a>
            </li>
            <li>
              <a
                href="mailto:hello@bigkielschaw.com?subject=Terms%20of%20service"
                className="text-zinc-500 decoration-primary underline-offset-4 transition-all hover:text-primary hover:underline"
              >
                Terms of Service
              </a>
            </li>
            <li>
              <Link
                to="/location"
                className="text-zinc-500 decoration-primary underline-offset-4 transition-all hover:text-primary hover:underline"
              >
                Contact &amp; locations
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-bold text-on-surface dark:text-zinc-100">Newsletter</h4>
          <p className="mb-4 text-sm text-zinc-500">Get the latest deals and new menu drops.</p>
          <div className="flex flex-col gap-3">
            <input
              type="email"
              placeholder="Email address"
              className="rounded-full border-none bg-white px-5 py-3 text-sm text-on-surface placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary dark:bg-zinc-900 dark:text-zinc-100"
            />
            <button
              type="button"
              className="rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-container"
            >
              Subscribe
            </button>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-zinc-200/50 pt-8 md:flex-row dark:border-zinc-800">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          © {new Date().getFullYear()} Big Kiel&apos;s Chaw. Crafted for the Culinary Canvas.
        </p>
        <div className="flex gap-6 text-xs text-zinc-400">
          <span>English (US)</span>
          <span>NGN</span>
        </div>
      </div>
    </footer>
  );
};
