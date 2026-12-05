import React from 'react';
import { HubProvider, useHub } from './context/HubContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { DigitalShopPage } from './pages/DigitalShopPage.tsx';
import { ProductDetailPage } from './pages/ProductDetailPage.tsx';
import { AiAppsPage } from './pages/AiAppsPage.tsx';
import { AiAcademyPage } from './pages/AiAcademyPage.tsx';
import { CorporateSolutionsPage } from './pages/CorporateSolutionsPage.tsx';
import { CreativeStudioPage } from './pages/CreativeStudioPage.tsx';
import { MembershipPage } from './pages/MembershipPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';

const HubShell: React.FC = () => {
  const { activePage, toastMessage } = useHub();

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage />;
      case 'shop':
        return <DigitalShopPage />;
      case 'product-detail':
        return <ProductDetailPage />;
      case 'apps':
        return <AiAppsPage />;
      case 'academy':
        return <AiAcademyPage />;
      case 'corporate':
        return <CorporateSolutionsPage />;
      case 'studio':
        return <CreativeStudioPage />;
      case 'membership':
        return <MembershipPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'customer-dashboard':
        return <CustomerDashboardPage />;
      case 'admin-dashboard':
        return <AdminDashboardPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <CartDrawer />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-brand-accent/30 bg-brand-deep px-4 py-3 text-xs font-medium text-white shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <HubProvider>
      <HubShell />
    </HubProvider>
  );
}
