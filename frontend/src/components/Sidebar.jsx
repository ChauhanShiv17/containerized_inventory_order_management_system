import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  BarChart3,
} from "lucide-react";

const links = [
  {
    label: "Dashboard",
    to: "/dashboard",
    icon: <LayoutDashboard size={20} />,
  },
  {
    label: "Products",
    to: "/products",
    icon: <Package size={20} />,
  },
  {
    label: "Customers",
    to: "/customers",
    icon: <Users size={20} />,
  },
  {
    label: "Orders",
    to: "/orders",
    icon: <ShoppingCart size={20} />,
  },
];

export default function Sidebar({ open, setOpen }) {
  return (
    <aside className={open ? "sidebar sidebar-open" : "sidebar"}>
      <div className="brand-panel">
        <div className="brand-container">
          <div className="brand-mark">
            <BarChart3 size={28} />
          </div>

          <div>
            <h2 className="brand-name">Ethara</h2>
            <p className="brand-tag">Inventory Intelligence</p>
          </div>
        </div>
      </div>

      <nav className="nav-links">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              isActive ? "nav-item nav-active" : "nav-item"
            }
            onClick={() => setOpen(false)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-footer-card">
          <h4>Business Insights</h4>
          <p>
            Track inventory, customers, and orders from a single
            intelligent dashboard.
          </p>
        </div>
      </div>
    </aside>
  );
}