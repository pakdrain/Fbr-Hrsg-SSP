import React, { useEffect, useState } from "react";
import "../style/dashboard.css";
import "../style/topbar.css";
import { useNavigate } from "react-router-dom";

const Icons = {
  FileText: () => (
    <svg width="24" height="24" fill="currentColor">
      <rect x="4" y="4" width="16" height="16" rx="2" />
    </svg>
  ),
  Percent: () => (
    <svg width="24" height="24" fill="currentColor">
      <circle cx="7" cy="7" r="2" />
      <circle cx="17" cy="17" r="2" />
      <line
        x1="7"
        y1="17"
        x2="17"
        y2="7"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  ),
  Coins: () => (
    <svg
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle cx="12" cy="12" r="10" />
    </svg>
  ),
  Shield: () => (
    <svg
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 2l8 4v6c0 5.25-3.5 10-8 12-4.5-2-8-6.75-8-12V6l8-4z" />
    </svg>
  ),
  TrendingUp: () => (
    <svg width="14" height="14" fill="none" stroke="green" strokeWidth="2">
      <polyline points="3,12 9,6 12,9" />
    </svg>
  ),
  Star: () => (
    <svg width="14" height="14" fill="gray">
      <polygon points="7,1 9,5 13,5 10,8 11,12 7,10 3,12 4,8 1,5 5,5" />
    </svg>
  ),
  Activity: () => (
    <svg width="14" height="14" fill="none" stroke="#aaa" strokeWidth="2">
      <polyline points="1,7 5,7 7,2 9,12 11,7 13,7" />
    </svg>
  ),
  Zap: () => (
    <svg width="14" height="14" fill="none" stroke="#aaa" strokeWidth="2">
      <polygon points="6,1 3,8 8,8 5,13 11,6 7,6" />
    </svg>
  ),
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [statsData, setStatsData] = useState([]);
  const [extraStats, setExtraStats] = useState([]); // 👈 new API data
  const [invoices, setInvoices] = useState([]);
  const [username, setUsername] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("loggedInUsername");
    navigate("/", { replace: true });
  };

  const exportToExcel = () => {
    if (!invoices.length) return;

    const headers = [
      "Invoice ID",
      "Customer",
      "Date",
      "Amount (PKR)",
      "Sales Tax (PKR)",
      "Status",
    ];

    const rows = invoices.map((inv) => [
      inv.invoice_id,
      inv.customer,
      new Date(inv.invoice_date).toLocaleDateString(),
      Number(inv.total_amount).toLocaleString(),
      Number(inv.sales_tax ?? 0).toLocaleString(),
      inv.document_type || "N/A",
    ]);

    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join(
      "\n"
    );

    const blob = new Blob(["\ufeff" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Invoices_Export.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const fetchStatsAndInvoices = async (start, end) => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch stats (Top 4 cards)
      const statsResponse = await fetch(
        "/api/dashboard-date",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ p_operation: 1, p_from_date: start, p_to_date: end }),
        }
      );

      if (!statsResponse.ok) {
        throw new Error(`Stats API failed with status: ${statsResponse.status}`);
      }

      const statsResult = await statsResponse.json();
      const data = statsResult?.data || {};

      const updatedStats = [
        {
          title: "Total Invoices",
          value: Number(data.total_fbr_invoices ?? 0).toLocaleString(),
          icon: Icons.FileText,
          borderClass: "purple",
          change: "",
          changeText: "",
          color: "#9333ea",
        },
        {
          title: "Sales Tax Collected",
          value: Number(data.sales_tax_collected ?? 0).toLocaleString(),
          icon: Icons.Percent,
          borderClass: "green",
          change: "",
          changeText: "",
          color: "#10b981",
        },
        {
          title: "Exclusive Tax",
          value: Number(data.exclusive_tax ?? 0).toLocaleString(),
          icon: Icons.Coins,
          borderClass: "orange",
          change: "",
          changeText: "",
          color: "#f97316",
        },
        {
          title: "Total Amount",
          value: Number(data.total_amount ?? 0).toLocaleString(),
          icon: Icons.Shield,
          borderClass: "blue",
          change: "",
          changeText: "",
          color: "#3b82f6",
        },
      ];
      setStatsData(updatedStats);

      // Fetch invoices
      const invoiceResponse = await fetch(
        "/api/dashboard",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ p_operation: 1 }),
        }
      );

      if (!invoiceResponse.ok) {
        throw new Error(`Invoices API failed with status: ${invoiceResponse.status}`);
      }

      const invoiceResult = await invoiceResponse.json();
      console.log("Invoice API result:", invoiceResult);

      const invoiceList = Array.isArray(invoiceResult?.data)
        ? invoiceResult.data
        : [];

      const sortedInvoices = invoiceList.sort(
        (a, b) => new Date(b.invoice_date) - new Date(a.invoice_date)
      );

      setInvoices(sortedInvoices);

      // Fetch Extra Stats (Bottom 4 cards, NEW API)
      const extraResponse = await fetch(
        "/api/dashboard",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ p_operation: 1 }),
        }
      );

      if (!extraResponse.ok) {
        throw new Error(`Extra Stats API failed: ${extraResponse.status}`);
      }

      const extraResult = await extraResponse.json();
      const extraData = extraResult?.data || {};

      const newExtraStats = [
        {
          title: "Total Invoices",
          value: Number(extraData.total_fbr_invoices ?? 0).toLocaleString(),
          icon: Icons.FileText,
          borderClass: "purple",
          color: "#9333ea",
        },
        {
          title: "Sales Tax Collected",
          value: Number(extraData.sales_tax_collected ?? 0).toLocaleString(),
          icon: Icons.Percent,
          borderClass: "green",
          color: "#10b981",
        },
        {
          title: "Exclusive Tax",
          value: Number(extraData.exclusive_tax ?? 0).toLocaleString(),
          icon: Icons.Coins,
          borderClass: "orange",
          color: "#f97316",
        },
        {
          title: "Total Amount",
          value: Number(extraData.total_amount ?? 0).toLocaleString(),
          icon: Icons.Shield,
          borderClass: "blue",
          color: "#3b82f6",
        },
      ];
      setExtraStats(newExtraStats);
    } catch (err) {
      console.error("Error fetching dashboard or invoices:", err);
      setError("Failed to fetch data. Please check your network and API servers.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const storedName = localStorage.getItem("loggedInUsername") || "User";
    setUsername(storedName);

    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
      .toISOString()
      .slice(0, 10);
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0)
      .toISOString()
      .slice(0, 10);

    setStartDate(firstDayOfMonth);
    setEndDate(lastDayOfMonth);
    fetchStatsAndInvoices(firstDayOfMonth, lastDayOfMonth);
  }, []);

  const handleFilter = () => {
    fetchStatsAndInvoices(startDate, endDate);
  };

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-content">
        <h2 className="dashboard-heading">Dashboard</h2>
        <p className="dashboard-subheading">
          Overview of your invoicing activities
        </p>

        <div className="date-filters">
          <div className="filter-group">
            <label htmlFor="start-date">Start Date:</label>
            <input
              type="date"
              id="start-date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <label htmlFor="end-date">End Date:</label>
            <input
              type="date"
              id="end-date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <button
            className="filter-button"
            onClick={handleFilter}
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Apply Filter"}
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {isLoading && <div className="loading-message">Loading data...</div>}

        {!isLoading && !error && (
          <>
            <h3 className="why">Invoices successfully sent to FBR</h3>
            <div className="dashboard-container">
              {statsData.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={index}
                    className={`stat-card ${stat.borderClass}`}
                    style={{ color: stat.color }}
                  >
                    <div className="stat-card-inner">
                      <div className="icon-bar">
                        <div
                          className="icon-wrapper"
                          style={{ color: stat.color }}
                        >
                          <Icon />
                        </div>
                        <div className="status-icons">
                          <Icons.Activity />
                          <Icons.Zap />
                        </div>
                      </div>
                      <div className="content">
                        <p className="title">{stat.title}</p>
                        <p className="value">{stat.value}</p>
                      </div>
                      <div className="decor-circle top-right"></div>
                      <div className="decor-circle bottom-left"></div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 👇 New 4 Extra Stats Section */}
            <h3 className="why">All Pending Invoices</h3>
            <div className="dashboard-container">
              {extraStats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={index}
                    className={`stat-card ${stat.borderClass}`}
                    style={{ color: stat.color }}
                  >
                    <div className="stat-card-inner">
                      <div className="icon-bar">
                        <div
                          className="icon-wrapper"
                          style={{ color: stat.color }}
                        >
                          <Icon />
                        </div>
                        <div className="status-icons">
                          <Icons.Activity />
                          <Icons.Zap />
                        </div>
                      </div>
                      <div className="content">
                        <p className="title">{stat.title}</p>
                        <p className="value">{stat.value}</p>
                      </div>
                      <div className="decor-circle top-right"></div>
                      <div className="decor-circle bottom-left"></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
