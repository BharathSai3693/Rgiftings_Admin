import { useEffect, useState } from 'react';
import './App.css';
import { SiteHeader } from './components/layout/SiteHeader';
import { AppRoutes } from './components/layout/AppRoutes';
import { CartContext } from './context/CartContext';
import { useAppRouter } from './hooks/useHashRouter';
import { useCartManager } from './hooks/useCartManager';
import { useProductsData } from './hooks/useProductsData';
import { useAttributesData } from './hooks/useAttributesData';
import { useProductAdmin } from './hooks/useProductAdmin';
import { useAttributeAdmin } from './hooks/useAttributeAdmin';
import { useOrderCheckout } from './hooks/useOrderCheckout';
import { useOrdersData } from './hooks/useOrdersData';
import { firebaseAuth } from './config/firebase';
import { signOut } from 'firebase/auth';

export default function App() {
  const [toast, setToast] = useState({ type: 'info', message: 'Loading…' });
  const [authUser, setAuthUser] = useState(() => {
    try {
      const raw = localStorage.getItem('rgiftings_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const { route, navigate } = useAppRouter();
  const { cartItems, cartValue } = useCartManager(setToast);
  const { products, setProducts, loadingProducts, loadProducts } = useProductsData(setToast);
  const { attributes, setAttributes, loadingAttributes, loadAttributes } = useAttributesData(setToast);
  const ordersData = useOrdersData(setToast, authUser);
  const productAdmin = useProductAdmin({
    attributes,
    setToast,
    loadProducts,
    setProducts,
    navigate,
  });
  const attributeAdmin = useAttributeAdmin({
    setToast,
    loadAttributes,
    setAttributes,
    navigate,
  });
  const orderCheckout = useOrderCheckout({
    cartItems,
    clearCart: cartValue.clearCart,
    setToast,
    authUser,
  });

  useEffect(() => {
    loadProducts();
    loadAttributes();
  }, [loadAttributes, loadProducts]);

  useEffect(() => {
    const timeout = setTimeout(() => setToast((previous) => ({ ...previous, message: '' })), 3000);
    return () => clearTimeout(timeout);
  }, [toast.message]);

  useEffect(() => {
    try {
      if (authUser) {
        localStorage.setItem('rgiftings_user', JSON.stringify(authUser));
      } else {
        localStorage.removeItem('rgiftings_user');
      }
    } catch {
      // ignore storage errors
    }
  }, [authUser]);

  useEffect(() => {
    const syncAuthFromStorage = () => {
      try {
        const raw = localStorage.getItem('rgiftings_user');
        setAuthUser(raw ? JSON.parse(raw) : null);
      } catch {
        setAuthUser(null);
      }
    };
    window.addEventListener('storage', syncAuthFromStorage);
    return () => window.removeEventListener('storage', syncAuthFromStorage);
  }, []);

  const shopProps = {
    products,
    loadingProducts,
    reloadProducts: loadProducts,
  };

  const attributesProps = {
    ...attributeAdmin,
    attributes,
    loadingAttributes,
    reloadAttributes: loadAttributes,
  };

  const productAdminProps = {
    ...productAdmin,
    products,
    attributes,
    loadingProducts,
    reloadProducts: loadProducts,
  };
  const ordersProps = {
    ...ordersData,
  };

  const handleLogout = async () => {
    try {
      await signOut(firebaseAuth);
    } catch (error) {
      console.warn('Firebase signOut failed', error);
    } finally {
      setAuthUser(null);
      setToast({ type: 'info', message: 'Logged out.' });
      navigate('shop', null, null, { area: 'shop' });
    }
  };

  return (
    <CartContext.Provider value={cartValue}>
      <div className="page">
        <SiteHeader
          toast={toast}
          navigate={navigate}
          route={route}
          authUser={authUser}
          onLogout={handleLogout}
        />
        <AppRoutes
          route={route}
          navigate={navigate}
          shopProps={shopProps}
          cartProps={{ ...orderCheckout, authUser }}
          attributesProps={attributesProps}
          productAdminProps={productAdminProps}
          ordersProps={ordersProps}
          setToast={setToast}
          setAuthUser={setAuthUser}
          authUser={authUser}
          onLogout={handleLogout}
        />
      </div>
    </CartContext.Provider>
  );
}
