import React, { useEffect, useState, useRef } from "react"; // Import useRef
import { useNavigate, useLocation } from "react-router-dom";
import * as XLSX from "xlsx"; // 👈 Add this at the top

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../style/report.css";

const Report = () => {
  const [invoices, setInvoices] = useState([]);
  const [filteredInvoices, setFilteredInvoices] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [statusFilter, setStatusFilter] = useState("");
  const [searchInvoiceNo, setSearchInvoiceNo] = useState("");
  const [searchBuyer, setSearchBuyer] = useState("");

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedInvoices, setSelectedInvoices] = useState([]);

  const [invoiceStats, setInvoiceStats] = useState({
    total_invoices: 0,
    total_amount: 0,
    total_tax: 0,
  });

  const navigate = useNavigate();
  const location = useLocation();


  const fetchInvoices = async () => {
    try {
      const response = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 1 }),
      });
      const data = await response.json();
      if (Array.isArray(data.data)) {
        // Filter invoices with excel_data === "N"
        const filtered = data.data.filter((inv) => inv.excel_data === "N");
        setInvoices(filtered);
       filtered = filtered.sort((a, b) => new Date(b.invoice_date) - new Date(a.invoice_date));
       setFilteredInvoices(filtered);
      } else {
        console.error("Unexpected response format:", data);
      }
    } catch (error) {
      console.error("Error fetching invoices:", error);
    }
  };


const exportToExcel = () => {
  if (filteredInvoices.length === 0) {
    toast.warning("⚠️ No invoices available to export.");
    return;
  }

  // Format data for export
  const dataToExport = filteredInvoices.map((invoice) => ({
    "Invoice No": invoice.invoice_no || "N/A",
    "Customer": invoice.customer || "N/A",
    "Date": new Date(invoice.invoice_date).toLocaleDateString("en-GB"), // e.g., 31/07/2025
    "Amount (PKR)": Number(invoice.total_amount || 0).toLocaleString(),
    "Tax (PKR)": Number(invoice.sales_tax || 0).toLocaleString(),
    "Status": invoice.status || "Pending",
  }));

  // Create worksheet and workbook
  const worksheet = XLSX.utils.json_to_sheet(dataToExport);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Invoices");

  // Trigger file download
  XLSX.writeFile(workbook, `All_Invoices_${new Date().toISOString().split("T")[0]}.xlsx`);
};


  const fetchInvoiceStats = async () => {
    try {
      const response = await fetch("/api/invoices-count", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 1 }),
      });
      const result = await response.json();
      if (result.status === "success") {
        setInvoiceStats({
          total_invoices: result.data.total_invoices,
          total_amount: result.data.total_amount,
          total_tax: result.data.total_tax,
        });
      } else {
        console.error("Failed to fetch invoice stats", result.message);
      }
    } catch (error) {
      console.error("Error fetching invoice stats:", error);
    }
  };
  

  useEffect(() => {
    
    fetchInvoices();
    fetchInvoiceStats();
  }, [location.state?.refresh]);

  

  useEffect(() => {
    const toDateStr = (d) => {
      if (!d) return "";
      return new Date(d).toISOString().split("T")[0]; 
    };

    let filtered = invoices.filter((inv) => inv.excel_data === "N");
   if (searchInvoiceNo.trim() !== "") {
    const term = searchInvoiceNo.toLowerCase();
    filtered = filtered.filter(
      (inv) => inv.invoice_no?.toLowerCase().includes(term)
    );
  }

  // Filter by buyer name
  if (searchBuyer.trim() !== "") {
    const term = searchBuyer.toLowerCase();
    filtered = filtered.filter(
      (inv) => inv.customer?.toLowerCase().includes(term)
    );
  }

    if (selectedDate !== "") {
      const selected = toDateStr(selectedDate);
      filtered = filtered.filter((inv) => {
        const invDate = toDateStr(inv.invoice_date);
        return invDate === selected;
      });
    }
    if (startDate !== "") {
      const start = new Date(startDate).setHours(0, 0, 0, 0);
      filtered = filtered.filter((inv) => {
        const invDate = new Date(inv.invoice_date).setHours(0, 0, 0, 0);
        return invDate >= start;
      });
    }

    if (endDate !== "") {
      const end = new Date(endDate).setHours(23, 59, 59, 999); // include full day
      filtered = filtered.filter((inv) => {
        const invDate = new Date(inv.invoice_date).getTime();
        return invDate <= end;
      });
    }

    if (statusFilter !== "") {
      filtered = filtered.filter(
        (inv) =>
          (inv.status || "Created").toLowerCase() === statusFilter.toLowerCase()
      );
    }

    setFilteredInvoices(filtered);
  }, [searchInvoiceNo, searchBuyer, selectedDate, statusFilter, invoices, startDate, endDate]);

