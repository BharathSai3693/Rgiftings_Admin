import { ShopPage } from '../shop/ShopPage';
import { CartPage } from '../cart/CartPage';
import { ProductAdminPage } from '../products/ProductAdminPage';
import { AttributesPage } from '../attributes/AttributesPage';
import { OrdersPage } from '../orders/OrdersPage';
import { RegisterPage } from '../auth/RegisterPage';
import { LoginPage } from '../auth/LoginPage';
import { ProfilePage } from '../auth/ProfilePage';

export function AppRoutes({
  route,
  navigate,
  shopProps,
  cartProps,
  attributesProps,
  productAdminProps,
  ordersProps,
  setToast,
  setAuthUser,
  authUser,
  onLogout,
}) {
  if (route.page === 'shop') {
    return <ShopPage {...shopProps} route={route} navigate={navigate} />;
  }

  if (route.page === 'cart') {
    return <CartPage {...cartProps} navigate={navigate} />;
  }

  if (route.page === 'attributes') {
    return <AttributesPage {...attributesProps} route={route} navigate={navigate} />;
  }

  if (route.page === 'orders') {
    return <OrdersPage {...ordersProps} route={route} navigate={navigate} authUser={authUser} />;
  }

  if (route.page === 'register') {
    return <RegisterPage navigate={navigate} setToast={setToast} onAuthSuccess={setAuthUser} />;
  }

  if (route.page === 'login') {
    return <LoginPage navigate={navigate} setToast={setToast} onAuthSuccess={setAuthUser} />;
  }

  if (route.page === 'profile') {
    return <ProfilePage navigate={navigate} authUser={authUser} onLogout={onLogout} />;
  }

  return <ProductAdminPage {...productAdminProps} route={route} navigate={navigate} />;
}
