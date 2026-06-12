import { useEffect, useMemo, useState } from "react";
import { fetchCustomers } from "../api/customers.js";
import { fetchProducts } from "../api/products.js";
import { fetchOrders, fetchOrderById, createOrder, removeOrder } from "../api/orders.js";

const blankItem = { product_id: "", quantity: 1 };

export default function Orders({ notify }) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [items, setItems] = useState([blankItem]);
  const [customerId, setCustomerId] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [customerData, productData, orderData] = await Promise.all([
        fetchCustomers(),
        fetchProducts(),
        fetchOrders(),
      ]);
      setCustomers(customerData);
      setProducts(productData);
      setOrders(orderData);
    } catch (error) {
      notify(error.message || "Unable to load order data.");
    } finally {
      setLoading(false);
    }
  };

  const lineItems = useMemo(
    () => items.filter((item) => item.product_id),
    [items]
  );

  const handleItemChange = (index, key, value) => {
    setItems((current) => {
      const next = [...current];
      next[index] = { ...next[index], [key]: key === "product_id" ? value : Number(value) };
      return next;
    });
  };

  const addItem = () => {
    setItems((current) => [...current, blankItem]);
  };

  const removeItem = (index) => {
    setItems((current) => current.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!customerId) {
      notify("Please select a customer for the order.", "danger");
      return;
    }

    const validItems = items.filter((item) => item.product_id && item.quantity > 0);
    if (!validItems.length) {
      notify("Add at least one product to create the order.", "danger");
      return;
    }

    try {
      await createOrder({
        customer_id: Number(customerId),
        items: validItems.map((item) => ({
          product_id: Number(item.product_id),
          quantity: Number(item.quantity),
        })),
      });
      notify("Order created successfully.");
      setCustomerId("");
      setItems([blankItem]);
      loadAll();
    } catch (error) {
      notify(error.message || "Unable to create order.", "danger");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this order and restore stock levels?")) return;
    try {
      await removeOrder(id);
      notify("Order deleted.");
      if (selectedOrder?.id === id) setSelectedOrder(null);
      loadAll();
    } catch (error) {
      notify(error.message || "Unable to remove order.", "danger");
    }
  };

  const openOrder = async (order) => {
    try {
      const detail = await fetchOrderById(order.id);
      setSelectedOrder(detail);
    } catch (error) {
      notify(error.message || "Unable to load order details.", "danger");
    }
  };

  return (
    <section className="page-section">
      <div className="section-head">
        <div>
          <p className="eyebrow">Order Management</p>
          <h1>Create and review orders</h1>
        </div>
      </div>

      <div className="split-grid">
        <div className="panel-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">New order</p>
              <h2>Checkout process</h2>
            </div>
          </div>

          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field-group full-width">
              <span>Customer</span>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">Select customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name} ({customer.email})
                  </option>
                ))}
              </select>
            </label>

            <div className="order-items">
              <div className="order-head">
                <h3>Order items</h3>
                <button type="button" className="button button-secondary" onClick={addItem}>
                  Add item
                </button>
              </div>

              {items.map((item, index) => (
                <div key={index} className="order-row">
                  <label className="field-group">
                    <span>Product</span>
                    <select value={item.product_id} onChange={(e) => handleItemChange(index, "product_id", e.target.value)}>
                      <option value="">Choose product</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} — {product.sku}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field-group small">
                    <span>Qty</span>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                    />
                  </label>

                  <button type="button" className="button button-tertiary" onClick={() => removeItem(index)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button type="submit" className="button button-primary">
                Create order
              </button>
            </div>
          </form>
        </div>

        <div className="panel-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Recent orders</p>
              <h2>Order history</h2>
            </div>
          </div>

          {loading ? (
            <div className="panel-loader">Loading orders...</div>
          ) : orders.length ? (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Items</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className={selectedOrder?.id === order.id ? "row-selected" : ""}>
                      <td>{order.id}</td>
                      <td>{order.customer_name}</td>
                      <td>${order.total.toFixed(2)}</td>
                      <td>{order.item_count}</td>
                      <td>
                        <button className="icon-button" onClick={() => openOrder(order)}>
                          View
                        </button>
                        <button className="icon-button icon-danger" onClick={() => handleDelete(order.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state-card">
              <h3>No orders yet</h3>
              <p>Create an order from products and customers to begin tracking revenue and stock movement.</p>
            </div>
          )}

          {selectedOrder && (
            <div className="detail-panel">
              <div className="detail-head">
                <h3>Order details</h3>
                <span>Order #{selectedOrder.id}</span>
              </div>
              <div className="detail-row">
                <div>
                  <p className="detail-label">Customer</p>
                  <p>{selectedOrder.customer_name}</p>
                </div>
                <div>
                  <p className="detail-label">Total</p>
                  <p>${selectedOrder.total.toFixed(2)}</p>
                </div>
              </div>
              <div className="detail-items">
                <h4>Items</h4>
                <div className="table-scroll">
                  <table className="data-table compact">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Qty</th>
                        <th>Unit</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.product_name}</td>
                          <td>{item.quantity}</td>
                          <td>${item.unit_price.toFixed(2)}</td>
                          <td>${item.line_total.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
