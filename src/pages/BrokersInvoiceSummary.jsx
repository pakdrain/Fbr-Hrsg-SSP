// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import "../style/BrokersInvoiceSummary.css";

// const BrokersInvoiceSummary = () => {
//   const [groupedInvoices, setGroupedInvoices] = useState({});

//   useEffect(() => {
//     axios
//       .post("http://202.63.203.116:2061/api/broker-detail", { p_operation: 1 })
//       .then((response) => {
//         const data = response.data?.data || [];

//         if (!Array.isArray(data)) {
//           console.error("Unexpected API response format", data);
//           return;
//         }

//         const grouped = {};

//         data.forEach((invoice) => {
//          if (!invoice.broker_name) return;

//        const broker = invoice.broker_name;
//       if (!grouped[broker]) {
//       grouped[broker] = [];
//   }
//       grouped[broker].push(invoice);
// });

//         setGroupedInvoices(grouped);
//       })
//       .catch((err) => {
//         console.error("API Error:", err);
//       });
//   }, []);

//   const formatNumber = (num) =>
//     num ? Number(num).toLocaleString("en-IN") : "0";

//  const formatDate = (dateStr) => {
//   if (!dateStr) return "";

//   const [year, month, day] = dateStr.split("T")[0].split("-");
//   const date = new Date(`${year}-${month}-${day}`);
//   const monthName = new Intl.DateTimeFormat("en", { month: "short" }).format(date);

//   return `${day}-${monthName}-${year}`;
// };
//   return (
//     <div className="invoice-summary-container">
//       <div className="summary-header">BROKERS' INVOICE SUMMARY</div>

//       {Object.entries(groupedInvoices).map(([brokerName, invoices], idx) => {
//         let totalQty = 0;
//         let totalValExclusive = 0;
//         let totalTax = 0;
//         let totalValInclusive = 0;

//         invoices.forEach((inv) => {
//           totalQty += Number(inv.qty || 0);
//           totalValExclusive += Number(inv.exclusive_tax || 0);
//           totalTax += Number(inv.sales_tax || 0);
//           totalValInclusive += Number(inv.inclusive_tax || 0);
//         });

//         return (
//           <div key={idx} className="broker-section">
//             <div className="broker-name">Broker Name: {brokerName}</div>
//             <table className="invoice-table">
//               <thead>
//                 <tr>
//                   <th>Invoice Date</th>
//                   <th>Inv#</th>
//                   <th>Buyer Name</th>
//                   <th>Item Desc</th>
//                   <th>Qty</th>
//                   <th>Ton Price</th>
//                   <th>Unit Price</th>
//                   <th>Val Exclusive Tax</th>
//                   <th>Tax Amount</th>
//                   <th>Val Inclusive</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {invoices.map((inv, i) => (
//                   <tr key={i}>
//                     <td>{formatDate(inv.invoice_date)}</td>
//                     <td>{inv.invoice_no}</td>
//                     <td>{inv.customer_name}</td>
//                     <td>{inv.item_desc || "-"}</td>
//                     <td>{formatNumber(inv.qty)}</td>
//                     <td>{formatNumber(inv.ton_price)}</td>
//                     <td>{formatNumber(inv.unit_price)}</td>
//                     <td>{formatNumber(inv.exclusive_tax)}</td>
//                     <td>{formatNumber(inv.sales_tax)}</td>
//                     <td>{formatNumber(inv.inclusive_tax)}</td>
//                   </tr>
//                 ))}
//                 <tr className="totals-row">
//                   <td colSpan="4"></td>
//                   <td>{formatNumber(totalQty)}</td>
//                   <td colSpan="2"></td>
//                   <td>{formatNumber(totalValExclusive)}</td>
//                   <td>{formatNumber(totalTax)}</td>
//                   <td>{formatNumber(totalValInclusive)}</td>
//                 </tr>
//               </tbody>
//             </table>
//           </div>
//         );
//       })}
//     </div>
//   );
// };

// export default BrokersInvoiceSummary;


import React, { useEffect, useState } from "react";
import axios from "axios";
import "../style/BrokersInvoiceSummary.css";

