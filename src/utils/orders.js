const normalizeOrderItemAttributeValue = (value = {}) => ({
  orderItemAttributeValueId: value.orderItemAttributeValueId ?? value.id ?? null,
  attributeValueId: value.attributeValueId ?? null,
  attributeValueValue: value.attributeValueValue ?? value.value ?? '',
  productAttributeValueId: value.productAttributeValueId ?? null,
  extraPrice: Number(value.extraPrice ?? 0),
  customText: value.customText ?? '',
  fileUrl: value.fileUrl ?? '',
});

const normalizeOrderItemAttribute = (attribute = {}) => ({
  orderItemAttributeId: attribute.orderItemAttributeId ?? attribute.id ?? null,
  attributeTypeId: attribute.attributeTypeId ?? null,
  attributeTypeName: attribute.attributeTypeName ?? '',
  productAttributeLabel: attribute.productAttributeLabel ?? '',
  values: (attribute.orderItemAttributeValueResponseList ?? attribute.selectedAttributeValues ?? []).map(
    normalizeOrderItemAttributeValue,
  ),
});

const normalizeOrderItem = (item = {}) => ({
  orderItemId: item.orderItemId ?? item.id ?? null,
  productId: item.productId ?? null,
  productName: item.productName ?? item.name ?? '',
  productImageUrls: (() => {
    const urls = Array.isArray(item.productImageUrls) ? item.productImageUrls.filter(Boolean) : [];
    const fallback = item.productImageUrl ?? item.imageUrl ?? '';
    if (urls.length === 0 && fallback) {
      urls.push(fallback);
    }
    return urls;
  })(),
  productImageUrl:
    (Array.isArray(item.productImageUrls) && item.productImageUrls.filter(Boolean)[0]) ||
    item.productImageUrl ||
    item.imageUrl ||
    '',
  quantity: item.quantity ?? 0,
  basePrice: Number(item.basePrice ?? 0),
  taxRate: Number(item.taxRate ?? 0),
  lineExtraPrice: Number(item.lineExtraPrice ?? 0),
  lineTax: Number(item.lineTax ?? 0),
  lineTotalPrice: Number(item.lineTotalPrice ?? 0),
  attributes: (item.orderItemAttributeResponseList ?? item.orderItemAttributes ?? []).map(
    normalizeOrderItemAttribute,
  ),
});

export const normalizeOrder = (order = {}) => ({
  orderId: order.orderId ?? order.id ?? null,
  userId: order.userId ?? null,
  guestEmail: order.guestEmail ?? '',
  guestPhone: order.guestPhone ?? '',
  addressId: order.addressId ?? null,
  status: order.status ?? '',
  orderCreatedAt: order.orderCreatedAt ?? order.createdAt ?? '',
  orderUpdatedAt: order.orderUpdatedAt ?? order.updatedAt ?? '',
  totalPrice: Number(order.totalPrice ?? 0),
  totalTax: Number(order.totalTax ?? 0),
  grandTotal: Number(order.grandTotal ?? order.totalAmount ?? 0),
  orderItems: (order.orderItems ?? order.items ?? []).map(normalizeOrderItem),
});
