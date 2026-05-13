import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import apiClient from '../config/api';
import { API_ENDPOINTS } from '../config/constants';
import { Button, FormField, FormInput, FormRow, FormSelect } from '../components/ui';
import { getCurrentUserId, isCurrentUserShopAdmin } from '../utils/currentUser';
import { useToast } from '../components/ToastProvider';
import './CreateOrderModal.css';

const ORDER_STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const unwrapList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.result)) return data.result;
  return [];
};

const toNum = (v) => Number(v ?? 0) || 0;

/** Tax flag in product API uses both `taxApplicable` and the typo `taxAppilcable`. */
const productTaxApplicable = (p) => p?.taxApplicable ?? p?.taxAppilcable ?? false;

const productKey = (p) => Number(p?.productId ?? p?.id) || 0;
const branchKey = (b) => Number(b?.branchID ?? b?.branchId) || 0;
const customerKey = (c) => Number(c?.customerId ?? c?.id) || 0;

const customerLabel = (c) => {
  const name = (c?.custName ?? c?.name ?? '').trim();
  const code = (c?.customerCode ?? '').trim();
  if (name && code) return `${name} (${code})`;
  return name || code || `Customer #${customerKey(c)}`;
};

const todayLocalDate = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const dateInputToIso = (val) => {
  if (!val) return new Date().toISOString();
  const d = new Date(`${val}T00:00:00`);
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  return d.toISOString();
};

/**
 * Compute per-line money breakdown.
 * Discount is treated as a flat amount (currency, per line) — matches the
 * SaveOrderList schema where `discount` is a single number per item.
 */
const computeLine = (item) => {
  const qty = toNum(item.quantity);
  const price = toNum(item.price);
  const discount = toNum(item.discount);
  const subtotal = qty * price;
  const discounted = Math.max(0, subtotal - discount);
  const tax = item.taxApplicable ? (discounted * toNum(item.taxPercentage)) / 100 : 0;
  return { subtotal, discount, tax, total: discounted + tax };
};

