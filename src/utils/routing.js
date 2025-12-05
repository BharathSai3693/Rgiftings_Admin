const adminPages = ['products', 'attributes', 'orders'];

const cleanSegments = (path) => path.replace(/^#/, '').replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);

export const parseAppRoute = () => {
  const hashPath = window.location.hash.startsWith('#/') ? window.location.hash.slice(1) : null;
  const raw = hashPath || window.location.pathname;
  const segments = cleanSegments(raw);

  // Admin area: /admin/<page>/<id>/<action?>
  if (segments[0] === 'admin') {
    const adminPage = adminPages.includes(segments[1]) ? segments[1] : 'products';
    return {
      area: 'admin',
      page: adminPage,
      id: segments[2] || null,
      action: segments[3] || null,
    };
  }

  // Cart
  if (segments[0] === 'cart') {
    return { area: 'shop', page: 'cart', id: null, action: null };
  }

  // Register
  if (segments[0] === 'register') {
    return { area: 'shop', page: 'register', id: null, action: null };
  }

  // Login
  if (segments[0] === 'login') {
    return { area: 'shop', page: 'login', id: null, action: null };
  }

  // Profile
  if (segments[0] === 'profile') {
    return { area: 'shop', page: 'profile', id: null, action: null };
  }

  // Product detail: /product/:id
  if (segments[0] === 'product') {
    return { area: 'shop', page: 'shop', id: segments[1] || null, action: segments[2] || null };
  }

  // Orders (shop view)
  if (segments[0] === 'orders') {
    return { area: 'shop', page: 'orders', id: segments[1] || null, action: segments[2] || null };
  }

  // Root shop (optionally /shop/:id)
  if (segments[0] === 'shop') {
    return { area: 'shop', page: 'shop', id: segments[1] || null, action: segments[2] || null };
  }

  // Default to storefront
  return { area: 'shop', page: 'shop', id: null, action: null };
};

export const buildPath = (page, id = null, action = null, areaHint = null) => {
  const area = areaHint;

  // Admin pages
  if (adminPages.includes(page) && area !== 'shop') {
    const parts = ['admin', page];
    if (id) parts.push(id);
    if (action) parts.push(action);
    return `/${parts.join('/')}`;
  }

  // Cart
  if (page === 'cart') {
    return '/cart';
  }

  // Register
  if (page === 'register') {
    return '/register';
  }

  // Login
  if (page === 'login') {
    return '/login';
  }

  // Profile
  if (page === 'profile') {
    return '/profile';
  }

  // Orders in shop area
  if (page === 'orders') {
    return '/orders';
  }

  // Product detail within shop
  if (page === 'shop' && id) {
    return `/product/${id}${action ? `/${action}` : ''}`;
  }

  // Default shop list
  return '/';
};
