import { useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { CartProvider } from './context/CartContext';
import { usePath } from './router';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import AdminPage from './pages/AdminPage';
import CartDrawer from './components/CartDrawer';
import OfflineGate from './components/ui/OfflineGate';

function AppRoutes() {
  const path = usePath();
  const { t } = useLanguage();
  const { user } = useAuth();
  const accountKey = user?.id || user?.email?.toLowerCase() || 'guest';

  // Update the browser tab title for each page and language
  useEffect(() => {
    if (path === '/admin') document.title = 'Admin Panel – Nazirabegim';
    else if (path === '/login') document.title = t.loginTitle;
    else if (path === '/register') document.title = t.registerTitle;
    else document.title = t.siteTitle;
  }, [path, t]);

  if (path === '/admin') {
    return <AdminPage />;
  }

  return (
    <>
      {path === '/login' || path === '/register' ? (
        <AuthPage mode={path === '/login' ? 'login' : 'register'} />
      ) : (
        <HomePage key={accountKey} />
      )}
      <CartDrawer key={accountKey} />
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <OfflineGate>
        <AuthProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </AuthProvider>
      </OfflineGate>
    </LanguageProvider>
  );
}
