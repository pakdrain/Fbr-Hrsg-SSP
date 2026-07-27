import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import "../style/ApprovedFBR.css";

const ApprovedFBR = () => {
  const [invoices, setInvoices] = useState([]);
  const [filteredInvoices, setFilteredInvoices] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [isSending, setIsSending] = useState(false);
  const [selectedInvoices, setSelectedInvoices] = useState([]);
  const [hasPermission, setHasPermission] = useState(false); // New state for permission

  // ✅ Fix: Initialize invoiceStats state to prevent render errors
  const [invoiceStats, setInvoiceStats] = useState({
    total_invoices: 0,
    total_amount: 0,
    total_tax: 0,
  });

  const navigate = useNavigate();
  const location = useLocation();
  const selectAllCheckboxRef = useRef(null);

  // Read permissions from sessionStorage on component load
  useEffect(() => {
    const storedPermissions = sessionStorage.getItem("userRolePermissions");
    if (storedPermissions) {
      try {
        const permissions = JSON.parse(storedPermissions);
        // Check for the specific permission
        setHasPermission(
          permissions.hasOwnProperty("exc_send_to_fbr_m_button") &&
            permissions.exc_send_to_fbr_m_button
        );
      } catch (e) {
        console.error("Failed to parse permissions from sessionStorage", e);
      }
    }
  }, []);

  const fetchInvoiceStats = async (selectedInvoices = []) => {
    try {
      const response = await fetch("/api/excel-invoices-new-count", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          p_operation: 1, // ✅ yahan array bhejna hai
        }),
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

  const fetchInvoices = async () => {
    try {
      const response = await fetch(
        "/api/invoices-master",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ p_operation: 1 }),
        }
      );

      const data = await response.json();
      if (Array.isArray(data.data)) {
        setInvoices(data.data);
        setFilteredInvoices(data.data);
      } else {
        console.error("Unexpected response format:", data);
      }
    } catch (error) {
      console.error("Error fetching invoices:", error);
    }
  };

  useEffect(() => {
    // Fetch invoices and stats on component load
    fetchInvoices();
    fetchInvoiceStats();
  }, []);

  useEffect(() => {
    fetchInvoices();
  }, [location.state?.refresh]);

  useEffect(() => {
    let filtered = invoices;

    // Filter only invoices that are APPROVED and have excel_data === "Y"
    filtered = filtered.filter(
      (inv) =>
        inv.status?.toUpperCase() === "APPROVED" &&
        inv.excel_data?.toUpperCase() === "Y" &&
        !inv.fbr_invoice_no // Exclude invoices already sent to FBR
    );

    // Apply search filter
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (inv) =>
          inv.customer?.toLowerCase().includes(term) ||
          inv.invoice_id?.toString().includes(term)
      );
    }

    // Apply date filter
    if (startDate && endDate) {
      filtered = filtered.filter((inv) => {
        const invDate = new Date(inv.invoice_date).toISOString().split("T")[0];
        return invDate >= startDate && invDate <= endDate;
      });
    } else if (startDate) {
      filtered = filtered.filter((inv) => {
        const invDate = new Date(inv.invoice_date).toISOString().split("T")[0];
        return invDate >= startDate;
      });
    } else if (endDate) {
      filtered = filtered.filter((inv) => {
        const invDate = new Date(inv.invoice_date).toISOString().split("T")[0];
        return invDate <= endDate;
      });
    }

    setFilteredInvoices(filtered);
  }, [searchTerm, startDate, endDate, invoices]);

  const toggleInvoiceSelection = (invoiceId) => {
    setSelectedInvoices((prev) =>
      prev.includes(invoiceId)
        ? prev.filter((id) => id !== invoiceId)
        : [...prev, invoiceId]
    );
  };

  // Function to toggle all invoices
  const toggleSelectAllInvoices = () => {
    if (selectedInvoices.length === filteredInvoices.length) {
      // If all are selected, unselect all
      setSelectedInvoices([]);
    } else {
      // Otherwise, select all filtered invoices
      setSelectedInvoices(filteredInvoices.map((invoice) => invoice.invoice_id));
    }
  };

  // Effect to manage the indeterminate state of the "Select All" checkbox
  useEffect(() => {
    if (selectAllCheckboxRef.current) {
      selectAllCheckboxRef.current.indeterminate =
        selectedInvoices.length > 0 &&
        selectedInvoices.length < filteredInvoices.length;
    }
  }, [selectedInvoices, filteredInvoices]);






    // Function to update FBR response in database
  const updateFBRResponse = async (invoiceId, invoiceNo, fbrInvoiceNo, response) => {
    try {
      const updatePayload = {
        p_invoice_id: invoiceId,
        p_invoice_no: invoiceNo,
        p_fbr_invoice_no: fbrInvoiceNo || "",
        p_response: response || "",
        p_operation: 2
      };

      await fetch("/api/response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatePayload),
      });

      console.log(`FBR response updated for invoice ${invoiceId}`);
    } catch (error) {
      console.error(`Error updating FBR response for invoice ${invoiceId}:`, error);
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
              <td><strong>Supplier Name:</strong>HRSG SSP (PRIVATE) LIMITED</td>
              <td><strong>Buyer’s Name:</strong> ${buyerName}</td>
            </tr>
            <tr>
              <td><strong>Address:</strong></td>
              <td><strong>Address:</strong> ${buyerAddress}</td>
            </tr>
            <tr>
              <td><strong>NTN:</strong> 8908841-2</td>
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


const handleSendToFBR = async () => {
  if (selectedInvoices.length === 0) {
    toast.warning("⚠️ Please select at least one invoice to send.");
    return;
  }

  setIsSending(true);

  try {
    // 1. Fetch master data
    const masterRes = await fetch(
      "/api/invoices-master", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 1 }),
      }
    );
    const masterDataRes = await masterRes.json();
    const masterData = Array.isArray(masterDataRes.data) ? masterDataRes.data : [];
    if (masterData.length === 0) throw new Error("No invoice master data found.");

    // 2. Fetch details data
    const detailsRes = await fetch(
      "/api/invoices-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 1 }),
      }
    );
    const detailsDataRes = await detailsRes.json();
    const detailsData = Array.isArray(detailsDataRes.data) ? detailsDataRes.data : [];
    if (detailsData.length === 0) throw new Error("No invoice details data found.");

    // 3. Group details by invoice_id
    const detailsByInvoiceId = detailsData.reduce((acc, item) => {
      if (!acc[item.invoice_id]) acc[item.invoice_id] = [];
      acc[item.invoice_id].push(item);
      return acc;
    }, {});

    // 4. Prepare FBR requests
    const requests = selectedInvoices.map(async (invoiceId) => {
      const invoice = masterData.find((inv) => inv.invoice_id === invoiceId);
      if (!invoice) return null;



      if (invoice.fbr_invoice_no && invoice.fbr_invoice_no.trim() !== "") {
        // Update response for duplicate invoice
        await updateFBRResponse(
          invoiceId,
          invoice.invoice_no,
          invoice.fbr_invoice_no,
          "Duplicate invoice: Already sent to FBR."
        );
        return {
          invoiceId,
          success: false,
          response: { error: "Duplicate invoice: Already sent to FBR." },
        };
      }



                    await fetch("/api/fbr-invoice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            p_id: invoiceId,  // Fixed: Changed from selectedInvoiceId to invoiceId
            response: "PENDING"
          }),
        });


      let buyerNTN = invoice.buyerNTNCNIC || invoice.customer_ntn || "";
      let buyerRegistrationType = "Unregistered";

      if (buyerNTN && buyerNTN.trim() !== "") {
        buyerRegistrationType = "Registered";
      }

      const itemsPayload = (detailsByInvoiceId[invoiceId] || []).map((it) => {
  const rateValue = parseFloat(it.st_rate);
  const exclusiveTax = parseFloat(it.exclusive_tax) || 0;
  const inclusiveTax = parseFloat(it.inclusive_tax) || 0;

        return {
          hsCode: it.hs_code,
          productDescription: it.product_name,
          rate: `${it.fbr_rate}`,
          uoM: "",
          quantity: "0",
    totalValues: (exclusiveTax + inclusiveTax).toFixed(2),
    valueSalesExcludingST: exclusiveTax,
    fixedNotifiedValueOrRetailPrice: 0,
    salesTaxApplicable: inclusiveTax,
          salesTaxWithheldAtSource: 0,
          extraTax: "",
          furtherTax: 0,
          sroScheduleNo: it.fbr_invoice_ref_no,
          fedPayable: 0,
          discount: 0,
          saleType: it.fbr_sale_type,
          sroItemSerialNo: it.fbr_item_sro_no,
        };
      });

      const payload = {
        invoiceType: "Sale Invoice",
        invoiceDate: new Date(invoice.invoice_date).toLocaleDateString("en-CA"),
        sellerNTNCNIC: "8908841",
        sellerBusinessName: invoice.company_name,
        sellerAddress: invoice.company_address,
        sellerProvince: invoice.company_address,
buyerNTNCNIC: buyerNTN
  ? buyerNTN.replace(/-/g, "").length === 13
    ? buyerNTN.replace(/-/g, "")          // CNIC → 13 digits
    : buyerNTN.replace(/-/g, "").substring(0, 7)  // NTN → first 7 digits
  : "",

    buyerBusinessName: invoice.customer || "Unknown",
        buyerProvince: invoice.customer_address,
        buyerAddress: invoice.customer_address,
          buyerRegistrationType: invoice.document_type,
        invoiceRefNo: invoice.invoice_no,
        scenarioId: "SN019",
        items: itemsPayload,
      };