const handleEdit = (invoice) => {
  navigate("/CreateInvoice", {

    state: {
    invoiceId: invoice.invoice_id,
    invoiceData: invoice,
    // invoiceItems: invoice.items || [],
  },
  });
};






  // const handleView = (invoiceId) => {
  //   navigate("/ViewInvoice", {
  //     state: { invoiceId },
  //   });
  // };

  // const handleDelete = async (invoiceId) => {
  //   const confirmDelete = window.confirm("⚠️ Are you sure you want to delete this invoice?");
  //   if (!confirmDelete) return;

  //   try {
  //     const response = await fetch("http://202.63.203.116:2061/api/invoices", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ p_operation: 4, p_id: invoiceId }),
  //     });
  //     const result = await response.json();
  //     if (result.status === "success") {
  //       toast.success("✅ Invoice deleted successfully."); // Changed to toast
  //       const updated = invoices.filter((inv) => inv.invoice_id !== invoiceId);
  //       setInvoices(updated);
  //       fetchInvoiceStats();
  //     } else {
  //       toast.error("❌ Failed to delete invoice. " + (result.message || "")); // Changed to toast
  //     }
  //   } catch (error) {
  //     console.error("Error deleting invoice:", error);
  //     toast.error("❌ An error occurred while deleting the invoice."); // Changed to toast
  //   }
  // };


 
  






  const toggleInvoiceSelection = (invoiceId) => {
    setSelectedInvoices((prev) =>
      prev.includes(invoiceId)
        ? prev.filter((id) => id !== invoiceId)
        : [...prev, invoiceId]
    );
  };

  // New function to toggle all invoices in the filtered list
  const toggleSelectAllInvoices = () => {
    if (selectedInvoices.length === filteredInvoices.length && filteredInvoices.length > 0) {
      // If all filtered invoices are selected, unselect all
      setSelectedInvoices([]);
    } else {
      // Otherwise, select all filtered invoices
      setSelectedInvoices(filteredInvoices.map((invoice) => invoice.invoice_id));
    }
  };



