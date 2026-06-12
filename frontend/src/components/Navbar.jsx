import { Search, Bell, UserCircle2 } from "lucide-react";

export default function Navbar({ onToggle }) {
  return (
    <header className="topbar">
      <button className="menu-button" onClick={onToggle}>
        <span className="menu-icon" />
      </button>

      <div className="topbar-left">
        <h2 className="topbar-heading">
          Inventory & Order Management
        </h2>
        <p className="topbar-subtitle">
          Monitor products, customers and orders in real time.
        </p>
      </div>

      <div className="topbar-right">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search..."
            disabled
          />
        </div>

        <button className="header-icon-btn">
          <Bell size={18} />
        </button>

        <div className="profile-chip">
          <UserCircle2 size={26} />
          <div>
            <span className="profile-name">Admin</span>
            <span className="profile-role">Operations</span>
          </div>
        </div>
      </div>
    </header>
  );
}