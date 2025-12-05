export const createEmptyProduct = () => ({
  name: '',
  description: '',
  basePrice: '',
  stock: '',
  taxRate: '',
  category: '',
  images: [],
  primaryImageIndex: 0,
  attributes: [],
});

const formatDateTimeForApi = (value) => {
  if (!value) return new Date().toISOString().split('.')[0];
  if (value instanceof Date) return value.toISOString().split('.')[0];
  if (typeof value === 'string') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString().split('.')[0];
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString().split('.')[0] : parsed.toISOString().split('.')[0];
};

const normalizeProductAttributeValue = (value) => ({
  productAttributeValueId: value?.id ?? value?.productAttributeValueId ?? null,
  attributeValueId: value?.attributeValueId ?? null,
  valueLabel: value?.attributeValueName || value?.value || value?.name || value?.valueName || '',
  extraPrice: Number(value?.extraPrice ?? 0),
});

const normalizeProductImage = (image) => {
  if (typeof image === 'string') {
    return {
      id: null,
      imageUrl: image,
      isPrimary: false,
      createdAt: null,
    };
  }

  return {
    id: image?.id ?? image?.productImageId ?? null,
    imageUrl: image?.imageUrl ?? image?.url ?? '',
    isPrimary: Boolean(image?.isPrimary),
    createdAt: image?.createdAt ?? null,
  };
};

const orderImagesByPrimary = (images = []) => {
  if (!Array.isArray(images) || images.length === 0) {
    return [];
  }

  const cloned = images.map((image) => ({ ...image }));
  const primaryIndex = cloned.findIndex((image) => image.isPrimary);

  if (primaryIndex > 0) {
    const [primary] = cloned.splice(primaryIndex, 1);
    primary.isPrimary = true;
    return [primary, ...cloned.map((img) => ({ ...img, isPrimary: false }))];
  }

  if (primaryIndex === 0) {
    return cloned.map((img, idx) => ({ ...img, isPrimary: idx === 0 }));
  }

  return cloned.map((img, idx) => ({ ...img, isPrimary: idx === 0 }));
};

const normalizeProductAttribute = (attribute) => {
  const values =
    attribute?.productAttributeValues ||
    attribute?.productAttributeValueResponses ||
    attribute?.values ||
    attribute?.attributeValues ||
    attribute?.productAttributeValueRequestList ||
    [];

  return {
    productAttributeId: attribute?.id ?? attribute?.productAttributeId ?? null,
    attributeTypeId: attribute?.attributeTypeId ?? null,
    attributeName: attribute?.attributeName || attribute?.type || attribute?.name || '',
    attributeInputType: attribute?.attributeInputType || attribute?.inputType || '',
    label: attribute?.productAttributeLabel || attribute?.label || attribute?.attributeName || '',
    values: values
      .map((value) => normalizeProductAttributeValue(value))
      .filter((value) => value.productAttributeValueId),
  };
};

export const normalizeProduct = (product) => {
  const normalizedImages = (() => {
    const rawImages = Array.isArray(product?.imageUrls) ? product.imageUrls : [];
    const images = rawImages.map((image) => normalizeProductImage(image)).filter((img) => img.imageUrl);
    if (images.length === 0) {
      const fallback = product?.imageUrl ?? product?.productImageUrl ?? '';
      if (fallback) {
        images.push({ id: null, imageUrl: fallback, isPrimary: true, createdAt: null });
      }
    }
    return orderImagesByPrimary(images);
  })();

  const imageUrls = normalizedImages.map((image) => image.imageUrl);
  const primaryImageUrl = imageUrls[0] || product?.imageUrl || product?.productImageUrl || '';

  return {
    id: product?.id ?? product?.productId ?? null,
    name: product?.name ?? product?.productName ?? '',
    description: product?.description ?? product?.productDescription ?? '',
    basePrice: Number(product?.basePrice ?? product?.productPrice ?? 0),
    taxRate: Number(product?.taxRate ?? product?.productTaxRate ?? 0),
    stock: Number(product?.stock ?? product?.productStock ?? 0),
    category: product?.category ?? product?.productCategory ?? '',
    imageUrls,
    images: normalizedImages,
    // Keep a single-image alias for legacy UI usage (first image in list)
    imageUrl: primaryImageUrl,
    attributes: (
      product?.attributes ??
      product?.productAttributes ??
      product?.productAttributeResponses ??
      product?.productAttributeRequestList ??
      []
    ).map((attribute) => normalizeProductAttribute(attribute)),
    createdAt: product?.createdAt,
    updatedAt: product?.updatedAt,
  };
};

