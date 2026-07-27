import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import "../style/SendFBRInvoices.css";
import ExcelJS from "exceljs";

const SendFBRInvoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [fbrStatusFilter, setFbrStatusFilter] = useState("ALL"); // "ALL" or "PENDING"
  const [isExporting, setIsExporting] = useState(false);
  const [selectedPendingInvoices, setSelectedPendingInvoices] = useState([]);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // New state for FBR update popup
  const [showUpdatePopup, setShowUpdatePopup] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [newFbrInvoiceNo, setNewFbrInvoiceNo] = useState("");
  const [isUpdatingFbr, setIsUpdatingFbr] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchInvoicesFromAPI();
  }, []);

  const fetchInvoicesFromAPI = async () => {
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 1 }),
      });
      const data = await res.json();
      const invoicesArray = data?.data || data || [];

      const filtered = invoicesArray.filter((inv) => {
        const excelOK = inv.excel_data?.toUpperCase() === "Y";
        const statusOK = inv.status?.toLowerCase() === "approved";
        const fbrOK = inv.fbr_invoice_no && inv.fbr_invoice_no.trim() !== "";
        return excelOK && statusOK && fbrOK;
      });

      setInvoices(filtered);
      setSelectedPendingInvoices([]); // Reset selections when data refreshes
    } catch (error) {
      console.error("Failed to fetch invoices:", error);
    }
  };

const isDateInRange = (dateStr) => {
  if (!startDate && !endDate) return true;

  if (!dateStr) return false;

  // Invoice date (only date part)
  const invoiceDate = new Date(dateStr);
  invoiceDate.setHours(0, 0, 0, 0);

  let start = null;
  let end = null;

  if (startDate) {
    start = new Date(startDate);
    start.setHours(0, 0, 0, 0); // start of day
  }

  if (endDate) {
    end = new Date(endDate);
    end.setHours(23, 59, 59, 999); // end of day
  }

  if (start && end) {
    return invoiceDate >= start && invoiceDate <= end;
  }

  if (start) {
    return invoiceDate >= start;
  }

  if (end) {
    return invoiceDate <= end;
  }

  return true;
};


