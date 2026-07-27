import "./sidebar.css";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { canAccessScreen } from "../Utils/permissionUtils";

const Icons = {
  Dashboard: () => (
    <svg className="icon" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M3 3h7v7H3V3zm0 11h7v7H3v-7zm11-11h7v13h-7V3zm0 15h7v4h-7v-4z" />
    </svg>
  ),
  Plus: () => (
    <svg className="icon" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M12 4v16m8-8H4" />
    </svg>
  ),
  FileText: () => (
    <svg className="icon" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M4 4h16v16H4z" />
      <path d="M8 8h8M8 12h6M8 16h4" />
    </svg>
  ),
  Users: () => (
    <svg className="icon" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M17 20v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 20v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  TrendingUp: () => (
    <svg className="icon" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  Settings: () => (
    <svg className="icon" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="3" />
      <path d="..." />
    </svg>
  ),
  Tag: () => (
    <svg className="icon" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M20.59 13.41a2 2 0 0 1 0 2.83l-7.76 7.76a2 2 0 0 1-2.83 0L2 14.83V9a2 2 0 0 1 2-2h5.83z" />
      <circle cx="7" cy="7" r="2" />
    </svg>
  ),
  Package: () => (
    <svg className="icon" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M21 16V8a2 2 0 0 0-1-1.73L12 2 4 6.27A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73L12 22l8-4.27a2 2 0 0 0 1-1.73z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22" x2="12" y2="12" />
    </svg>
  ),
  MessageCircle: () => (
    <svg className="icon" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
};

const navigation = [
  { key: "dashboard", name: "Dashboard", href: "/dashboard", icon: Icons.Dashboard, gradient: "purple-pink" },
  { key: "company", name: "Company", href: "/company", icon: Icons.Settings, gradient: "violet-indigo" },
  { key: "buyers", name: "Buyers", href: "/customers", icon: Icons.Users, gradient: "orange-red" },
  { key: "items", name: "Items", href: "/items", icon: Icons.Package, gradient: "teal-blue" },
  { key: "reports", name: "Reports", href: "/reports", icon: Icons.Package, gradient: "amber-lime" },
  { key: "new_invoices", name: "New Invoice", href: "/CreateInvoice", icon: Icons.Plus, gradient: "green" },
  { key: "all_invoices", name: "All Invoices", href: "/allinvoices", icon: Icons.FileText, gradient: "blue-cyan" },
  { key: "summary_report", name: "Summary Report", href: "/summaryreport", icon: Icons.FileText, gradient: "orange-red" },
  { key: "fbr_invoices", name: "FBR Invoices", href: "/fbrinvoices", icon: Icons.Tag, gradient: "yellow-orange" },
  { key: "send_to_fbr", name: "Send FBR Invoices", href: "/sendtofbr", icon: Icons.TrendingUp, gradient: "rose-fuchsia" },
  { key: "excel_import_invoice", name: "Excel Import Invoice", href: "/fbr", icon: Icons.TrendingUp, gradient: "sky-indigo" },
  { key: "approve_fbr", name: "Approved FBR", href: "/approvedfbr", icon: Icons.TrendingUp, gradient: "cyan-purple" },
  { key: "send_fbr_invoices", name: "Send FBR Invoices", href: "/sendfbrinvoices", icon: Icons.Tag, gradient: "amber-lime" },
  { key: "users", name: "Users", href: "/users", icon: Icons.Users, gradient: "indigo-violet" },
  { key: "roles", name: "Roles", href: "/roles", icon: Icons.Settings, gradient: "red-indigo" },
];

// Response page that will be visible to everyone
const responsePage = { 
  key: "response", 
  name: "Response Page", 
  href: "/responsepage", 
  icon: Icons.MessageCircle, 
  gradient: "emerald-teal" 
};

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const handleRouteChange = () => setIsMobileOpen(false);
    window.addEventListener("popstate", handleRouteChange);
    return () => window.removeEventListener("popstate", handleRouteChange);
  }, []);

  // Custom function to check if item should be shown
  const shouldShowItem = (itemKey) => {
    // Always show response page
    if (itemKey === "response") {
      console.log("Response page is always visible");
      return true;
    }
    // For other items, check permissions
    return canAccessScreen(itemKey);
  };

  // Get filtered navigation items
  const filteredNavigation = navigation.filter((item) => shouldShowItem(item.key));
  
  // Add response page to the end (visible to everyone)
  const allNavigationItems = [...filteredNavigation, responsePage];

  // Debug logging
  useEffect(() => {
    console.log("Current path:", currentPath);
    console.log("Navigation items:", allNavigationItems);
    console.log("Response page href:", responsePage.href);
  }, [currentPath, allNavigationItems]);

  return (
    <>
      <button className="mobile-toggle no-print" onClick={() => setIsMobileOpen(!isMobileOpen)}>
        ☰
      </button>

      <nav className={`sidebar no-print ${isMobileOpen ? "show" : ""}`}>
        <div className="sidebar-header">
          <div className="logo-container">
            <h2 className="logo-title">FBR System</h2>
          </div>
          <div className="header-line"></div>
        </div>

        <ul className="nav-list">
          {allNavigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.href;

            return (
              <li
                key={item.name}
                className={`nav-item ${item.gradient} ${isActive ? "active" : ""}`}
                onClick={() => {
                  console.log("Navigating to:", item.href);
                  navigate(item.href);
                  setIsMobileOpen(false);
                }}
              >
                <div className={`icon-box ${isActive ? "active-icon" : ""}`}>
                  <Icon />
                </div>
                <span className="label">{item.name}</span>
                {isActive && <div className="ping-dot" />}
              </li>
            );
          })}
        </ul>

        <div className="sidebar-footer">
          <div className="footer-text">Pakistan Tax Compliance</div>
          <div className="status-indicator">
            <div className="status-dot" />
            <span>System Online</span>
          </div>
        </div>
      </nav>
    </>
  );
}