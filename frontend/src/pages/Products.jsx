import { useEffect, useMemo, useState } from "react";
import {
  Edit3,
  Package,
  Plus,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  fetchProducts,
  createProduct,
  updateProduct,
  removeProduct,
} from "../api/products.js";

const initialForm = {
  name: "",
  sku: "",
  price: "",
  stock: "",
  description: "",
};

export default function Products({ notify }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [selectedId, setSelectedId] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await fetchProducts();
      setProducts(data);
    } catch (error) {
      notify(error.message || "Unable to load products.", "danger");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedId(null);
    setForm(initialForm);
    setErrors({});
  };

  const handleChange = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const validate = () => {
    const validation = {};

    if (!form.name.trim()) validation.name = "Product name is required.";
    if (!form.sku.trim()) validation.sku = "SKU is required.";
    if (form.price === "" || Number(form.price) < 0) {
      validation.price = "Enter a valid price.";
    }
    if (form.stock === "" || Number(form.stock) < 0) {
      validation.stock = "Stock level must be zero or greater.";
    }

    setErrors(validation);
    return Object.keys(validation).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      description: form.description.trim() || null,
    };

    try {
      if (selectedId) {
        await updateProduct(selectedId, payload);
        notify("Product updated successfully.");
      } else {
        await createProduct(payload);
        notify("Product added successfully.");
      }

      resetForm();
      loadProducts();
    } catch (error) {
      notify(error.message || "Unable to save product.", "danger");
    }
  };

  const handleEdit = (product) => {
    setSelectedId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      price: String(product.price),
      stock: String(product.stock),
      description: product.description || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;

    try {
      await removeProduct(id);
      notify("Product removed.");
      loadProducts();
    } catch (error) {
      notify(error.message || "Unable to remove product.", "danger");
    }
  };

  const filteredProducts = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    if (!query) return products;

    return products.filter((product) =>
      [product.name, product.sku, product.description]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [products, searchTerm]);

  const inventoryValue = useMemo(
    () =>
      products.reduce(
        (sum, product) =>
          sum + Number(product.price || 0) * Number(product.stock || 0),
        0
      ),
    [products]
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const getStockClass = (stock) => {
    if (Number(stock) <= 5) return "stock-badge stock-badge-critical";
    if (Number(stock) <= 10) return "stock-badge stock-badge-low";
    return "stock-badge stock-badge-good";
  };

  const getStockLabel = (stock) => {
    if (Number(stock) <= 5) return "Critical";
    if (Number(stock) <= 10) return "Low";
    return "Healthy";
  };

  return (
    <section className="page-section">
      <div className="section-head">
        <div>
          <p className="eyebrow">Product Management</p>
          <h1>Inventory catalog</h1>
        </div>

        <span className="chip">
          {loading ? "Loading..." : `${products.length} products`}
        </span>
      </div>

      <div className="product-summary-grid">
        <article className="mini-stat-card">
          <span>Total SKUs</span>
          <strong>{loading ? "..." : products.length}</strong>
        </article>

        <article className="mini-stat-card">
          <span>Inventory Value</span>
          <strong>{loading ? "..." : formatCurrency(inventoryValue)}</strong>
        </article>

        <article className="mini-stat-card">
          <span>Low Stock</span>
          <strong>
            {loading
              ? "..."
              : products.filter((product) => Number(product.stock) <= 10)
                  .length}
          </strong>
        </article>
      </div>

      <div className="split-grid product-layout">
        <div className="panel-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">
                {selectedId ? "Update Inventory" : "New Product"}
              </p>
              <h2>{selectedId ? "Edit product details" : "Add product"}</h2>
            </div>

            <div className="panel-icon">
              <Package size={22} />
            </div>
          </div>

          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field-group">
              <span>Product Name</span>
              <input
                value={form.name}
                placeholder="Wireless Keyboard"
                onChange={(e) => handleChange("name", e.target.value)}
                className={errors.name ? "input-error" : ""}
              />
              {errors.name && <small>{errors.name}</small>}
            </label>

            <label className="field-group">
              <span>SKU Code</span>
              <input
                value={form.sku}
                placeholder="SKU-1024"
                onChange={(e) => handleChange("sku", e.target.value)}
                className={errors.sku ? "input-error" : ""}
              />
              {errors.sku && <small>{errors.sku}</small>}
            </label>

            <label className="field-group">
              <span>Price</span>
              <input
                type="number"
                step="0.01"
                value={form.price}
                placeholder="2499"
                onChange={(e) => handleChange("price", e.target.value)}
                className={errors.price ? "input-error" : ""}
              />
              {errors.price && <small>{errors.price}</small>}
            </label>

            <label className="field-group">
              <span>Stock Quantity</span>
              <input
                type="number"
                value={form.stock}
                placeholder="50"
                onChange={(e) => handleChange("stock", e.target.value)}
                className={errors.stock ? "input-error" : ""}
              />
              {errors.stock && <small>{errors.stock}</small>}
            </label>

            <label className="field-group full-width">
              <span>Description</span>
              <textarea
                rows="4"
                value={form.description}
                placeholder="Add product notes, category, supplier information..."
                onChange={(e) => handleChange("description", e.target.value)}
              />
            </label>

            <div className="form-actions">
              <button type="submit" className="button button-primary">
                <Plus size={18} />
                {selectedId ? "Update product" : "Save product"}
              </button>

              {selectedId && (
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={resetForm}
                >
                  <XCircle size={18} />
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="panel-panel">
          <div className="panel-head product-table-head">
            <div>
              <p className="eyebrow">Catalog</p>
              <h2>Current inventory</h2>
            </div>

            <div className="table-search">
              <Search size={17} />
              <input
                value={searchTerm}
                placeholder="Search products..."
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="panel-loader">Loading products...</div>
          ) : filteredProducts.length ? (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Stock</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="product-cell">
                          <div className="product-avatar">
                            {product.name?.charAt(0)?.toUpperCase() || "P"}
                          </div>
                          <div>
                            <strong>{product.name}</strong>
                            <p>{product.description || "No description"}</p>
                          </div>
                        </div>
                      </td>

                      <td>{product.sku}</td>

                      <td>
                        <span className={getStockClass(product.stock)}>
                          {product.stock} units
                        </span>
                      </td>

                      <td>{formatCurrency(product.price)}</td>

                      <td>
                        <span className={getStockClass(product.stock)}>
                          {getStockLabel(product.stock)}
                        </span>
                      </td>

                      <td>
                        <button
                          className="icon-button"
                          onClick={() => handleEdit(product)}
                        >
                          <Edit3 size={15} />
                          Edit
                        </button>

                        <button
                          className="icon-button icon-danger"
                          onClick={() => handleDelete(product.id)}
                        >
                          <Trash2 size={15} />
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
              <h3>No products found</h3>
              <p>
                Add a product or adjust your search keyword to view inventory
                items.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}