const handlePrint = async (invoice) => {
  try {
    // 1. Fetch invoice data from new API
    const response = await fetch("/api/invoices", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        p_operation: 5,
        p_id: invoice.invoice_id, // ✅ Invoice ID dynamically
      }),
    });

    const result = await response.json();
    const invoiceItems = result?.data || []; // ✅ full array of items
    if (invoiceItems.length === 0) {
      alert("No invoice data found.");
      return;
    }

    // supplier & buyer info from first record
    const first = invoiceItems[0];
    const supplierName = first.company_name || "N/A";
    const supplierAddress = first.address || "N/A";
    const supplierNTN = first.ntn || "N/A";
    const supplierSTN = first.stn || "N/A";

    const buyerName = first.customer || "N/A";
    const buyerAddress = first.customer_address || "N/A";
    const buyerNTN = first.customer_ntn || "N/A";
    const buyerSTN = first.customer_stn || "N/A";

    const invoiceDate = new Date(first.invoice_date);
    const formattedDate = `${invoiceDate.getDate()}-${invoiceDate.toLocaleString("default", {
      month: "short",
    })}-${String(invoiceDate.getFullYear()).slice(-2)}`;

    // 2. Calculate totals across all items
    let totalExclusive = 0;
    let totalSalesTax = 0;
    let grandTotal = 0;

    invoiceItems.forEach((item) => {
      const qty = Number(item.qty || 0);
      const unitPrice = Number(item.unit_price || 0);
      const exclusive = Number(item.exclusive_tax || qty * unitPrice);
      const salesTax = Number(item.sales_tax || 0);
      const total = Number(item.total_amount || exclusive + salesTax);

      totalExclusive += exclusive;
      totalSalesTax += salesTax;
      grandTotal += total;
    });

    // 3. Number to words
    const numberToWords = (num) => {
      const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven',
        'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen',
        'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
      const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

      const convert = (n) => {
        if (n < 20) return a[n];
        if (n < 100) return b[Math.floor(n / 10)] + (n % 10 ? ' ' + a[n % 10] : '');
        if (n < 1000) return a[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' and ' + convert(n % 100) : '');
        if (n < 100000) return convert(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + convert(n % 1000) : '');
        if (n < 10000000) return convert(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + convert(n % 100000) : '');
        return convert(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 ? ' ' + convert(n % 10000000) : '');
      };

      return convert(num) + ' Only /-';
    };

    // 4. Build rows for all items
    const rows = invoiceItems.map((item, index) => {
      const qty = Number(item.qty || 0);
      const unitPrice = Number(item.unit_price || 0);
      const exclusive = Number(item.exclusive_tax || qty * unitPrice);
      const salesTax = Number(item.inclusive_tax || 0);
      const taxRate = Number(item.st_rate || 0);
      const total = exclusive + salesTax;

      return `
        <tr>
          <td>${index + 1}</td>
          <td class="text-left">${item.product_name || "N/A"}</td>
          <td>${qty}</td>
          <td>${item.unit}</td>
          <td>${unitPrice.toLocaleString()}</td>
          <td>${exclusive.toLocaleString()}</td>
          <td>${taxRate}%</td>
          <td>${salesTax.toLocaleString()}</td>
          <td>${total.toLocaleString()}</td>
        </tr>
      `;
    }).join("");

    // 5. Print HTML
    const printWindow = window.open("", "_blank", "width=800,height=1000");
    const printContent = `
      <html>
        <head>
          <title>Invoice #${first.invoice_id}</title>
          <style>
            body { font-family: 'Times New Roman', serif; font-size: 12px; margin: 30px; color: #000; }
            .header { display: flex; align-items: center; margin-bottom: 10px; }
            .logo img { width: 90px; }
            .title { flex: 1; text-align: center; }
            .title h2 { margin: 0; }
            .title h4 { margin: 2px 0; text-decoration: underline; }
            .top-bar { display: flex; justify-content: space-between; margin: 10px 0 4px 0; font-size: 13px; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; }
            .details-table td { font-size: 12px; border: 1px solid #000; padding: 4px; }
            .main-table th, .main-table td { border: 1px solid #000; padding: 8px; text-align: center; font-size: 12px; height: 28px; }
            .text-left { text-align: left; }
            .footer { margin-top: 24px; font-size: 15px; font-weight: bold; }
            .footer-note { margin-top: 18px; font-style: italic; font-size: 13px; }
            .vehicle-no { margin: 12px 0; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">
              <img src="${localStorage.getItem("company_logo_base64") || ""}" alt="Company Logo" />
            </div>
            <div class="title">
              <h2>${supplierName}</h2>
              <h4>SALES TAX INVOICE</h4>
            </div>
          </div>

          <div class="top-bar">
            <div>Date: ${formattedDate}</div>
            <div>Invoice #: ${first.invoice_id}</div>
          </div>

          <table class="details-table">
            <tr>
              <td><strong>Supplier Name:</strong> ${supplierName}</td>
              <td><strong>Buyer’s Name:</strong> ${buyerName}</td>
            </tr>
            <tr>
              <td><strong>Address:</strong> ${supplierAddress}</td>
              <td><strong>Address:</strong> ${buyerAddress}</td>
            </tr>
            <tr>
              <td><strong>NTN:</strong> ${supplierNTN}</td>
              <td><strong>NTN:</strong> ${buyerNTN}</td>
            </tr>
            <tr>
              <td><strong>ST.REG:</strong> ${supplierSTN}</td>
              <td><strong>ST.REG:</strong> ${buyerSTN}</td>
            </tr>
          </table>

          <div class="vehicle-no">Vehicle No.: ${first.vehicle_no || "N/A"}</div>

          <table class="main-table">
            <thead>
              <tr>
                <th rowspan="2">Sr#</th>
                <th rowspan="2">Item Name</th>
                <th rowspan="2">Qty</th>
                <th rowspan="2">Unit</th>
                <th rowspan="2">Rate</th>
                <th rowspan="2">Value Exclusive</th>
                <th colspan="2">Sales Tax</th>
                <th rowspan="2">Value Incl. Tax</th>
              </tr>
              <tr>
                <th>%</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
              <tr>
                <td colspan="5" style="text-align:right; border: 1px solid #000;"><strong>Total:</strong></td>
                <td style="border: 1px solid #000;"><strong>${totalExclusive.toLocaleString()}</strong></td>
                <td style="border: 1px solid #000;"></td>
                <td style="border: 1px solid #000;"><strong>${totalSalesTax.toLocaleString()}</strong></td>
                <td style="border: 1px solid #000;"><strong>${grandTotal.toLocaleString()}</strong></td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            Amount in Words: <span style="font-weight:900;">${numberToWords(grandTotal)}</span>
          </div>

          <div class="footer-note">
            This is a system generated invoice and does not require signature or stamp.
          </div>

          <script>
            window.onload = function () {
              window.print();
              setTimeout(() => window.close(), 500);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(printContent);
    printWindow.document.close();

  } catch (error) {
    alert("Error fetching invoice info or printing invoice: " + error.message);
  }
};

  return (
    <div className="invoice-page">
      <div className="invoice-card">
        <div className="invoice-header">
          <div>
            <h2>Reports</h2>
            <p>Manage and track your invoice reports</p>
          </div>
        </div>
        <div className="invoice-stats">
          <div className="stat-box">
            <span className="label">Total Invoices</span>
            <span className="value">{invoiceStats.total_invoices}</span>
          </div>
          <div className="stat-box">
            <span className="label">Total Amount</span>
            <span className="value green">
              {Number(invoiceStats.total_amount).toLocaleString()}
            </span>
          </div>
          <div className="stat-box">
            <span className="label">Total Tax</span>
            <span className="value orange">
              {Number(invoiceStats.total_tax).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="filters">
          <input
            type="text"
            placeholder="🔍 Search invoices..."
            value={searchInvoiceNo}
            onChange={(e) => setSearchInvoiceNo(e.target.value)}
        />
        <input
          type="text"
          placeholder="🔍 Search Buyers..."
          value={searchBuyer}
         onChange={(e) => setSearchBuyer(e.target.value)}
/>

          <div className="date-filter-group">
            <label>

              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </label>

            <label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </label>
          </div>

          <button className="export-btn">⬇ Export</button>
      
        </div>

  <div className="invoice-table-wrapper"> 
    <div className="invoice-table">
      <div className="table-header">
    <span className="heading-bold">Edit</span>
    <span className="heading-bold">Invoice No</span>
    <span className="heading-bold">Date</span>
    <span className="heading-bold">Vehicle No</span>
    <span className="heading-bold">Broker name</span>
    <span className="heading-bold">Buyer name</span>
    <span className="heading-bold">Item</span>
    <span className="heading-bold">Qty</span>
    <span className="heading-bold">Price</span>
    <span className="heading-bold">Val Excl. Tax</span>
    <span className="heading-bold">Tax %</span>
    <span className="heading-bold">Tax Amt</span>
    <span className="heading-bold">Val Incl. Tax</span>
    <span className="heading-bold">Buyer NTN</span>
    <span className="heading-bold">Ton Price</span>
    <span className="heading-bold">Print</span>
  </div>

  {filteredInvoices.length > 0 ? (
    filteredInvoices.map((invoice, index) => (
      <div className="table-row" key={index}>
        <span>
          <button className="icon-btn edit" title="Edit" onClick={() => handleEdit(invoice)}>✏️</button>
        </span>
        <span>{invoice.invoice_no}</span>
        <span>
  {invoice.invoice_date
    ? new Date(invoice.invoice_date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }).replace(/ /g, "-")
    : ""}
</span>
        <span>{invoice.vehicle_no}</span>
        <span>{invoice.broker_name}</span>
        <span>{invoice.customer_name}</span>
        <span>{invoice.product_name}</span>
        <span>{invoice.qty}</span>
        <span>{Number(invoice.unit_price).toLocaleString()}</span>
        <span>{Number(invoice.exclusive_tax).toLocaleString()}</span>
        <span>{invoice.st_rate}%</span>
        <span>{Number(invoice.sales_tax).toLocaleString()}</span>
        <span>{Number(invoice.total_amount).toLocaleString()}</span>
        <span>{invoice.customer_ntn}</span>
        <span>{Number(invoice.ton_price).toLocaleString()}</span>
        <span>
          <button className="icon-btn print" title="Print" onClick={() => handlePrint(invoice)}>🖨️</button>
        </span>
      </div>
     
    ))
  ) : (


            <div className="no-invoices">
              <div className="icon">📄</div>
              <p>No invoices found</p>
              <small>Create your first invoice to get started</small> 
             </div>
          )}
        </div>
      </div>
    </div>
    </div>
   
  );
};

export default Report;