try {
  const res = await fetch(
    "https://gw.fbr.gov.pk/di_data/v1/di/postinvoicedata", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer 50114ff2-866a-3ece-aa78-882798843b81`,
      }, 
      body: JSON.stringify(payload),
    }
  );

  const result = await res.json();

  // 👇 Pura FBR ka response alert / toast mei show karne ke liye
  // toast.info(
  //   `📩 FBR Response for Invoice #${invoiceId}:\n\n${JSON.stringify(result, null, 2)}`,
  //   {
  //     autoClose: false,
  //     style: { whiteSpace: "pre-wrap", maxWidth: "700px" },
  //   }
  // );


if (
  result?.validationResponse?.error || 
  (result?.validationResponse?.invoiceStatuses?.[0]?.error)
) {
  const errorMessage =
    result?.validationResponse?.invoiceStatuses?.[0]?.error ||
    result?.validationResponse?.error;

  toast.info(
    "📩 FBR Response:\n\n" + errorMessage,
    {
      autoClose: false,
      style: { whiteSpace: "pre-wrap", maxWidth: "700px" },
    }
  );
}


  const fbrInvoiceNo =
    result?.fbrInvoiceNumber ||
    result?.InvoiceNumber ||
    result?.invoiceNumber ||
    result?.response?.InvoiceNumber ||
    result?.response?.fbrInvoiceNumber ||
    result?.response?.invoiceNumber;

        if (res.ok && fbrInvoiceNo) {
          
          // Success: Update with FBR invoice number
          await updateFBRResponse(invoiceId, invoice.invoice_no, fbrInvoiceNo, "Successfully sent to FBR");
          
          // Also update in fbr-invoice API
          await fetch("/api/fbr-invoice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              p_id: invoiceId,
              response: fbrInvoiceNo,
            }),
          });
        } else {
          // Error: Update with error message
          const errorResponse = errorMessage || JSON.stringify(result);
          await updateFBRResponse(invoiceId, invoice.invoice_no, "", errorResponse);
          
          // Show error toast
          if (errorMessage) {
            toast.info(
              "📩 FBR Response:\n\n" + errorMessage,
              {
                autoClose: false,
                style: { whiteSpace: "pre-wrap", maxWidth: "700px" },
              }
            );
          }
        }

        // Show the complete FBR response in an info toast
        toast.info(
          `📩 FBR Response for Invoice #${invoiceId}:\n\n` +
            JSON.stringify(result, null, 2),
          {
            autoClose: false,
            style: { whiteSpace: "pre-wrap", maxWidth: "700px" },
          }
        );

        return { 
          invoiceId, 
          success: res.ok && fbrInvoiceNo, 
          response: result,
          fbrInvoiceNo,
          errorMessage 
        };
      } catch (error) {
        // Network or other errors
        const errorMsg = error.message || "Network error";
        await updateFBRResponse(invoiceId, invoice.invoice_no, "", errorMsg);
        
        toast.info(
          `📩 FBR Response for Invoice #${invoiceId}:\n\n` +
            `Error: ${errorMsg}`,
          {
            autoClose: false,
            style: { whiteSpace: "pre-wrap", maxWidth: "700px" },
          }
        );
        return {
          invoiceId,
          success: false,
          response: { error: errorMsg },
          errorMessage: errorMsg
        };
      }
    });

    const results = await Promise.all(requests);
    const successCount = results.filter((r) => r?.success).length;
    const failedCount = results.filter((r) => !r?.success).length;

    if (successCount > 0) {
      toast.success(`✅ ${successCount} invoice(s) sent to FBR.`);
    }
    if (failedCount > 0) {
      const failedMessages = results
        .filter((r) => !r?.success)
        .map((r) => {
          const id = r.invoiceId;
          const error = r.response?.error || JSON.stringify(r.response);
          return `Invoice #${id} failed: ${error}`;
        })
        .join("\n\n");

      toast.error(
        `❌ ${failedCount} invoice(s) failed to send:\n\n${failedMessages}`,
        {
          autoClose: false,
          style: { whiteSpace: "pre-wrap", maxWidth: "700px" },
        }
      );
    }
  } catch (error) {
    console.error("Error in batch sending:", error);
    toast.error("❌ Error during sending invoices:\n\n" + error.message);
  } finally {
    setIsSending(false);
    setSelectedInvoices([]);
    fetchInvoices();
  }
};


  const handleExport = () => {
    const dataToExport = filteredInvoices.map((invoice) => ({
      "Invoice No": invoice.invoice_no,
      Customer: invoice.customer,
      Date: new Date(invoice.invoice_date).toLocaleDateString(),
      "Total Amount": invoice.total_amount,
      "Sales Tax": invoice.sales_tax,
      Status: invoice.status,
      "FBR No": invoice.fbr_invoice_no || "N/A",
    }));

    if (dataToExport.length === 0) {
      toast.warning("⚠️ No data to export.");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Approved Invoices");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array"
    });

    const data = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
    });
    saveAs(data, "approved_invoices.xlsx");
    toast.success("✅ Invoices exported successfully!");
  };

  return (
    <div className="invoice-page">
      <div className="invoice-card">
        <div className="invoice-header">
          <h2>Excel Approved Invoices</h2>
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
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            placeholder="Start Date"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            placeholder="End Date"
          />
          <button className="export-btn" onClick={handleExport}>
            📊 Export to Excel
          </button>
          {/* Conditional rendering for the "Send to FBR" button */}
            <button
              className="export-btn"
              onClick={handleSendToFBR}
              disabled={isSending}
            >
              {isSending ? "Sending..." : "🚀 Send to FBR"}
            </button>
        </div>

        <div className="invoice-table">
          <div className="table-header">
            <span>Invoice No</span>
            <span>Customer</span>
            <span>Date</span>
            <span>Exclusive Tax</span>
            <span>Sales Tax</span>
            <span>Status</span>
            <span
              className="actions"
              style={{ display: "flex", gap: "6px", alignItems: "center" }}
            >
              <input
                type="checkbox"
                onChange={toggleSelectAllInvoices}
                checked={
                  selectedInvoices.length === filteredInvoices.length &&
                  filteredInvoices.length > 0
                }
                ref={selectAllCheckboxRef}
              />
              Actions
            </span>
          </div>

          {filteredInvoices.length > 0 ? (
            filteredInvoices.map((invoice) => (
              <div className="table-row" key={invoice.invoice_id}>
                <span>{invoice.invoice_no}</span>
                <span>{invoice.customer || "N/A"}</span>
                <span>
                  {invoice.invoice_date
                    ? (() => {
                        const d = new Date(invoice.invoice_date);
                        const day = String(d.getDate()).padStart(2, "0");
                        const month = d.toLocaleString("en-GB", { month: "short" });
                        const year = d.getFullYear();
                        return `${day}-${month}-${year}`;
                      })()
                    : "N/A"}
                </span>
                <span>{Number(invoice.sub_total || 0).toLocaleString()}</span>
                <span>{Number(invoice.sales_tax || 0).toLocaleString()}</span>
                <span>{invoice.status || "Pending"}</span>
                <span className="actions" style={{ display: "flex", gap: "6px" }}>
                  <input
                    type="checkbox"
                    checked={selectedInvoices.includes(invoice.invoice_id)}
                    onChange={() => toggleInvoiceSelection(invoice.invoice_id)}
                  />
                  <button onClick={() => handlePrint(invoice)} className="print-btn">
                    🖨️
                  </button>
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
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
      />
    </div>
  );
};

export default ApprovedFBR;