export const buildBaseProductPayload = (productForm) => ({
  name: productForm.name.trim(),
  description: productForm.description?.trim() || '',
  basePrice: Number(productForm.basePrice) || 0,
  taxRate: Number.isFinite(Number(productForm.taxRate))
    ? Number(productForm.taxRate) / 100
    : 0,
  stock: Number(productForm.stock) || 0,
  category: productForm.category?.trim() || '',
  imageUrls: (() => {
    const imgs = (productForm.images || []).filter((img) => (img.url ?? '').trim());
    if (imgs.length === 0) return [];
    const primaryIndex =
      productForm.primaryImageIndex != null && productForm.primaryImageIndex >= 0
        ? Math.min(productForm.primaryImageIndex, imgs.length - 1)
        : 0;
    const ordered = [...imgs];
    const [primary] = ordered.splice(primaryIndex, 1);
    const finalList = [primary, ...ordered];
    const now = new Date().toISOString().split('.')[0];
    return finalList.map((img, idx) => ({
      imageUrl: img.url,
      isPrimary: idx === 0,
      createdAt: formatDateTimeForApi(img.createdAt || now),
    }));
  })(),
});

export const buildCreateProductPayload = (productForm) => {
  const productAttributes = (productForm.attributes || [])
    .filter((attribute) => attribute.attributeTypeId)
    .map((attribute) => {
      const inputType = attribute.attributeInputType || '';
      const allowsEmptyValues = inputType === 'TEXT' || inputType === 'FILE';
      const productAttributeValues = allowsEmptyValues
        ? []
        : (attribute.values || [])
            .filter((value) => value.attributeValueId)
            .map((value) => ({
              attributeValueId: Number(value.attributeValueId) || value.attributeValueId,
              extraPrice: Number(value.extraPrice) || 0,
            }));

      return {
        attributeTypeId: Number(attribute.attributeTypeId) || attribute.attributeTypeId,
        productAttributeLabel: attribute.label?.trim() || '',
        productAttributeValues,
      };
    })
    .filter((attribute) => attribute.productAttributeValues.length > 0 || attribute.attributeTypeId);

  return { ...buildBaseProductPayload(productForm), productAttributes };
};

export const buildUpdateProductPayload = (productForm, productId) => {
  const images = (productForm.images || []).filter((img) => (img.url ?? '').trim());
  const primaryIndex =
    productForm.primaryImageIndex != null && productForm.primaryImageIndex >= 0
      ? Math.min(productForm.primaryImageIndex, images.length - 1)
      : 0;

  const reorderByPrimary = (items = []) => {
    if (!items.length) return [];
    const safeIndex = Math.min(Math.max(primaryIndex, 0), items.length - 1);
    const arr = [...items];
    const [primary] = arr.splice(safeIndex, 1);
    return [primary, ...arr];
  };

  const orderedImages = reorderByPrimary(images);

  const productAttributes = (productForm.attributes || [])
    .filter((attribute) => attribute.attributeTypeId || attribute.productAttributeId)
    .map((attribute) => {
      const inputType = attribute.attributeInputType || '';
      const allowsEmptyValues = inputType === 'TEXT' || inputType === 'FILE';
      const productAttributeValues = allowsEmptyValues
        ? []
        : (attribute.values || [])
            .filter((value) => value.attributeValueId)
            .map((value) => ({
              id: value.productAttributeValueId ?? null,
              attributeValueId: Number(value.attributeValueId) || value.attributeValueId,
              extraPrice: Number(value.extraPrice) || 0,
            }));

      return {
        id: attribute.productAttributeId ?? null,
        attributeTypeId: Number(attribute.attributeTypeId) || attribute.attributeTypeId,
        productAttributeLabel: attribute.label?.trim() || '',
        productAttributeValues,
      };
    })
    .filter(
      (attribute) =>
        attribute.id != null ||
        attribute.attributeTypeId != null ||
        (attribute.productAttributeValues || []).length > 0,
    );

  const imagePayload = orderedImages.map((img, idx) => ({
    id: img.id ?? img.productImageId ?? null,
    imageUrl: img.url,
    isPrimary: idx === 0,
    createdAt: formatDateTimeForApi(img.createdAt),
  }));

  return {
    ...buildBaseProductPayload(productForm),
    imageUrls: imagePayload,
    id: productId,
    productAttributes,
  };
};
