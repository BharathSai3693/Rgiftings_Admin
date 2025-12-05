import { useState } from 'react';
import { useCart } from '../../context/CartContext';

export function CartPage({
  navigate,
  authUser,
  guestEmail,
  guestPhone,
  setGuestEmail,
  setGuestPhone,
  isPlacing,
  placeOrder,
  calculateLineTotals,
}) {
  const cart = useCart();
  const items = cart?.items || [];
  const [showGuestModal, setShowGuestModal] = useState(false);
  const totals = items.reduce(
    (acc, item) => {
      const line = calculateLineTotals(item);
      acc.subtotal += line.lineSubtotal;
      acc.tax += line.lineTax;
      acc.grand += line.lineTotal;
      return acc;
    },
    { subtotal: 0, tax: 0, grand: 0 },
  );

  const handleCheckout = async () => {
    if (authUser) {
      await placeOrder();
      return;
    }
    setShowGuestModal(true);
  };

  const handleGuestSubmit = async () => {
    const success = await placeOrder();
    if (success) {
      setShowGuestModal(false);
    }
  };

  return (
    <div className="stacked-columns">
      <section className="panel wide">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Cart</p>
            <h2>Your items</h2>
          </div>
          <div className="card-actions">
            <button className="ghost" type="button" onClick={() => navigate('shop')}>
              Continue shopping
            </button>
            <span className="pill">Total: ${Number(cart?.total || 0).toFixed(2)}</span>
          </div>
        </div>
        {items.length === 0 && <p className="muted">Your cart is empty.</p>}
        <div className="stacked-list">
          {items.map((item) => {
            const totals = calculateLineTotals(item);
            const primaryImage = (item.imageUrls && item.imageUrls[0]) || item.imageUrl;
            return (
              <article key={item.cartItemId} className="list-card cart-card">
                <div className="cart-card__content">
                  <div className="cart-card__media">
                    {primaryImage ? (
                      <img src={primaryImage} alt={item.name} />
                    ) : (
                      <div className="placeholder small">No image</div>
                    )}
                  </div>
                  <div className="cart-card__body">
                    <p className="eyebrow">ID: {item.productId ?? '—'}</p>
                    <h3>{item.name}</h3>
                    <p className="muted one-line">{item.description || 'No description.'}</p>
                    <div className="form-row compact">
                      <label>
                        <span>Quantity</span>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity || 1}
                          onChange={(event) => cart?.updateQuantity?.(item.cartItemId, event.target.value)}
                        />
                      </label>
                    </div>
                    <div className="mini-pills">
                      <span className="pill muted">Base: ${Number(item.basePrice || 0).toFixed(2)}</span>
                      <span className="pill muted">
                        Extras: $
                        {Number(
                          (item.selectedAttributes || []).reduce(
                            (sum, attr) => sum + Number(attr.extraPrice || 0),
                            0,
                          ),
                        ).toFixed(2)}
                      </span>
                      <span className="pill">
                        Line total: ${totals.lineTotal.toFixed(2)}
                      </span>
                    </div>
                    {(item.selectedAttributes || []).length > 0 && (
                      <div className="attribute-values">
                        {item.selectedAttributes.map((attr) => (
                          <span key={`${attr.attributeTypeId}-${attr.attributeValueId}`} className="pill">
                            {attr.valueLabel || 'Value'} {attr.extraPrice ? `(+$${Number(attr.extraPrice).toFixed(2)})` : ''}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="cart-card__actions">
                    <button className="ghost" type="button" onClick={() => cart?.removeItem?.(item.cartItemId)}>
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {items.length > 0 && (
          <div className="cart-summary">
            <div>
              <p className="eyebrow">Cart total</p>
              <div className="stacked">
                <span className="pill muted">Subtotal: ${totals.subtotal.toFixed(2)}</span>
                <span className="pill muted">Tax: ${totals.tax.toFixed(2)}</span>
                <h3>Total: ${totals.grand.toFixed(2)}</h3>
              </div>
            </div>
            <div className="card-actions">
              <button className="ghost" type="button" onClick={cart?.clearCart}>
                Clear cart
              </button>
              <button className="primary" type="button" onClick={handleCheckout} disabled={isPlacing}>
                {isPlacing ? 'Placing order…' : authUser ? 'Checkout' : 'Checkout as guest'}
              </button>
            </div>
          </div>
        )}
        <div className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Checkout</p>
              <h3>{authUser ? 'Logged in checkout' : 'Login or continue as guest'}</h3>
            </div>
          </div>
          {authUser ? (
            <p className="muted">We will use your account details to place the order.</p>
          ) : (
            <div className="form-actions">
              <button type="button" onClick={() => navigate('login', null, null, { area: 'shop' })}>
                Login and checkout
              </button>
              <button type="button" className="ghost" onClick={() => setShowGuestModal(true)}>
                Continue as guest
              </button>
            </div>
          )}
        </div>
      </section>

      {showGuestModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Guest checkout</p>
                <h3>Enter contact info</h3>
                <p className="muted small">We need your email and phone to process the order.</p>
              </div>
              <button className="ghost" type="button" onClick={() => setShowGuestModal(false)}>
                Close
              </button>
            </div>
            <div className="form">
              <label>
                <span>Email</span>
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(event) => setGuestEmail(event.target.value)}
                  placeholder="guest@example.com"
                />
              </label>
              <label>
                <span>Phone</span>
                <input
                  type="tel"
                  value={guestPhone}
                  onChange={(event) => setGuestPhone(event.target.value)}
                  placeholder="+1 555 000 0000"
                />
              </label>
            </div>
            <div className="modal-actions">
              <button type="button" className="ghost" onClick={() => navigate('login', null, null, { area: 'shop' })}>
                Login instead
              </button>
              <button type="button" className="primary" onClick={handleGuestSubmit} disabled={isPlacing}>
                {isPlacing ? 'Placing…' : 'Place order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
