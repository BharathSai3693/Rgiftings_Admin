import { useCallback, useState } from 'react';
import { API_BASE } from '../config/api';
import { buildCreateProductPayload, buildUpdateProductPayload, createEmptyProduct } from '../utils/products';

export function useProductAdmin({ attributes, setToast, loadProducts, setProducts, navigate }) {
  const [productForm, setProductForm] = useState(createEmptyProduct);
  const [editingProductId, setEditingProductId] = useState(null);

  const handleProductChange = (event) => {
    const { name, value } = event.target;
    setProductForm((previous) => ({ ...previous, [name]: value }));
  };

  const removeImageAtIndex = (index) => {
    setProductForm((previous) => {
      const nextImages = (previous.images || []).filter((_, idx) => idx !== index);
      let nextPrimary = previous.primaryImageIndex ?? 0;
      if (nextImages.length === 0) {
        nextPrimary = 0;
      } else if (index < nextPrimary) {
        nextPrimary = Math.max(0, nextPrimary - 1);
      } else if (index === nextPrimary) {
        nextPrimary = 0;
      }
      return {
        ...previous,
        images: nextImages,
        primaryImageIndex: nextPrimary,
      };
    });
  };

  const handleImageFilesSelected = async (fileList) => {
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    const previews = await Promise.all(
      files.map(
        (file) =>
          new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
            reader.readAsDataURL(file);
          }),
      ),
    );

    setProductForm((previous) => {
      const existing = previous.images || [];
      const combined = [...existing];
      previews.forEach((preview, idx) => {
        combined.push({
          id: null,
          url: null,
          file: files[idx],
          preview,
          createdAt: new Date().toISOString().split('.')[0],
          isPrimary: false,
        });
      });
      return {
        ...previous,
        images: combined,
        primaryImageIndex: combined.length === previews.length ? 0 : previous.primaryImageIndex,
      };
    });
  };

  const setPrimaryImageIndex = (index) => {
    setProductForm((previous) => ({
      ...previous,
      primaryImageIndex: Math.max(0, index),
    }));
  };

  const handleEditProduct = (product, { openForm } = {}) => {
    if (openForm) {
      navigate('products', product.id, 'edit');
    } else {
      navigate('products', product.id);
    }
    setEditingProductId(product.id);
    const sourceAttributes = product.attributes || product.productAttributes || [];
    const sourceImages = Array.isArray(product.images)
      ? product.images
      : Array.isArray(product.imageUrls)
        ? product.imageUrls
        : [];
    const safeAttributes =
      Array.isArray(sourceAttributes) && sourceAttributes.length > 0
        ? sourceAttributes.map((attribute) => ({
            productAttributeId: attribute.productAttributeId ?? attribute.id ?? null,
            attributeTypeId: attribute.attributeTypeId ?? attribute.attributeId ?? '',
            attributeInputType: attribute.attributeInputType || attribute.inputType || '',
            label: attribute.label || '',
            values: (
              attribute.productAttributeValues ||
              attribute.productAttributeValueResponses ||
              attribute.values ||
              []
            ).map((value) => ({
              productAttributeValueId: value.productAttributeValueId ?? value.id ?? null,
              attributeValueId: value.attributeValueId ?? value.AttributeValueId ?? '',
              valueLabel: value.attributeValueName || value.value || '',
              extraPrice: Number(value.extraPrice ?? 0),
            })),
          }))
        : [];
    const safeImages =
      Array.isArray(sourceImages) && sourceImages.length > 0
        ? sourceImages
            .map((img, idx) => {
              const url =
                typeof img === 'string'
                  ? img
                  : img?.imageUrl ?? img?.url ?? img?.image ?? img?.imageURL ?? '';
              if (!url) return null;
              return {
                id: typeof img === 'string' ? null : img?.id ?? img?.productImageId ?? null,
                url,
                preview: url,
                file: null,
                createdAt: typeof img === 'string' ? null : img?.createdAt ?? null,
                isPrimary:
                  typeof img === 'string'
                    ? idx === 0
                    : Boolean(img?.isPrimary) || idx === 0,
              };
            })
            .filter(Boolean)
        : [];
    const primaryImageIndex =
      safeImages.findIndex((img) => img.isPrimary) !== -1
        ? safeImages.findIndex((img) => img.isPrimary)
        : 0;
    setProductForm({
      name: product.name || '',
      description: product.description || '',
      basePrice: product.basePrice ?? '',
      stock: product.stock ?? '',
      taxRate: product.taxRate != null ? Number(product.taxRate) * 100 : '',
      category: product.category || '',
      images: safeImages,
      primaryImageIndex,
      attributes: safeAttributes,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetProductForm = useCallback(() => {
    setProductForm(createEmptyProduct());
    setEditingProductId(null);
    navigate('products');
  }, [navigate]);

  const startCreateProduct = useCallback(() => {
    setProductForm(createEmptyProduct());
    setEditingProductId(null);
    navigate('products', 'new', 'create');
  }, [navigate]);

  const submitProduct = async (event) => {
    event.preventDefault();
    const method = editingProductId ? 'PUT' : 'POST';
    const url = editingProductId ? `${API_BASE}/product/${editingProductId}` : `${API_BASE}/product`;
    const images = productForm.images || [];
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

    const uploadFileAndGetUrl = async (image, index) => {
      if (!image.file) return image.url;
      const safeName = `${Date.now()}-${index}-${image.file.name}`;
      const presignResponse = await fetch(
        `${API_BASE}/s3/presign?filename=${encodeURIComponent(safeName)}`,
      );
      console.log(presignResponse);
      if (!presignResponse.ok) {
        throw new Error('Failed to get presigned URL');
      }
      const { url: presignedUrl } = await presignResponse.json();
      console.log(presignedUrl);
      const putResult = await fetch(presignedUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': image.file.type || 'application/octet-stream',
        },
        body: image.file,
      });
      console.log(putResult)
      if (!putResult.ok) {
        throw new Error('Failed to upload image to S3');
      }
      return presignedUrl.split('?')[0];
    };

    try {
      const finalImages = [];
      for (let i = 0; i < orderedImages.length; i++) {
        const finalUrl = await uploadFileAndGetUrl(orderedImages[i], i);
        if (!finalUrl) {
          continue;
        }
        finalImages.push({
          ...orderedImages[i],
          url: finalUrl,
          preview: finalUrl,
          file: null,
          isPrimary: i === 0,
        });
      }

      const sanitizedForm = {
        ...productForm,
        images: finalImages,
        primaryImageIndex: 0, // already ordered
      };

      console.log(sanitizedForm)

      const payload = editingProductId
        ? buildUpdateProductPayload(sanitizedForm, editingProductId)
        : buildCreateProductPayload(sanitizedForm);

      console.log(`[ProductAdmin] ${editingProductId ? 'Updating' : 'Creating'} product (JSON)`, { method, url });
      console.log(payload)
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Unable to save product.');
      }

      await loadProducts();
      setToast({ type: 'success', message: editingProductId ? 'Product updated.' : 'Product created.' });
      resetProductForm();
    } catch (error) {
      setToast({ type: 'error', message: error.message });
    }
  };

  const deleteProduct = async (productId) => {
    if (!window.confirm('Delete this product?')) return;

    try {
      const response = await fetch(`${API_BASE}/product/${productId}`, { method: 'DELETE' });
      if (!response.ok) {
        throw new Error('Unable to delete product.');
      }
      setProducts((previous) => previous.filter((product) => product.id !== productId));
      setToast({ type: 'success', message: 'Product deleted.' });
    } catch (error) {
      setToast({ type: 'error', message: error.message });
    }
  };

  const addProductAttribute = () => {
    setProductForm((previous) => ({
      ...previous,
      attributes: [
        ...(previous.attributes || []),
        { productAttributeId: null, attributeTypeId: '', attributeInputType: '', label: '', values: [] },
      ],
    }));
  };

  const removeProductAttribute = (index) => {
    setProductForm((previous) => ({
      ...previous,
      attributes: (previous.attributes || []).filter((_, idx) => idx !== index),
    }));
  };

  const updateProductAttributeType = (index, attributeTypeId) => {
    const normalizedId = attributeTypeId === '' ? '' : Number(attributeTypeId) || attributeTypeId;
    const attributeDef = attributes.find((item) => `${item.id}` === `${normalizedId}`);
    setProductForm((previous) => {
      const next = (previous.attributes || []).map((item, idx) =>
        idx === index
          ? {
              ...item,
              attributeTypeId: normalizedId,
              attributeInputType: attributeDef?.inputType || '',
              label: item.label || attributeDef?.name || '',
              values: [],
            }
          : item,
      );
      return { ...previous, attributes: next };
    });
  };

  const updateProductAttributeLabel = (index, label) => {
    setProductForm((previous) => {
      const next = (previous.attributes || []).map((item, idx) =>
        idx === index ? { ...item, label } : item,
      );
      return { ...previous, attributes: next };
    });
  };

  const toggleProductAttributeValue = (index, valueId, checked) => {
    setProductForm((previous) => {
      const next = (previous.attributes || []).map((item) => ({
        ...item,
        values: item.values ? [...item.values] : [],
      }));
      const target = next[index];
      if (!target) return previous;
      const valueIndex = (target.values || []).findIndex(
        (value) => `${value.attributeValueId}` === `${valueId}`,
      );
      if (checked && valueIndex === -1) {
        target.values.push({ productAttributeValueId: null, attributeValueId: valueId, extraPrice: 0 });
      } else if (!checked && valueIndex !== -1) {
        target.values.splice(valueIndex, 1);
      }
      next[index] = { ...target };
      return { ...previous, attributes: next };
    });
  };

  const updateProductAttributeExtraPrice = (index, valueId, extraPrice) => {
    setProductForm((previous) => {
      const next = (previous.attributes || []).map((item) => ({
        ...item,
        values: item.values ? [...item.values] : [],
      }));
      const target = next[index];
      if (!target) return previous;
      target.values = (target.values || []).map((value) =>
        `${value.attributeValueId}` === `${valueId}`
          ? { ...value, extraPrice: Number(extraPrice) || 0 }
          : value,
      );
      next[index] = { ...target };
      return { ...previous, attributes: next };
    });
  };

  return {
    productForm,
    editingProductId,
    startCreateProduct,
    handleProductChange,
    handleImageFilesSelected,
    setPrimaryImageIndex,
    removeImageAtIndex,
    submitProduct,
    resetProductForm,
    handleEditProduct,
    deleteProduct,
    addProductAttribute,
    removeProductAttribute,
    updateProductAttributeType,
    updateProductAttributeLabel,
    toggleProductAttributeValue,
    updateProductAttributeExtraPrice,
  };
}
