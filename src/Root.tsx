import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileNav } from './components/MobileNav';
import { Toaster } from 'sonner';

export const Root = () => {
  const { pathname } = useLocation();
  const minimal =
    pathname === '/login' ||
    pathname === '/signup' ||
    pathname === '/checkout' ||
    pathname.startsWith('/admin');
  const hideMobileNav = pathname.startsWith('/product/');

  if (minimal) {
    return (
      <>
        <ScrollRestoration />
        <Outlet />
        <Toaster position="top-center" richColors />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollRestoration />
      <Navbar />
      <main className={`flex-1 ${hideMobileNav ? 'pb-0' : 'pb-20'} md:pb-0`}>
        <Outlet />
      </main>
      <Footer />
      {!hideMobileNav && <MobileNav />}
      <Toaster position="top-center" richColors />
    </div>
  );
};