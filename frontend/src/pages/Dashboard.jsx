import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  IndianRupee,
  PackageCheck,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { fetchProducts } from "../api/products.js";
import { fetchCustomers } from "../api/customers.js";
import { fetchOrders } from "../api/orders.js";

export default function Dashboard({ notify }) {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [productData, customerData, orderData] = await Promise.all([
          fetchProducts(),
          fetchCustomers(),
          fetchOrders(),
        ]);

        setProducts(productData);
        setCustomers(customerData);
        setOrders(orderData);
      } catch (error) {
        notify(error.message || "Unable to load dashboard data.", "danger");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [notify]);

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

    const inventoryValue = products.reduce(
      (sum, product) =>
        sum + Number(product.price || 0) * Number(product.stock || 0),
      0
    );

    const lowStockProducts = products
      .filter((product) => Number(product.stock) <= 10)
      .sort((a, b) => Number(a.stock) - Number(b.stock));

    const recentOrders = [...orders].slice(-5).reverse();

    return {
      totalRevenue,
      inventoryValue,
      lowStockProducts,
      recentOrders,
    };
  }, [products, orders]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  return (
    <section className="page-section">
      <div className="section-head">
        <div>
          <p className="eyebrow">Command Center</p>
          <h1>Business operations overview</h1>
        </div>

        <span className="chip">
          {loading ? "Syncing data..." : "Live inventory data"}
        </span>
      </div>

      <div className="stat-grid dashboard-stat-grid">
        <article className="metric-card metric-card-purple">
          <div className="metric-icon">
            <Boxes size={22} />
          </div>
          <p className="metric-label">Total Products</p>
          <h2>{loading ? "..." : products.length}</h2>
          <p className="metric-note">Active SKUs available in inventory</p>
        </article>

        <article className="metric-card metric-card-blue">
          <div className="metric-icon">
            <Users size={22} />
          </div>
          <p className="metric-label">Customers</p>
          <h2>{loading ? "..." : customers.length}</h2>
          <p className="metric-note">Saved customer contact records</p>
        </article>

        <article className="metric-card metric-card-green">
          <div className="metric-icon">
            <ShoppingBag size={22} />
          </div>
          <p className="metric-label">Orders</p>
          <h2>{loading ? "..." : orders.length}</h2>
          <p className="metric-note">Total transactions processed</p>
        </article>

        <article className="metric-card metric-card-gold">
          <div className="metric-icon">
            <IndianRupee size={22} />
          </div>
          <p className="metric-label">Revenue</p>
          <h2>{loading ? "..." : formatCurrency(stats.totalRevenue)}</h2>
          <p className="metric-note">Generated from completed orders</p>
        </article>

        <article className="metric-card metric-card-cyan">
          <div className="metric-icon">
            <PackageCheck size={22} />
          </div>
          <p className="metric-label">Inventory Value</p>
          <h2>{loading ? "..." : formatCurrency(stats.inventoryValue)}</h2>
          <p className="metric-note">Current stock value estimate</p>
        </article>

        <article className="metric-card metric-card-red">
          <div className="metric-icon">
            <AlertTriangle size={22} />
          </div>
          <p className="metric-label">Low Stock</p>
          <h2>{loading ? "..." : stats.lowStockProducts.length}</h2>
          <p className="metric-note">Products under 10 available units</p>
        </article>
      </div>

      <div className="dashboard-grid">
        <div className="panel-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Inventory Alerts</p>
              <h2>Low stock products</h2>
            </div>
            <span className="chip">Threshold: 10 units</span>
          </div>

          {loading ? (
            <div className="panel-loader">Loading inventory...</div>
          ) : stats.lowStockProducts.length ? (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Stock</th>
                    <th>Price</th>
                  </tr>
                </thead>

                <tbody>
                  {stats.lowStockProducts.map((item) => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.sku}</td>
                      <td>
                        <span className="stock-badge stock-badge-low">
                          {item.stock} left
                        </span>
                      </td>
                      <td>{formatCurrency(item.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state-card">
              <h3>Inventory looks healthy</h3>
              <p>
                No products are below the low-stock threshold. Your current
                inventory pipeline is stable.
              </p>
            </div>
          )}
        </div>

        <div className="panel-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Recent Activity</p>
              <h2>Latest orders</h2>
            </div>

            <span className="chip">
              <TrendingUp size={14} />
              Updated
            </span>
          </div>

          {loading ? (
            <div className="panel-loader">Loading orders...</div>
          ) : stats.recentOrders.length ? (
            <div className="activity-list">
              {stats.recentOrders.map((order) => (
                <div className="activity-item" key={order.id}>
                  <div className="activity-icon">
                    <ShoppingBag size={18} />
                  </div>

                  <div>
                    <h4>Order #{order.id}</h4>
                    <p>
                      {order.customer_name || "Customer"} •{" "}
                      {order.item_count || 0} items
                    </p>
                  </div>

                  <strong>{formatCurrency(order.total)}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state-card">
              <h3>No recent orders</h3>
              <p>
                Create your first order to start tracking sales and inventory
                movement.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}


