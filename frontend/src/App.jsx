import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Navbar from "./components/Navbar.jsx";
import Toast from "./components/Toast.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Products from "./pages/Products.jsx";
import Customers from "./pages/Customers.jsx";
import Orders from "./pages/Orders.jsx";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (message, variant = "success") => {
    setToast({ message, variant });
    window.setTimeout(() => setToast(null), 3200);
  };

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
        <div className="app-view">
          <Navbar onToggle={() => setSidebarOpen((open) => !open)} />
          <main className="page-wrapper">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard notify={notify} />} />
              <Route path="/products" element={<Products notify={notify} />} />
              <Route path="/customers" element={<Customers notify={notify} />} />
              <Route path="/orders" element={<Orders notify={notify} />} />
            </Routes>
          </main>
        </div>
        {toast && <Toast message={toast.message} variant={toast.variant} />}
      </div>
    </BrowserRouter>
  );
}

export default App;