const CreateOrderModal = ({ open, onClose, onSuccess }) => {
  const { showToast } = useToast();

  const [bootLoading, setBootLoading] = useState(false);
  const [bootError, setBootError] = useState(null);

  const [customers, setCustomers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [products, setProducts] = useState([]);

  const [customerId, setCustomerId] = useState('');
  const [branchId, setBranchId] = useState('');
  const [orderStatus, setOrderStatus] = useState('pending');
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(todayLocalDate());

  const [contactPerson, setContactPerson] = useState('');
  const [deliveryReceivedBy, setDeliveryReceivedBy] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [isDeliveryAddressChange, setIsDeliveryAddressChange] = useState(false);

  const [productPickerId, setProductPickerId] = useState('');
  const [cart, setCart] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const isShopAdmin = isCurrentUserShopAdmin();
  const userId = getCurrentUserId();

  const resetForm = useCallback(() => {
    setCustomerId('');
    setBranchId('');
    setOrderStatus('pending');
    setExpectedDeliveryDate(todayLocalDate());
    setContactPerson('');
    setDeliveryReceivedBy('');
    setDeliveryAddress('');
    setLatitude('');
    setLongitude('');
    setIsDeliveryAddressChange(false);
    setProductPickerId('');
    setCart([]);
    setSubmitError(null);
  }, []);

  const fetchBootData = useCallback(async () => {
    setBootLoading(true);
    setBootError(null);
    try {
      const customersUrl =
        isShopAdmin && userId > 0
          ? API_ENDPOINTS.GET_CUSTOMERS_BY_USER(userId)
          : API_ENDPOINTS.GET_CUSTOMERS;
      const branchesUrl =
        isShopAdmin && userId > 0
          ? API_ENDPOINTS.SHOP_BRANCHES_BY_USER(userId)
          : API_ENDPOINTS.SHOP_BRANCHES;

      const [cRes, bRes, pRes] = await Promise.all([
        apiClient.get(customersUrl),
        apiClient.get(branchesUrl),
        apiClient.get(API_ENDPOINTS.GET_PRODUCTS),
      ]);

      setCustomers(unwrapList(cRes.data));
      setBranches(unwrapList(bRes.data));
      setProducts(unwrapList(pRes.data));
    } catch (e) {
      setBootError(e.response?.data?.message || e.message || 'Failed to load order data');
      setCustomers([]);
      setBranches([]);
      setProducts([]);
    } finally {
      setBootLoading(false);
    }
  }, [isShopAdmin, userId]);

  useEffect(() => {
    if (!open) return;
    resetForm();
    fetchBootData();
  }, [open, fetchBootData, resetForm]);

  /** When the user picks a customer, prefill delivery info from the customer record. */
  useEffect(() => {
    if (!customerId) return;
    const c = customers.find((x) => customerKey(x) === Number(customerId));
    if (!c) return;
    setContactPerson(c.custName ?? c.name ?? '');
    setDeliveryAddress(c.address ?? '');
    setLatitude(c.latitude != null && c.latitude !== '' ? String(c.latitude) : '');
    setLongitude(c.longitude != null && c.longitude !== '' ? String(c.longitude) : '');
  }, [customerId, customers]);

  /** Switching branch invalidates cart (product belongs to a branch). */
  useEffect(() => {
    setCart([]);
    setProductPickerId('');
  }, [branchId]);

  const branchProducts = useMemo(() => {
    const bid = Number(branchId);
    if (!bid) return [];
    return products.filter(
      (p) => Number(p.branchId) === bid && p.status !== false && p.status !== 'false',
    );
  }, [branchId, products]);

  const productOptions = useMemo(
    () =>
      branchProducts
        .filter((p) => productKey(p) > 0)
        .filter((p) => !cart.some((line) => line.productId === productKey(p)))
        .map((p) => ({
          value: String(productKey(p)),
          label: `${p.name || `Product #${productKey(p)}`} — ${toNum(p.price).toFixed(2)}`,
        })),
    [branchProducts, cart],
  );

  const handleAddProduct = () => {
    const pid = Number(productPickerId);
    if (!pid) return;
    const product = branchProducts.find((p) => productKey(p) === pid);
    if (!product) return;
    setCart((prev) => [
      ...prev,
      {
        productId: pid,
        name: product.name || `Product #${pid}`,
        productCode: product.productCode || '',
        quantity: 1,
        price: toNum(product.price),
        cost: toNum(product.cost),
        discount: 0,
        taxApplicable: Boolean(productTaxApplicable(product)),
        taxPercentage: toNum(product.taxPercentage),
        stock: toNum(product.stock),
      },
    ]);
    setProductPickerId('');
  };

  const updateLine = (productId, patch) => {
    setCart((prev) => prev.map((line) => (line.productId === productId ? { ...line, ...patch } : line)));
  };

  const removeLine = (productId) => {
    setCart((prev) => prev.filter((line) => line.productId !== productId));
  };

  const totals = useMemo(() => {
    let subtotal = 0;
    let discount = 0;
    let tax = 0;
    let total = 0;
    cart.forEach((line) => {
      const t = computeLine(line);
      subtotal += t.subtotal;
      discount += t.discount;
      tax += t.tax;
      total += t.total;
    });
    return { subtotal, discount, tax, total };
  }, [cart]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    if (!Number(customerId)) {
      setSubmitError('Please select a customer.');
      return;
    }
    if (!Number(branchId)) {
      setSubmitError('Please select a branch.');
      return;
    }
    if (cart.length === 0) {
      setSubmitError('Add at least one product to the cart.');
      return;
    }
    const invalidQty = cart.find((line) => toNum(line.quantity) <= 0);
    if (invalidQty) {
      setSubmitError(`Quantity for "${invalidQty.name}" must be greater than zero.`);
      return;
    }

    const customer = customers.find((x) => customerKey(x) === Number(customerId));
    const shopkeeperId =
      Number(customer?.shopkeeperId) || (isShopAdmin ? userId : 0);

    const orderDateIso = new Date().toISOString();
    const expectedIso = dateInputToIso(expectedDeliveryDate);

    const payload = cart.map((line) => ({
      orderId: 0,
      shopkeeperId,
      branchId: Number(branchId),
      customerId: Number(customerId),
      productId: line.productId,
      quantity: toNum(line.quantity),
      price: toNum(line.price),
      discount: toNum(line.discount),
      cost: toNum(line.cost),
      taxApplicable: Boolean(line.taxApplicable),
      taxPercentage: toNum(line.taxPercentage),
      isDeliveryAddressChange: Boolean(isDeliveryAddressChange),
      deliveryAddress: deliveryAddress || '',
      contactPerson: contactPerson || '',
      deliveryReceivedBy: deliveryReceivedBy || '',
      latitude: latitude === '' ? 0 : toNum(latitude),
      longitude: longitude === '' ? 0 : toNum(longitude),
      orderStatus,
      orderDate: orderDateIso,
      expectedDeliveryDate: expectedIso,
      confirmDeliveryDate: expectedIso,
      userId,
    }));

    setSubmitting(true);
    try {
      await apiClient.post(API_ENDPOINTS.SAVE_ORDER_LIST, payload);
      showToast('Order created successfully.', 'success');
      onSuccess?.();
      onClose?.();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to create order';
      setSubmitError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  const customerOptions = customers
    .filter((c) => customerKey(c) > 0)
    .map((c) => ({ value: String(customerKey(c)), label: customerLabel(c) }));

  const branchOptions = branches
    .filter((b) => branchKey(b) > 0)
    .map((b) => ({
      value: String(branchKey(b)),
      label: (b.branchName || `Branch #${branchKey(b)}`).trim(),
    }));

  const noBranchSelected = !Number(branchId);

  return (
    <div
      className="modal-overlay create-order-overlay"
      onClick={() => !submitting && onClose?.()}
    >
      <div className="modal create-order-modal" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
          <div className="modal-header">
            <h2>
              <ShoppingCart size={18} aria-hidden /> Create order
            </h2>
            <button
              type="button"
              className="close-btn"
              onClick={() => onClose?.()}
              disabled={submitting}
              aria-label="Close create order"
            >
              <X size={20} />
            </button>
          </div>

          <div className="modal-body create-order-body">
            {bootLoading && (
              <div className="create-order-status">
                <Loader className="spin" size={20} />
                <span>Loading data…</span>
              </div>
            )}
            {bootError && !bootLoading && (
              <div className="create-order-error">{bootError}</div>
            )}

            {!bootLoading && !bootError && (
              <>
                {submitError && <div className="create-order-error">{submitError}</div>}

                <FormRow cols={2}>
                  <FormSelect
                    label="Customer"
                    name="customerId"
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    placeholder={customerOptions.length ? 'Select customer…' : 'No customers available'}
                    options={customerOptions}
                    disabled={!customerOptions.length}
                    required
                  />
                  <FormSelect
                    label="Branch"
                    name="branchId"
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    placeholder={branchOptions.length ? 'Select branch…' : 'No branches available'}
                    options={branchOptions}
                    disabled={!branchOptions.length}
                    required
                  />
                </FormRow>

                <FormRow cols={2}>
                  <FormSelect
                    label="Order status"
                    name="orderStatus"
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value)}
                    options={ORDER_STATUS_OPTIONS}
                    placeholder={null}
                  />
                  <FormInput
                    label="Expected delivery"
                    type="date"
                    name="expectedDeliveryDate"
                    value={expectedDeliveryDate}
                    onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                  />
                </FormRow>

                <section className="create-order-section">
                  <header className="create-order-section__header">
                    <h3>Cart</h3>
                    <span className="create-order-section__hint">
                      {noBranchSelected
                        ? 'Pick a branch to enable products'
                        : `${cart.length} item${cart.length === 1 ? '' : 's'}`}
                    </span>
                  </header>

                  <div className="create-order-add-row">
                    <div style={{ flex: 1 }}>
                      <FormSelect
                        label={null}
                        name="productPicker"
                        value={productPickerId}
                        onChange={(e) => setProductPickerId(e.target.value)}
                        placeholder={
                          noBranchSelected
                            ? 'Select a branch first…'
                            : productOptions.length
                            ? 'Pick a product to add…'
                            : 'No more products available'
                        }
                        options={productOptions}
                        disabled={noBranchSelected || !productOptions.length}
                      />
                    </div>
                    <Button
                      variant="primary"
                      icon={<Plus size={16} />}
                      onClick={handleAddProduct}
                      disabled={noBranchSelected || !productPickerId}
                    >
                      Add to cart
                    </Button>
                  </div>

                  <div className="create-order-cart">
                    {cart.length === 0 ? (
                      <div className="create-order-cart__empty">
                        Cart is empty. Pick products from the dropdown above.
                      </div>
                    ) : (
                      <table className="create-order-cart__table">
                        <thead>
                          <tr>
                            <th>Product</th>
                            <th className="num">Price</th>
                            <th className="num">Qty</th>
                            <th className="num">Discount</th>
                            <th className="num">Tax</th>
                            <th className="num">Line total</th>
                            <th />
                          </tr>
                        </thead>
                        <tbody>
                          {cart.map((line) => {
                            const t = computeLine(line);
                            return (
                              <tr key={line.productId}>
                                <td>
                                  <div className="create-order-cart__name">
                                    <span>{line.name}</span>
                                    {line.productCode && (
                                      <small>{line.productCode}</small>
                                    )}
                                  </div>
                                </td>
                                <td className="num">
                                  <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={line.price}
                                    onChange={(e) =>
                                      updateLine(line.productId, { price: e.target.value })
                                    }
                                    className="create-order-cart__input"
                                  />
                                </td>
                                <td className="num">
                                  <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={line.quantity}
                                    onChange={(e) =>
                                      updateLine(line.productId, { quantity: e.target.value })
                                    }
                                    className="create-order-cart__input create-order-cart__input--qty"
                                  />
                                </td>
                                <td className="num">
                                  <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={line.discount}
                                    onChange={(e) =>
                                      updateLine(line.productId, { discount: e.target.value })
                                    }
                                    className="create-order-cart__input"
                                  />
                                </td>
                                <td className="num">{t.tax.toFixed(2)}</td>
                                <td className="num create-order-cart__total">
                                  {t.total.toFixed(2)}
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className="action-btn delete"
                                    title="Remove"
                                    onClick={() => removeLine(line.productId)}
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>

                  {cart.length > 0 && (
                    <div className="create-order-totals">
                      <div>
                        <span>Subtotal</span>
                        <strong>{totals.subtotal.toFixed(2)}</strong>
                      </div>
                      <div>
                        <span>Discount</span>
                        <strong>−{totals.discount.toFixed(2)}</strong>
                      </div>
                      <div>
                        <span>Tax</span>
                        <strong>{totals.tax.toFixed(2)}</strong>
                      </div>
                      <div className="create-order-totals__grand">
                        <span>Total</span>
                        <strong>{totals.total.toFixed(2)}</strong>
                      </div>
                    </div>
                  )}
                </section>

                <section className="create-order-section">
                  <header className="create-order-section__header">
                    <h3>Delivery</h3>
                    <label className="create-order-checkbox">
                      <input
                        type="checkbox"
                        checked={isDeliveryAddressChange}
                        onChange={(e) => setIsDeliveryAddressChange(e.target.checked)}
                      />
                      <span>Different from customer address</span>
                    </label>
                  </header>

                  <FormRow cols={2}>
                    <FormInput
                      label="Contact person"
                      name="contactPerson"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="Person to contact"
                    />
                    <FormInput
                      label="Received by"
                      name="deliveryReceivedBy"
                      value={deliveryReceivedBy}
                      onChange={(e) => setDeliveryReceivedBy(e.target.value)}
                      placeholder="Receiver name"
                    />
                  </FormRow>

                  <FormField label="Delivery address" htmlFor="create-order-address">
                    <textarea
                      id="create-order-address"
                      rows={2}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Street, city, postal code"
                      disabled={!isDeliveryAddressChange && Boolean(deliveryAddress)}
                      className="create-order-textarea"
                    />
                  </FormField>

                  <FormRow cols={2}>
                    <FormInput
                      label="Latitude"
                      name="latitude"
                      type="number"
                      step="any"
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      placeholder="0"
                    />
                    <FormInput
                      label="Longitude"
                      name="longitude"
                      type="number"
                      step="any"
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      placeholder="0"
                    />
                  </FormRow>
                </section>
              </>
            )}
          </div>

          <div className="modal-footer">
            <Button variant="secondary" onClick={() => onClose?.()} disabled={submitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              disabled={bootLoading || Boolean(bootError) || cart.length === 0}
            >
              Place order
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateOrderModal;
