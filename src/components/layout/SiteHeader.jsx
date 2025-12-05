import { useCart } from '../../context/CartContext';

export function SiteHeader({ toast, navigate, route, authUser, onLogout }) {
  const cart = useCart();
  const cartCount = cart?.items?.length || 0;

  const isAdmin = route.area === 'admin';
  const isLoggedIn = Boolean(authUser);
  const profileLabel = authUser?.name || authUser?.email || 'Profile';
  const avatarLetter = (profileLabel || 'A').charAt(0).toUpperCase();

  const goHome = () =>
    isAdmin ? navigate('products', null, null, { area: 'admin' }) : navigate('shop', null, null, { area: 'shop' });

  const accountMenu = isLoggedIn ? (
    <div className="nav-account" tabIndex={0}>
      <button type="button" className="nav-trigger">
        <span className="avatar">{avatarLetter}</span>
        <span className="nav-trigger__label">{profileLabel}</span>
        <span className="chevron">▾</span>
      </button>
      <div className="nav-dropdown">
        <div className="nav-dropdown__header">
          <p className="eyebrow">Signed in</p>
          <strong>{profileLabel}</strong>
          <p className="muted small">{authUser?.email || 'Account'}</p>
        </div>
        <button type="button" className="ghost" onClick={() => navigate('profile', null, null, { area: 'shop' })}>
          Profile
        </button>
        <button type="button" className="ghost" onClick={onLogout}>
          Logout
        </button>
      </div>
    </div>
  ) : (
    <div className="nav-account" tabIndex={0}>
      <button type="button" className="nav-trigger">
        <span className="avatar muted">?</span>
        <span className="nav-trigger__label">Account</span>
        <span className="chevron">▾</span>
      </button>
      <div className="nav-dropdown">
        <div className="nav-dropdown__header">
          <p className="eyebrow">Account</p>
          <strong>Welcome</strong>
          <p className="muted small">Login or create an account</p>
        </div>
        <button type="button" className="ghost" onClick={() => navigate('login', null, null, { area: 'shop' })}>
          Login
        </button>
        <button type="button" className="ghost" onClick={() => navigate('register', null, null, { area: 'shop' })}>
          Register
        </button>
      </div>
    </div>
  );

  return (
    <header className="site-header">
      <div className="brand" role="button" tabIndex={0} onClick={goHome}>
        <span className="dot" />
        <div>
          <p className="eyebrow">RGiftings</p>
          <strong>{isAdmin ? 'Admin Console' : 'Storefront'}</strong>
        </div>
      </div>
      <nav className="site-nav">
        <div className="nav-links">
          {isAdmin ? (
            <>
              <button
                type="button"
                className={`nav-pill ${route.page === 'products' ? 'active' : ''}`}
                onClick={() => navigate('products', null, null, { area: 'admin' })}
              >
                Products
              </button>
              <button
                type="button"
                className={`nav-pill ${route.page === 'attributes' ? 'active' : ''}`}
                onClick={() => navigate('attributes', null, null, { area: 'admin' })}
              >
                Attributes
              </button>
              <button
                type="button"
                className={`nav-pill ${route.page === 'orders' ? 'active' : ''}`}
                onClick={() => navigate('orders', null, null, { area: 'admin' })}
              >
                Orders
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={`nav-pill ${route.page === 'shop' ? 'active' : ''}`}
                onClick={() => navigate('shop', null, null, { area: 'shop' })}
              >
                Products
              </button>
              <button
                type="button"
                className={`nav-pill ${route.page === 'orders' ? 'active' : ''}`}
                onClick={() => navigate('orders', null, null, { area: 'shop' })}
              >
                Orders
              </button>
              <button
                type="button"
                className={`nav-pill ${route.page === 'cart' ? 'active' : ''}`}
                onClick={() => navigate('cart', null, null, { area: 'shop' })}
              >
                Cart {cartCount > 0 ? `(${cartCount})` : ''}
              </button>
            </>
          )}
        </div>
        {accountMenu}
      </nav>
      {toast.message && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </header>
  );
}
