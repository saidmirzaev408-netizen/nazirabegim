import { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { CartProvider } from './context/CartContext';
import { usePath } from './router';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import CartDrawer from './components/CartDrawer';

function AppRoutes() {
  const path = usePath();
  const { t } = useLanguage();

  // Update the browser tab title for each page and language
  useEffect(() => {
    if (path === '/login') document.title = t.loginTitle;
    else if (path === '/register') document.title = t.registerTitle;
    else document.title = t.siteTitle;
  }, [path, t]);

  return (
    <>
      {path === '/login' || path === '/register' ? (
        <AuthPage mode={path === '/login' ? 'login' : 'register'} />
      ) : (
        <HomePage />
      )}
      <CartDrawer />
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