const BrokersInvoiceSummary = () => {
  const [groupedInvoices, setGroupedInvoices] = useState({});

  useEffect(() => {
    axios
      .post("/api/broker-detail", { p_operation: 1 })
      .then((response) => {
        const data = response.data?.data || [];

        if (!Array.isArray(data)) {
          console.error("Unexpected API response format", data);
          return;
        }

        const grouped = {};

        data.forEach((invoice) => {
          if (!invoice.broker_name) return;

          const broker = invoice.broker_name;
          if (!grouped[broker]) {
            grouped[broker] = [];
          }
          grouped[broker].push(invoice);
        });

        setGroupedInvoices(grouped);
      })
      .catch((err) => {
        console.error("API Error:", err);
      });
  }, []);

  const formatNumber = (num) =>
    num ? Number(num).toLocaleString("en-IN") : "0";

  const formatDate = (dateStr) => {
    if (!dateStr) return "";

    const [year, month, day] = dateStr.split("T")[0].split("-");
    const date = new Date(`${year}-${month}-${day}`);
    const monthName = new Intl.DateTimeFormat("en", { month: "short" }).format(date);

    return `${day}-${monthName}-${year}`;
  };

    const getToday = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, "0");
    const month = today.toLocaleString("en", { month: "short" });
    const year = today.getFullYear();
    return `${day}-${month}-${year}`;
  };



  let grandTotalQty = 0;
  let grandTotalValExclusive = 0;
  let grandTotalTax = 0;
  let grandTotalValInclusive = 0;

  return (
    
    <div className="invoice-summary-container">
      <div className="no-print" style={{ display: "flex", justifyContent: "center", marginBottom: "1rem" }}>
        <button onClick={() => window.print()} style={{ padding: "8px 24px", fontWeight: "bold", fontSize: "1rem", cursor: "pointer" }}>
        🖨️
        </button>
      </div>
      

      <div style={{ justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
       <div className="summary-header" style={{ fontWeight: "bold", fontSize: "1.3rem", marginBottom: "0.5rem" }}>
         BROKERS' INVOICE SUMMARY
       </div>
         <div style={{ fontWeight: "bold", fontSize: "1rem" }}>{getToday()}</div>
      </div>



      {Object.entries(groupedInvoices).map(([brokerName, invoices], idx) => {
        let totalQty = 0;
        let totalValExclusive = 0;
        let totalTax = 0;
        let totalValInclusive = 0;

        invoices.forEach((inv) => {
          totalQty += Number(inv.qty || 0);
          totalValExclusive += Number(inv.exclusive_tax || 0);
          totalTax += Number(inv.sales_tax || 0);
          totalValInclusive += Number(inv.inclusive_tax || 0);
        });

   
        grandTotalQty += totalQty;
        grandTotalValExclusive += totalValExclusive;
        grandTotalTax += totalTax;
        grandTotalValInclusive += totalValInclusive;

        return (

          <div key={idx} className="broker-section">
            <div className="broker-name">Broker Name: {brokerName}</div>
            <table className="invoice-table">
              <thead>
                <tr>
                  <th>Invoice Date</th>
                  <th>Inv#</th>
                  <th>Buyer Name</th>
                  <th>Item Desc</th>
                  <th>Qty</th>
                  <th>Ton Price</th>
                  <th>Unit Price</th>
                  <th>Val Exclusive Tax</th>
                  <th>Tax Amount</th>
                  <th>Val Inclusive</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv, i) => (
                  <tr key={i}>
                    <td>{formatDate(inv.invoice_date)}</td>
                    <td>{inv.invoice_no}</td>
                    <td>{inv.customer_name}</td>
                    <td>{inv.item_desc || "-"}</td>
                    <td>{formatNumber(inv.qty)}</td>
                    <td>{formatNumber(inv.ton_price)}</td>
                    <td>{formatNumber(inv.unit_price)}</td>
                    <td>{formatNumber(inv.exclusive_tax)}</td>
                    <td>{formatNumber(inv.sales_tax)}</td>
                    <td>{formatNumber(inv.inclusive_tax)}</td>
                  </tr>
                ))}
                <tr className="totals-row">
                  <td colSpan="4"><strong>Total</strong></td>
                  <td><strong>{formatNumber(totalQty)}</strong></td>
                  <td colSpan="2"></td>
                  <td><strong>{formatNumber(totalValExclusive)}</strong></td>
                  <td><strong>{formatNumber(totalTax)}</strong></td>
                  <td><strong>{formatNumber(totalValInclusive)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      })}

      {/* Grand Total Section */}
<div className="grand-total-section">
  <h3 style={{ backgroundColor: "#e0f3cc", padding: "10px" }}>
    Grand Total of All Brokers
  </h3>
  <table className="invoice-table">
    <thead>
      <tr>
        <th>Invoice Date</th>
        <th>Inv#</th>
        <th>Buyer Name</th>
        <th>Item Desc</th>
        <th>Qty</th>
        <th>Ton Price</th>
        <th>Unit Price</th>
        <th>Val Exclusive Tax</th>
        <th>Tax Amount</th>
        <th>Val Inclusive</th>
      </tr>
    </thead>
    <tbody>
      <tr className="totals-row">
        <td colSpan="4"><strong>Grand Total</strong></td>
        <td><strong>{formatNumber(grandTotalQty)}</strong></td>
        <td></td>
        <td></td>
        <td><strong>{formatNumber(grandTotalValExclusive)}</strong></td>
        <td><strong>{formatNumber(grandTotalTax)}</strong></td>
        <td><strong>{formatNumber(grandTotalValInclusive)}</strong></td>
      </tr>
    </tbody>
  </table>
</div>
    </div>
  );
}
export default BrokersInvoiceSummary;




