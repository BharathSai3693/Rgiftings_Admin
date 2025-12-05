import { useEffect, useMemo, useState } from 'react';
import { useCart } from '../../context/CartContext';

export function ShopPage({ products, route, navigate, loadingProducts, reloadProducts }) {
  const selectedProduct = products.find((product) => `${product.id}` === `${route.id || ''}`) || null;
  const getPrimaryImage = (product) =>
    (product.imageUrls && product.imageUrls.length > 0 && product.imageUrls[0]) || product.imageUrl || null;

  if (route.id && selectedProduct) {
    return <ProductDetailPage product={selectedProduct} navigate={navigate} />;
  }

  return (
    <div className="stacked-columns">
      <section className="panel wide">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Storefront</p>
            <h2>Available gifts</h2>
          </div>
          <div className="card-actions">
            <button className="ghost" type="button" onClick={reloadProducts} disabled={loadingProducts}>
              {loadingProducts ? 'Refreshing…' : 'Refresh'}
            </button>
            <button type="button" onClick={() => navigate('cart')}>
              View cart
            </button>
          </div>
        </div>
        {loadingProducts && <p className="muted">Loading products…</p>}
        {!loadingProducts && products.length === 0 && <p className="muted">No products yet.</p>}
        <div className="tile-grid shop-grid">
          {products.map((product) => (
            <article
              key={product.id}
              className="tile-card"
              onClick={() => navigate('shop', product.id)}
            >
              <div className="tile-cover">
                {getPrimaryImage(product) ? (
                  <img src={getPrimaryImage(product)} alt={product.name} />
                ) : (
                  <div className="placeholder small">No image</div>
                )}
              </div>
              <div className="tile-content">
                <p className="eyebrow">ID: {product.id}</p>
                <h3>{product.name}</h3>
                <p className="muted one-line">{product.description || 'No description provided.'}</p>
                <div className="price-row">
                  <span className="price-chip">${Number(product.basePrice || 0).toFixed(2)}</span>
                  <span className="pill muted">{product.category || 'General'}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
        {route.id && !loadingProducts && !selectedProduct && <p className="muted">Product not found.</p>}
      </section>
    </div>
  );
}

export function ProductDetailPage({ product, navigate }) {
  const cart = useCart();
  const [quantity, setQuantity] = useState(1);
  const primaryImage =
    (product.imageUrls && product.imageUrls.length > 0 && product.imageUrls[0]) || product.imageUrl || null;

  const getAttributeKey = (attribute, index) =>
    `${attribute.productAttributeId ?? attribute.attributeTypeId ?? attribute.id ?? index}`;

  const defaultSelections = useMemo(() => {
    const defaults = {};
    (product.attributes || []).forEach((attribute, index) => {
      const key = getAttributeKey(attribute, index);
      const inputType = attribute.attributeInputType || 'RADIO';

      if (inputType === 'MULTIPLE' || inputType === 'CHECKBOX') {
        defaults[key] = [];
      } else if (inputType === 'TEXT' || inputType === 'FILE') {
        defaults[key] = {
          attributeTypeId: attribute.attributeTypeId,
          productAttributeId: attribute.productAttributeId,
          attributeValueId: null,
          productAttributeValueId: null,
          valueLabel: '',
          customValue: '',
          extraPrice: 0,
        };
      } else {
        const firstValue = (attribute.values || [])[0];
        if (!firstValue) return;
        defaults[key] = {
          attributeTypeId: attribute.attributeTypeId,
          productAttributeId: attribute.productAttributeId,
          attributeValueId: firstValue.attributeValueId,
          productAttributeValueId: firstValue.productAttributeValueId,
          valueLabel: firstValue.valueLabel,
          extraPrice: Number(firstValue.extraPrice || 0),
        };
      }
    });
    return defaults;
  }, [product]);

  const [selectedValues, setSelectedValues] = useState(defaultSelections);

  useEffect(() => {
    setSelectedValues(defaultSelections);
  }, [defaultSelections]);

  const handleSelectValue = (attribute, value, index) => {
    const attributeKey = getAttributeKey(attribute, index);
    setSelectedValues((previous) => ({
      ...previous,
      [attributeKey]: {
        attributeTypeId: attribute.attributeTypeId,
        productAttributeId: attribute.productAttributeId,
        attributeValueId: value.attributeValueId,
        productAttributeValueId: value.productAttributeValueId,
        valueLabel: value.valueLabel,
        extraPrice: Number(value.extraPrice || 0),
      },
    }));
  };

  const handleToggleMultipleValue = (attribute, value, index, checked) => {
    const attributeKey = getAttributeKey(attribute, index);
    setSelectedValues((previous) => {
      const currentSelection = Array.isArray(previous[attributeKey]) ? previous[attributeKey] : [];
      if (checked) {
        return {
          ...previous,
          [attributeKey]: [
            ...currentSelection,
            {
              attributeTypeId: attribute.attributeTypeId,
              productAttributeId: attribute.productAttributeId,
              attributeValueId: value.attributeValueId,
              productAttributeValueId: value.productAttributeValueId,
              valueLabel: value.valueLabel,
              extraPrice: Number(value.extraPrice || 0),
            },
          ],
        };
      } else {
        return {
          ...previous,
          [attributeKey]: currentSelection.filter(
            (item) => `${item.attributeValueId}` !== `${value.attributeValueId}`
          ),
        };
      }
    });
  };

  const handleTextInputChange = (attribute, index, customValue) => {
    const attributeKey = getAttributeKey(attribute, index);
    setSelectedValues((previous) => ({
      ...previous,
      [attributeKey]: {
        attributeTypeId: attribute.attributeTypeId,
        productAttributeId: attribute.productAttributeId,
        attributeValueId: null,
        productAttributeValueId: null,
        valueLabel: customValue,
        customValue,
        extraPrice: 0,
      },
    }));
  };

  const selectedAttributes = useMemo(
    () =>
      (product.attributes || [])
        .flatMap((attribute, index) => {
          const key = getAttributeKey(attribute, index);
          const selected = selectedValues[key];
          if (!selected) return [];

          if (Array.isArray(selected)) {
            return selected.map(item => ({
              attributeTypeId: attribute.attributeTypeId,
              attributeTypeName: attribute.attributeName,
              productAttributeId: attribute.productAttributeId,
              productAttributeLabel: attribute.label,
              attributeValueId: item.attributeValueId,
              productAttributeValueId: item.productAttributeValueId,
              valueLabel: item.valueLabel,
              extraPrice: Number(item.extraPrice || 0),
            }));
          }

          return [{
            attributeTypeId: attribute.attributeTypeId,
            attributeTypeName: attribute.attributeName,
            productAttributeId: attribute.productAttributeId,
            productAttributeLabel: attribute.label,
            attributeValueId: selected.attributeValueId,
            productAttributeValueId: selected.productAttributeValueId,
            valueLabel: selected.valueLabel || selected.customValue || '',
            customValue: selected.customValue,
            extraPrice: Number(selected.extraPrice || 0),
          }];
        })
        .filter(Boolean),
    [product.attributes, selectedValues],
  );

  const finalPrice = useMemo(
    () => Number(product.basePrice || 0) + selectedAttributes.reduce((sum, item) => sum + Number(item.extraPrice || 0), 0),
    [product.basePrice, selectedAttributes],
  );

  const handleAddToCart = () => {
    if (!cart?.addItem) return;
    cart.addItem({
      productId: product.id,
      name: product.name,
      basePrice: Number(product.basePrice || 0),
      selectedAttributes,
      totalPrice: finalPrice,
      taxRate: Number(product.taxRate || 0),
      imageUrls: product.imageUrls || (primaryImage ? [primaryImage] : []),
      imageUrl: primaryImage,
      description: product.description,
      quantity,
    });
    setQuantity(1);
  };

  return (
    <div className="stacked-columns">
      <section className="panel wide detail-page">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Product detail</p>
            <h2>{product.name}</h2>
            <p className="muted">{product.description || 'No description provided.'}</p>
          </div>
          <div className="card-actions">
            <button className="ghost" type="button" onClick={() => navigate('shop')}>
              Back to products
            </button>
            <button className="ghost" type="button" onClick={() => navigate('cart')}>
              Cart {cart?.items?.length ? `(${cart.items.length})` : ''}
            </button>
          </div>
        </div>
        <div className="product-detail shopper">
          <div className="detail-media">
            {primaryImage ? (
              <img src={primaryImage} alt={product.name} />
            ) : (
              <div className="placeholder">No image</div>
            )}
          </div>
          <div className="detail-body">
            <div className="detail-meta">
              <span className="pill">Base: ${Number(product.basePrice || 0).toFixed(2)}</span>
              <span className="pill muted">Category: {product.category || '—'}</span>
              <span className="pill muted">ID: {product.id ?? '—'}</span>
              <span className="pill muted">
                Tax: {(Number(product.taxRate || 0) * 100).toFixed(2)}%
              </span>
            </div>
            {(product.attributes || []).length > 0 ? (
              <div className="attribute-values detailed">
                {(product.attributes || []).map((attribute, index) => {
                  const attributeKey = getAttributeKey(attribute, index);
                  const inputType = attribute.attributeInputType || 'RADIO';
                  const selected = selectedValues[attributeKey];

                  return (
                    <div key={attribute.attributeTypeId ?? index} className="attribute-block">
                      <div className="attribute-block__header">
                        <div>
                          <p className="eyebrow">{attribute.label || attribute.attributeName || 'Attribute'}</p>
                          <p className="muted">Input Type: {inputType}</p>
                        </div>
                      </div>

                      {inputType === 'TEXT' && (
                        <div className="form-field">
                          <input
                            type="text"
                            value={selected?.customValue || ''}
                            onChange={(e) => handleTextInputChange(attribute, index, e.target.value)}
                            placeholder="Enter custom text"
                          />
                        </div>
                      )}

                      {inputType === 'FILE' && (
                        <div className="form-field">
                          <input
                            type="file"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleTextInputChange(attribute, index, file.name);
                              }
                            }}
                          />
                          {selected?.customValue && (
                            <p className="muted">Selected: {selected.customValue}</p>
                          )}
                        </div>
                      )}

                      {inputType === 'DROPDOWN' && (
                        <div className="form-field">
                          <select
                            value={selected?.attributeValueId || ''}
                            onChange={(e) => {
                              const value = (attribute.values || []).find(
                                (v) => `${v.attributeValueId ?? v.id}` === e.target.value
                              );
                              if (value) handleSelectValue(attribute, value, index);
                            }}
                          >
                            <option value="">Select an option</option>
                            {(attribute.values || []).map((value) => (
                              <option
                                key={value.attributeValueId ?? value.id}
                                value={value.attributeValueId ?? value.id}
                              >
                                {value.valueLabel || value.value || 'Value'}
                                {value.extraPrice ? ` (+$${Number(value.extraPrice).toFixed(2)})` : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {inputType === 'RADIO' && (
                        <div className="value-grid">
                          {(attribute.values || []).map((value) => {
                            const isSelected =
                              selected && `${selected.attributeValueId}` === `${value.attributeValueId ?? value.id}`;
                            return (
                              <label
                                key={value.attributeValueId ?? value.id}
                                className={`value-card selectable ${isSelected ? 'active' : ''}`}
                              >
                                <div className="checkbox-inline">
                                  <input
                                    type="radio"
                                    name={`attribute-${attribute.productAttributeId ?? attributeKey}`}
                                    checked={isSelected}
                                    onChange={() => handleSelectValue(attribute, value, index)}
                                  />
                                  <div className="value-meta">
                                    <div className="value-row">
                                      <span className="value-name">{value.valueLabel || value.value || 'Value'}</span>
                                      {value.extraPrice ? (
                                        <span className="price-chip small">+${Number(value.extraPrice).toFixed(2)}</span>
                                      ) : (
                                        <span className="pill muted">Included</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      )}

                      {(inputType === 'CHECKBOX' || inputType === 'MULTIPLE') && (
                        <div className="value-grid">
                          {(attribute.values || []).map((value) => {
                            const currentSelection = Array.isArray(selected) ? selected : [];
                            const isSelected = currentSelection.some(
                              (item) => `${item.attributeValueId}` === `${value.attributeValueId ?? value.id}`
                            );
                            return (
                              <label
                                key={value.attributeValueId ?? value.id}
                                className={`value-card selectable ${isSelected ? 'active' : ''}`}
                              >
                                <div className="checkbox-inline">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={(e) => handleToggleMultipleValue(attribute, value, index, e.target.checked)}
                                  />
                                  <div className="value-meta">
                                    <div className="value-row">
                                      <span className="value-name">{value.valueLabel || value.value || 'Value'}</span>
                                      {value.extraPrice ? (
                                        <span className="price-chip small">+${Number(value.extraPrice).toFixed(2)}</span>
                                      ) : (
                                        <span className="pill muted">Included</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      )}

                      {(attribute.values || []).length === 0 && inputType !== 'TEXT' && inputType !== 'FILE' && (
                        <span className="pill muted">No values for this attribute</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="muted">No attributes available for this product.</p>
            )}
            <div className="detail-actions">
              <div className="form-row compact">
                <label>
                  <span>Quantity</span>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
                  />
                </label>
              </div>
              <div className="price-row">
                <div>
                  <p className="eyebrow">Final price</p>
                  <h3>
                    ${finalPrice.toFixed(2)}
                    {quantity > 1 ? ` · Qty ${quantity} = $${(finalPrice * quantity).toFixed(2)}` : ''}
                  </h3>
                </div>
              </div>
              <button className="primary" type="button" onClick={handleAddToCart} disabled={!cart?.addItem}>
                Add to cart
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
