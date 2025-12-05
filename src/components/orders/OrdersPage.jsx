export function OrdersPage({ route, navigate, orders, loadingOrders, loadOrders, userId, authUser }) {
  const isAdminView = route?.area === 'admin';

  if (!authUser) {
    return (
      <div className="stacked-columns">
        <section className="panel wide">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Orders</p>
              <h2>Login to view your orders</h2>
              <p className="muted">Please login to view your order history.</p>
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="ghost" onClick={() => navigate('login', null, null, { area: 'shop' })}>
              Login
            </button>
            <button
              type="button"
              className="primary"
              onClick={() => navigate('register', null, null, { area: 'shop' })}
            >
              Register
            </button>
          </div>
        </section>
      </div>
    );
  }

  const handleLoadOrders = () => {
    if (isAdminView) {
      loadOrders({ adminView: true });
    } else {
      loadOrders({ userId });
    }
  };

  return (
    <div className="stacked-columns">
      <section className="panel wide">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Orders</p>
            <h2>{isAdminView ? 'All orders' : 'Order history'}</h2>
            <p className="muted">
              {isAdminView ? 'View all orders (admin scope).' : 'View your order history.'}
            </p>
          </div>
        </div>
        {isAdminView ? (
          <div className="form-actions" style={{ marginTop: '10px' }}>
            <button type="button" onClick={handleLoadOrders}>
              {loadingOrders ? 'Loading…' : 'Load all orders'}
            </button>
          </div>
        ) : null}
        {loadingOrders && <p className="muted">Loading orders…</p>}
        {!loadingOrders && orders.length === 0 && <p className="muted">No orders yet.</p>}
        <div className="stacked-list">
          {orders.map((order) => (
            <article key={order.orderId} className="list-card">
              <div className="list-card__body">
                <div className="form-row">
                  <div>
                    <p className="eyebrow">Order ID</p>
                    <strong>{order.orderId}</strong>
                  </div>
                  <div>
                    <p className="eyebrow">Status</p>
                    <span className="pill">{order.status || '—'}</span>
                  </div>
                  <div>
                    <p className="eyebrow">Totals</p>
                    <div className="mini-pills">
                      <span className="pill muted">Price: ${Number(order.totalPrice || 0).toFixed(2)}</span>
                      <span className="pill muted">Tax: ${Number(order.totalTax || 0).toFixed(2)}</span>
                      <span className="pill">Grand: ${Number(order.grandTotal || 0).toFixed(2)}</span>
                    </div>
                  </div>
                  <div>
                    <p className="eyebrow">Timestamps</p>
                    <div className="mini-pills">
                      <span className="pill muted">Created: {order.orderCreatedAt || '—'}</span>
                      <span className="pill muted">Updated: {order.orderUpdatedAt || '—'}</span>
                    </div>
                  </div>
                </div>
                <div className="muted small">
                  Guest: {order.guestEmail || '—'} · {order.guestPhone || '—'} · User ID: {order.userId ?? '—'}
                </div>
                <div className="stacked-list compact">
                  {(order.orderItems || []).map((item, idx) => {
                    const primaryImage = item.productImageUrl || (item.productImageUrls?.[0] ?? null);
                    return (
                      <div key={`${order.orderId}-${idx}`} className="list-card nested">
                        <div className="list-card__body">
                          <div className="form-row">
                            <div className="detail-media small">
                              {primaryImage ? (
                                <img
                                  src={primaryImage}
                                  alt={item.productName || 'Product image'}
                                  style={{ width: '96px', height: '96px', objectFit: 'cover', borderRadius: '6px' }}
                                />
                              ) : (
                                <div className="placeholder small">No image</div>
                              )}
                            </div>
                            <div>
                              <p className="eyebrow">Product</p>
                              <strong>{item.productName || 'Item'}</strong>
                              <p className="muted">ID: {item.productId ?? '—'}</p>
                            </div>
                            <div>
                              <p className="eyebrow">Qty</p>
                              <strong>{item.quantity}</strong>
                            </div>
                            <div>
                              <p className="eyebrow">Pricing</p>
                              <div className="mini-pills">
                                <span className="pill muted">
                                  Base: ${Number(item.basePrice || 0).toFixed(2)}
                                </span>
                                <span className="pill muted">
                                  Extras: ${Number(item.lineExtraPrice || 0).toFixed(2)}
                                </span>
                                <span className="pill muted">
                                  Tax: ${Number(item.lineTax || 0).toFixed(2)}
                                </span>
                                <span className="pill">
                                  Line total: ${Number(item.lineTotalPrice || 0).toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>
                          {(item.attributes || []).length > 0 && (
                            <div className="attribute-values detailed">
                              {item.attributes.map((attr, attrIdx) => (
                                <div key={`${order.orderId}-${idx}-attr-${attrIdx}`} className="attribute-block">
                                  <div className="attribute-block__header">
                                    <div>
                                      <p className="eyebrow">Attribute Type ID: {attr.attributeTypeId ?? '—'}</p>
                                      <strong>{attr.productAttributeLabel || attr.attributeTypeName || 'Attribute'}</strong>
                                      {attr.attributeTypeName && (
                                        <p className="muted one-line">Type: {attr.attributeTypeName}</p>
                                      )}
                                    </div>
                                  </div>
                                  <div className="pill-row">
                                    {(attr.values || []).map((value, valueIdx) => (
                                      <span
                                        key={`${order.orderId}-${idx}-attr-${attrIdx}-val-${value.orderItemAttributeValueId ?? valueIdx}`}
                                        className="pill"
                                      >
                                        {value.attributeValueValue || value.customText || 'Value'}
                                        {value.extraPrice ? ` · Extra: $${Number(value.extraPrice || 0).toFixed(2)}` : ''}
                                        {value.customText ? ` · Note: ${value.customText}` : ''}
                                        {value.fileUrl ? ` · File: ${value.fileUrl}` : ''}
                                      </span>
                                    ))}
                                    {(attr.values || []).length === 0 && <span className="pill muted">No values</span>}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
