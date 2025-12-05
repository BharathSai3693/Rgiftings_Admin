import { useState } from 'react';
import { API_BASE } from '../config/api';

export function useOrderCheckout({ cartItems, clearCart, setToast, authUser }) {
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [isPlacing, setIsPlacing] = useState(false);

  const calculateLineTotals = (item) => {
    const quantity = Number(item.quantity || 1);
    const base = Number(item.basePrice || 0);
    const extras = (item.selectedAttributes || []).reduce(
      (extraSum, attr) => extraSum + Number(attr.extraPrice || 0),
      0,
    );
    const lineSubtotal = (base + extras) * quantity;
    const lineTax = lineSubtotal * Number(item.taxRate || 0);
    return { quantity, base, extras, lineSubtotal, lineTax, lineTotal: lineSubtotal + lineTax };
  };

  const placeOrder = async () => {
    if (cartItems.length === 0) return;
    if (!authUser && (!guestEmail.trim() || !guestPhone.trim())) {
      setToast({ type: 'error', message: 'Guest email and phone are required.' });
      return false;
    }
    setIsPlacing(true);
    try {
      // Build order items according to backend DTO structure
      const orderItems = cartItems.map((item) => {
        const { quantity, base, extras, lineSubtotal, lineTax } = calculateLineTotals(item);

        // Group selected attributes by productAttributeId
        const attributesMap = new Map();
        (item.selectedAttributes || []).forEach((attr) => {
          const key = attr.productAttributeId || attr.attributeTypeId;
          if (!attributesMap.has(key)) {
            attributesMap.set(key, {
              attributeTypeId: attr.attributeTypeId,
              attributeTypeName: attr.attributeTypeName || '',
              productAttributeId: attr.productAttributeId,
              productAttributeLabel: attr.productAttributeLabel || '',
              selectedAttributeValues: [],
            });
          }
          attributesMap.get(key).selectedAttributeValues.push({
            attributeValueId: attr.attributeValueId ?? null,
            productAttributeValueId: attr.productAttributeValueId ?? null,
            extraPrice: Number(attr.extraPrice || 0),
            customText: attr.customValue || null,
            fileUrl: null,
          });
        });

        return {
          productId: item.productId,
          productName: item.name,
          quantity,
          basePrice: base,
          taxRate: Number(item.taxRate || 0),
          lineExtraPrice: extras,
          lineTax,
          lineTotalPrice: lineSubtotal + lineTax,
          orderItemAttributes: Array.from(attributesMap.values()),
        };
      });

      // Calculate totals
      let subTotalAmount = 0;
      let taxAmount = 0;
      orderItems.forEach((item) => {
        const itemSubtotal = (item.basePrice + item.lineExtraPrice) * item.quantity;
        subTotalAmount += itemSubtotal;
        taxAmount += item.lineTax;
      });
      const totalAmount = subTotalAmount + taxAmount;

      const payload = {
        userId: authUser?.id ?? null,
        guestEmail: authUser ? null : guestEmail.trim(),
        guestPhone: authUser ? null : guestPhone.trim(),
        addressId: 1, // Fake addressId for now
        subTotalAmount,
        taxAmount,
        totalAmount,
        orderItems,
      };

      console.log('Placing order payload', payload);
      const headers = { 'Content-Type': 'application/json' };
      if (authUser?.idToken) {
        headers.Authorization = `Bearer ${authUser.idToken}`;
      }
      const response = await fetch(`${API_BASE}/order/place`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Unable to place order.');
      }
      clearCart?.();
      setGuestEmail('');
      setGuestPhone('');
      setToast({ type: 'success', message: 'Order placed successfully!' });
      return true;
    } catch (error) {
      console.error('Order placement error:', error);
      setToast({ type: 'error', message: error.message || 'Unable to place order.' });
      return false;
    } finally {
      setIsPlacing(false);
    }
  };

  return {
    guestEmail,
    setGuestEmail,
    guestPhone,
    setGuestPhone,
    isPlacing,
    placeOrder,
    calculateLineTotals,
  };
}
