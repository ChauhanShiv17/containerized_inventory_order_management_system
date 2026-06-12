import { useEffect, useState } from "react";
import { fetchCustomers, createCustomer, removeCustomer } from "../api/customers.js";

const initialForm = { name: "", email: "", phone: "" };

export default function Customers({ notify }) {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      setCustomers(await fetchCustomers());
    } catch (error) {
      notify(error.message || "Unable to load customers.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const validate = () => {
    const validation = {};
    if (!form.name.trim()) validation.name = "Customer name is required.";
    if (!form.email.trim() || !form.email.includes("@")) validation.email = "Enter a valid email address.";
    setErrors(validation);
    return Object.keys(validation).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    try {
      await createCustomer({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
      });
      notify("Customer added successfully.");
      setForm(initialForm);
      loadCustomers();
    } catch (error) {
      notify(error.message || "Unable to save customer.", "danger");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this customer? Existing orders will remain archived.")) return;
    try {
      await removeCustomer(id);
      notify("Customer removed.");
      loadCustomers();
    } catch (error) {
      notify(error.message || "Unable to remove customer.", "danger");
    }
  };

  return (
    <section className="page-section">
      <div className="section-head">
        <div>
          <p className="eyebrow">Customer Management</p>
          <h1>Keep customer records tidy</h1>
        </div>
      </div>

      <div className="split-grid">
        <div className="panel-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">New customer</p>
              <h2>Capture contact details</h2>
            </div>
          </div>

          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field-group">
              <span>Name</span>
              <input
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                className={errors.name ? "input-error" : ""}
              />
              {errors.name && <small>{errors.name}</small>}
            </label>

            <label className="field-group">
              <span>Email</span>
              <input
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className={errors.email ? "input-error" : ""}
              />
              {errors.email && <small>{errors.email}</small>}
            </label>

            <label className="field-group full-width">
              <span>Phone</span>
              <input value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} />
            </label>

            <div className="form-actions">
              <button type="submit" className="button button-primary">
                Add customer
              </button>
            </div>
          </form>
        </div>

        <div className="panel-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Customer directory</p>
              <h2>Active contacts</h2>
            </div>
          </div>

          {loading ? (
            <div className="panel-loader">Loading customers...</div>
          ) : customers.length ? (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id}>
                      <td>{customer.name}</td>
                      <td>{customer.email}</td>
                      <td>{customer.phone || "—"}</td>
                      <td>
                        <button className="icon-button icon-danger" onClick={() => handleDelete(customer.id)}>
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
              <h3>No customers yet</h3>
              <p>Add customers to generate orders and keep contact data organized.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