// Get filtered invoices based on search term, date range, and FBR status filter
const getFilteredInvoices = () => {
  return invoices
    .filter((inv) => {
      // Search in both customer name and invoice number
      const customerMatch = inv.customer
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());
      const invoiceNoMatch = inv.invoice_no
        ?.toString()
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      return customerMatch || invoiceNoMatch;
    })
    .filter((inv) => isDateInRange(inv.invoice_date))
    .filter((inv) => {
      if (fbrStatusFilter === "ALL") return true;
      if (fbrStatusFilter === "PENDING") return isInvoicePending(inv);
      return true;
    });
};

  const handleEdit = (invoiceId) => {
    navigate(`/edit-invoice/${invoiceId}`);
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
      const formattedDate = `${invoiceDate.getDate()}-${invoiceDate.toLocaleString(
        "default",
        { month: "short" }
      )}-${String(invoiceDate.getFullYear()).slice(-2)}`;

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
        const a = [
          "",
          "One",
          "Two",
          "Three",
          "Four",
          "Five",
          "Six",
          "Seven",
          "Eight",
          "Nine",
          "Ten",
          "Eleven",
          "Twelve",
          "Thirteen",
          "Fourteen",
          "Fifteen",
          "Sixteen",
          "Seventeen",
          "Eighteen",
          "Nineteen",
        ];
        const b = [
          "",
          "",
          "Twenty",
          "Thirty",
          "Forty",
          "Fifty",
          "Sixty",
          "Seventy",
          "Eighty",
          "Ninety",
        ];

        const convert = (n) => {
          if (n < 20) return a[n];
          if (n < 100)
            return b[Math.floor(n / 10)] + (n % 10 ? " " + a[n % 10] : "");
          if (n < 1000)
            return (
              a[Math.floor(n / 100)] +
              " Hundred" +
              (n % 100 ? " and " + convert(n % 100) : "")
            );
          if (n < 100000)
            return (
              convert(Math.floor(n / 1000)) +
              " Thousand" +
              (n % 1000 ? " " + convert(n % 1000) : "")
            );
          if (n < 10000000)
            return (
              convert(Math.floor(n / 100000)) +
              " Lakh" +
              (n % 100000 ? " " + convert(n % 100000) : "")
            );
          return (
            convert(Math.floor(n / 10000000)) +
            " Crore" +
            (n % 10000000 ? " " + convert(n % 10000000) : "")
          );
        };

        return convert(num) + " Only /-";
      };

      // 4. Build rows for all items
      const rows = invoiceItems
        .map((item, index) => {
          const qty = Number(item.qty || 0);
          const unitPrice = Number(item.unit_price || 0);
          const exclusive = Number(item.exclusive_tax || qty * unitPrice);
          const salesTax = Number(item.sales_tax || 0);
          const taxRate = Number(item.fbr_rate || 0);
          const total = exclusive + salesTax;

          return `
            <tr>
              <td>${index + 1}</td>
              <td class="text-left">Services</td>
              <td>${exclusive.toLocaleString()}</td>
              <td>${exclusive.toLocaleString()}</td>
              <td>15%</td>
              <td>${salesTax.toLocaleString()}</td>
              <td>${total.toLocaleString()}</td>
            </tr>
          `;
        })
        .join("");

      // 5. Print HTML
      const printWindow = window.open("", "_blank", "width=800,height=1000");
      const printContent = `
        <html>
          <head>
            <title>Invoice #${invoice.invoice_no}</title>
            <style>
            .fbr-no {
  margin-top: 10%;
  font-weight: bold;
}

              body { font-family: 'Times New Roman', serif; font-size: 12px; margin: 30px; color: #000; }
              .header { display: flex; align-items: center; margin-bottom: 10px; justify-content: space-between; }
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
            </style>
          </head>
          <body>
            <div class="header">
              <div class="logo"><img src="/public/fbr_logo.jpg" alt="Logo" /></div>
              <div class="title">
                <h2>${supplierName}</h2>
                <h4>SALES TAX INVOICE</h4>
              </div>
            </div>

            <div class="top-bar">
              <div>Date: ${formattedDate}</div>
              <div>Invoice #: ${invoice.invoice_no}</div>
            </div>

            <table class="details-table">
              <tr>
                <td><strong>Supplier Name:</strong> ${supplierName}</td>
                <td><strong>Buyer's Name:</strong> ${buyerName}</td>
              </tr>
              <tr>
                <td><strong>Address:</strong>HRSG House, 46-D Street No. 46, off Shahra-e-Faisal, Block 6 P.E.C.H.S., Karachi, 75400</td>
                <td><strong>Address:</strong> ${buyerAddress}</td>
              </tr>
              <tr>
                <td><strong>NTN:</strong> 2829881-7</td>
                <td><strong>NTN:</strong> ${buyerNTN}</td>
              </tr>
            </table>

            <table class="main-table">
              <thead>
                <tr>
                  <th rowspan="2">Sr#</th>
                  <th rowspan="2"> Description</th>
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
                  <td colspan="3" style="text-align:right; border: 1px solid #000;"><strong>Total:</strong></td>
                  <td style="border: 1px solid #000;"><strong>${totalExclusive.toLocaleString()}</strong></td>
                  <td style="border: 1px solid #000;"></td>
                  <td style="border: 1px solid #000;"><strong>${totalSalesTax.toLocaleString()}</strong></td>
                  <td style="border: 1px solid #000;"><strong>${grandTotal.toLocaleString()}</strong></td>
                </tr>
              </tbody>
            </table>

            <div class="footer">
              Amount in Words: <span style="font-weight:900;">${numberToWords(
                grandTotal
              )}</span>
            </div>

            <div class="footer-note">
              This is a system generated invoice and does not require signature or stamp.
            </div>

            <div class="fbr-no">FBR Invoice #: ${first.fbr_invoice_no || "N/A"}</div>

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

  const handleExportToExcel = async () => {
    setIsExporting(true);
    try {
      // Get filtered invoices based on current search and date filters
      const filteredInvoices = getFilteredInvoices();
      
      if (filteredInvoices.length === 0) {
        alert("No invoices found with the current filters to export.");
        setIsExporting(false);
        return;
      }

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Invoices");

      // Add and merge the main group headers
      worksheet.addRow([
        "Particulars of Buyers",
        "",
        "",
        "Particulars of Suppliers",
        "",
        "",
        "",
        "Documents",
        "",
        "",
        "",
        "",
        "",
        "Calculation",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "Exemption, Zero & Reduce Rated Reference",
        "",
        "",
        "",
      ]);

      worksheet.mergeCells("A1:C1");
      worksheet.mergeCells("D1:G1");
      worksheet.mergeCells("H1:L1");
      worksheet.mergeCells("M1:V1");
      worksheet.mergeCells("W1:Y1");

      const groupHeaderRow = worksheet.getRow(1);
      groupHeaderRow.height = 15;

      groupHeaderRow.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF6600" },
        };
        cell.font = {
          bold: true,
          color: { argb: "ffffffff" },
        };
        cell.alignment = { vertical: "middle", horizontal: "center" };
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      });

      // Add the detailed headers
      const headers = [
        "Registration No (Buyers)",
        "Name (Buyers)",
        "Type (Buyers)",
        "Seller Name",
        "Seller NTN",
        "Sale Organization (Province of Supplier)",
        "Destination of Supply (Optional)",
        "InvoiceType",
        "InvoiceNumber",
        "Date",
        "HS Code Description",
        "Sale Type (Req)",
        "Rate (Req)",
        "Quantity",
        "UOM",
        "Value of Sales (Excl. Tax)",
        "Sales Tax / FED in ST Mode",
        "Fixed/Notified/Retail Value",
        "Extra Tax",
        "Further Tax",
        "Total Sales Value (PFAD only)",
        "ST Withheld at Source",
        "SRO No / Schedule No",
        "Item S No",
        "Scenario Id",
        "Reason",
        "Product Name",
        "Validation Details",
        "FBR Invoice No",
      ];

      worksheet.addRow(headers);
      headers.forEach((_, index) => {
        const cell = worksheet.getRow(2).getCell(index + 1);
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF0070C0" },
        };
        cell.font = {
          bold: true,
          color: { argb: "FFFFFFFF" },
        };
        cell.alignment = { vertical: "middle", horizontal: "center" };
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      });

      // Add data to the worksheet - ONLY FILTERED INVOICES
      let currentRow = 3;
      for (const invoice of filteredInvoices) {
        const response = await fetch("/api/invoices", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            p_operation: 5,
            p_id: invoice.invoice_id,
          }),
        });
        const result = await response.json();
        const invoiceItems = result?.data || [];

        if (invoiceItems.length > 0) {
          invoiceItems.forEach((item, index) => {
            const rowData = [
              invoice.customer_ntn || "",
              invoice.customer_name || "",
              invoice.document_type || "",
             invoice.company_name,
              invoice.company_ntn,
              invoice.company_address,
              invoice.customer_address,
              "Sale Invoice",
              invoice.invoice_no,
              invoice.invoice_date ? new Date(invoice.invoice_date).toLocaleDateString("en-CA") : "N/A",
              item.hs_code,
              "Services",
              item.fbr_rate,
              Number(item.qty || 0),
              invoice.unit_of_measure,
              Number(item.exclusive_tax || 0),
              Number(item.inclusive_tax || 0),
              "",
              "",
              "",
              Number(item.total_amount || 0),
              "",
             item.fbr_invoice_ref_no,
              item.fbr_item_sro_no,
              "SN019",
              "",
              item.product_name,
              "",
              invoice.fbr_invoice_no || ""
            ];
            worksheet.addRow(rowData);
            const newRow = worksheet.getRow(currentRow);
            newRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
              cell.border = {
                top: { style: "thin" },
                left: { style: "thin" },
                bottom: { style: "thin" },
                right: { style: "thin" },
              };
            });
            currentRow++;
          });
        }
      }

      // Set column widths
      worksheet.columns = headers.map(() => ({ width: 25 }));

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      
      // Create filename with filter info if applicable
      let fileName = "invoices_with_details";
      if (searchTerm || startDate || endDate) {
        fileName += "_filtered";
        if (searchTerm) fileName += `_search_${searchTerm}`;
        if (startDate) fileName += `_from_${startDate}`;
        if (endDate) fileName += `_to_${endDate}`;
      }
      fileName += ".xlsx";
      
      saveAs(blob, fileName);
    } catch (error) {
      console.error("Failed to export to Excel:", error);
      alert("Error exporting data to Excel.");
    } finally {
      setIsExporting(false);
    }
  };

  // Handle checkbox selection for pending invoices
  const handlePendingCheckboxChange = (invoiceId, isChecked) => {
    if (isChecked) {
      setSelectedPendingInvoices(prev => [...prev, invoiceId]);
    } else {
      setSelectedPendingInvoices(prev => prev.filter(id => id !== invoiceId));
    }
  };

  // Handle update pending invoices to null
  const handleUpdatePendingToNull = async () => {
    if (selectedPendingInvoices.length === 0) {
      alert("Please select at least one pending invoice to update.");
      return;
    }

    setIsUpdating(true);
    try {
      // Call API for each selected invoice
      const updatePromises = selectedPendingInvoices.map(async (invoiceId) => {
        const response = await fetch("/api/pending-invoice", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            p_id: invoiceId
          }),
        });
        return response.json();
      });

      // Wait for all API calls to complete
      const results = await Promise.all(updatePromises);
      
      // Check if all updates were successful
      const allSuccessful = results.every(result => result.success !== false);
      
      if (allSuccessful) {
        alert(`Successfully updated ${selectedPendingInvoices.length} invoice(s) to null.`);
        // Refresh the invoices list
        await fetchInvoicesFromAPI();
        setSelectedPendingInvoices([]);
      } else {
        alert("Some updates failed. Please try again.");
      }
    } catch (error) {
      console.error("Failed to update pending invoices:", error);
      alert("Error updating pending invoices.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Check if invoice has PENDING status
  const isInvoicePending = (invoice) => {
    return invoice.fbr_invoice_no?.toUpperCase() === "PENDING";
  };

  // Handle click on PENDING label to show update popup
  const handlePendingClick = (invoice) => {
    if (isInvoicePending(invoice)) {
      setSelectedInvoice(invoice);
      setNewFbrInvoiceNo("");
      setShowUpdatePopup(true);
    }
  };

  // Handle update FBR invoice number
  const handleUpdateFbrInvoice = async () => {
    if (!newFbrInvoiceNo.trim()) {
      alert("Please enter a valid FBR invoice number.");
      return;
    }

    setIsUpdatingFbr(true);
    try {
      const response = await fetch("/api/pending-fbr-invoice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          p_id: selectedInvoice.invoice_id,
          p_fbr_invoice_no: newFbrInvoiceNo.trim()
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        alert("FBR invoice number updated successfully!");
        // Refresh the invoices list
        await fetchInvoicesFromAPI();
        setShowUpdatePopup(false);
        setSelectedInvoice(null);
        setNewFbrInvoiceNo("");
      } else {
        alert(result.message || "Failed to update FBR invoice number.");
      }
    } catch (error) {
      console.error("Failed to update FBR invoice:", error);
      alert("Error updating FBR invoice number.");
    } finally {
      setIsUpdatingFbr(false);
    }
  };

  // Close popup
  const handleClosePopup = () => {
    setShowUpdatePopup(false);
    setSelectedInvoice(null);
    setNewFbrInvoiceNo("");
  };

  return (
    <div className="invoice-page">
      <div className="invoice-card">
        <div className="invoice-header">
          <h2>Eligible Invoices</h2>
        </div>

        {/* Update Pending Button - Only shown when invoices are selected */}
        {selectedPendingInvoices.length > 0 && (
          <div className="pending-update-section">
            <button 
              onClick={handleUpdatePendingToNull} 
              className="update-pending-btn"
              disabled={isUpdating}
            >
              {isUpdating ? "Updating..." : `Update Selected (${selectedPendingInvoices.length}) to Null`}
            </button>
          </div>
        )}

        <div className="filters">
<input
  type="text"
  placeholder="🔍 Search invoices or customers..."
  value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
/>

          <label>
            <input
              type="date"
              placeholder="Start date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>

          <label>
            <input
              type="date"
              placeholder="End date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </label>



          <select 
  value={fbrStatusFilter} 
  onChange={(e) => setFbrStatusFilter(e.target.value)}
  className="fbr-filter"
>
  <option value="ALL">All</option>
  <option value="PENDING">PENDING</option>
</select>
          <button onClick={handleExportToExcel} className="export-btn" disabled={isExporting}>
            {isExporting ? "Exporting..." : "Export to Excel"}
          </button>
        </div>

        <div className="invoice-table">
          {invoices.length === 0 ? (
            <div className="no-invoices">
              <div className="icon">📄</div>
              <p>No eligible invoices found</p>
              <small>Only invoices with excel_data = "Y" are shown</small>
            </div>
          ) : (
            <table className="mainchiz">
              <thead>
                <tr>
                  <th>Select</th>
                  <th>Invoice NO</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>FBR invoice no</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {getFilteredInvoices().map((invoice) => {
                  const isPending = isInvoicePending(invoice);
                  const isSelected = selectedPendingInvoices.includes(invoice.invoice_id);
                  
                  return (
                    <tr key={invoice.invoice_id}>
                      <td>
                        {isPending && (
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => handlePendingCheckboxChange(invoice.invoice_id, e.target.checked)}
                          />
                        )}
                      </td>
                      <td>{invoice.invoice_no}</td>
                      <td>{invoice.customer}</td>
                      <td>
                        {invoice.invoice_date
                          ? (() => {
                              const d = new Date(invoice.invoice_date);
                              const day = String(d.getDate()).padStart(2, "0");
                              const month = d.toLocaleString("en-GB", { month: "short" });
                              const year = d.getFullYear();
                              return `${day}-${month}-${year}`;
                            })()
                          : ""}
                      </td>
                      <td>
                        {isPending ? (
                          <span 
                            className="pending-label clickable" 
                            onClick={() => handlePendingClick(invoice)}
                            style={{ cursor: "pointer", color: "#ff9800", fontWeight: "bold", textDecoration: "underline" }}
                          >
                            PENDING
                          </span>
                        ) : (
                          invoice.fbr_invoice_no
                        )}
                      </td>
                      <td>
                        <button
                          className="print-btn"
                          onClick={() => handlePrint(invoice)}
                          style={{ marginLeft: "8px" }}
                        >
                          🖨️ Print
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* FBR Update Popup */}
      {showUpdatePopup && selectedInvoice && (
        <div className="popup-overlay">
          <div className="popup-content">
            <div className="popup-header">
              <h3>Update FBR Invoice Number</h3>
              <button className="close-btn" onClick={handleClosePopup}>×</button>
            </div>
            <div className="popup-body">
              <div className="invoice-info">
                <p><strong>Invoice #:</strong> {selectedInvoice.invoice_no}</p>
                <p><strong>Customer:</strong> {selectedInvoice.customer}</p>
                <p><strong>Current Status:</strong> PENDING</p>
              </div>
              
              <div className="form-group">
                <label htmlFor="fbrInvoiceNo">New FBR Invoice Number:</label>
                <input
                  type="text"
                  id="fbrInvoiceNo"
                  value={newFbrInvoiceNo}
                  onChange={(e) => setNewFbrInvoiceNo(e.target.value)}
                  placeholder="Enter FBR invoice number"
                  className="form-input"
                />
              </div>
              
              <div className="popup-actions">
                <button 
                  className="cancel-btn" 
                  onClick={handleClosePopup}
                  disabled={isUpdatingFbr}
                >
                  Cancel
                </button>
                <button 
                  className="update-btn" 
                  onClick={handleUpdateFbrInvoice}
                  disabled={isUpdatingFbr}
                >
                  {isUpdatingFbr ? "Updating..." : "Update"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SendFBRInvoices;