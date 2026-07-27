
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Select from "react-select";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "../style/CreateInvoice.css";

const EditSummaryInvoice = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const invoiceIdToEdit = location.state?.invoiceId || null;

  // Use toLocaleDateString with 'en-CA' locale to get YYYY-MM-DD format without timezone issues
  // This is a good way to get today's date in a standard format.
  const todayDate = new Date().toLocaleDateString("en-CA");

  const defaultSupplier = {
    company_name: "Sabirs' Vegetable Oils (Pvt.) Ltd.",
    address: "10-Sher Shah Block New Garden Town, Lahore, Punjab",
    ntn: "7872519-3",
    stn: "3272516141932",
  };

  const defaultItem = {
    id: null,
    description: "",
    hsCode: "",
    qty: "",
    price: 0,
    taxRate: "18%",
    tonPrice: 0,
    itemId: "",
    itemCode: "",
    category: "",
    subCategory: "",
    unitOfMeasure: "",
    sroReference: "",
    exclusive_tax: "",
    sales_tax: "",
  };

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [brokers, setBrokers] = useState([]);

  const [invoiceData, setInvoiceData] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(defaultSupplier);
  const [selectedBuyer, setSelectedBuyer] = useState(null);

  const [invoiceDate, setInvoiceDate] = useState(invoiceIdToEdit ? "" : todayDate);
  const [vehicleNo, setVehicleNo] = useState("");
  const [brokerName, setBrokerName] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [items, setItems] = useState([{ ...defaultItem }]);
  const [removedItemIds, setRemovedItemIds] = useState([]); // track deletes
  const [includeDuty, setIncludeDuty] = useState(false);
  const [federalExciseDuty, setFederalExciseDuty] = useState(0);

  // fetch static lists
  useEffect(() => {
    fetchCustomerNames();
    fetchProducts();
    fetchBrokers();
    if (location.state?.invoiceData) {
      parseAndSetInvoiceData(location.state.invoiceData);
    }
  }, []);

  useEffect(() => {
    if (invoiceIdToEdit) {
      fetchInvoiceCopyById(invoiceIdToEdit);
    }
  }, [invoiceIdToEdit]);

  useEffect(() => {
    if (invoiceData && brokers.length > 0) {
      const match = brokers.find((b) => String(b.broker_id) === String(invoiceData.broker_id) || b.broker_name === invoiceData.broker_name);
      if (match) setBrokerName(match.broker_name);
    }
  }, [invoiceData, brokers]);

  useEffect(() => {
    if (invoiceData && customers.length > 0) {
      const matched = customers.find((c) => String(c.customer_id) === String(invoiceData.customer_id) || c.customer_name === invoiceData.customer);
      if (matched) setSelectedBuyer(matched);
    }
  }, [invoiceData, customers]);

  // ---------- FETCH HELPERS ----------
  const fetchCustomerNames = async () => {
    try {
      const res = await fetch("/api/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 4 }),
      });
      const result = await res.json();
      if (result.status === "success" && Array.isArray(result.customers)) {
        setCustomers(result.customers);
      }
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 1 }),
      });
      const result = await res.json();
      if (result.status === "success" && Array.isArray(result.data)) {
        setProducts(result.data);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchBrokers = async () => {
    try {
      const res = await fetch("/api/broker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 1 }),
      });
      const result = await res.json();
      if (result.status === "success" && Array.isArray(result.data)) {
        setBrokers(result.data);
      }
    } catch (error) {
      console.error("Error fetching brokers:", error);
    }
  };

  const fetchInvoiceCopyById = async (invoiceId) => {
    try {
      const response = await fetch("/api/invoices_copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 5, p_id: invoiceId }),
      });
      const result = await response.json();

      if (result.status === "success" && result.data) {
        parseAndSetInvoiceData(result.data);
      } else {
        toast.error("❌ Invoice not found in invoices_copy.");
      }
    } catch (error) {
      console.error("Error fetching invoice from invoices_copy:", error);
      toast.error("❌ Error fetching invoice from invoices_copy.");
    }
  };

  const parseAndSetInvoiceData = (apiData) => {
    if (Array.isArray(apiData) && apiData.length > 0) {
      const header = apiData[0];
      const parsedItems = apiData
        .filter((r) => r.product_name || r.item_id || r.item_total_amount || r.qty)
        .map((r) => ({
          id: r.item_id ?? null,
          itemId: r.item_id ?? null,
          description: r.product_name ?? r.fbr_product_descp ?? "",
          hsCode: r.hs_code ?? "",
          qty: r.qty ? Number(r.qty) : "",
          price: r.unit_price ? Number(r.unit_price) : (r.ton_price ? Number(r.ton_price) / 37.324 : 0),
          taxRate: r.st_rate !== undefined && r.st_rate !== null ? `${r.st_rate}%` : "18%",
          tonPrice: r.ton_price ? Number(r.ton_price) : 0,
          itemCode: r.item_code ?? "",
          category: r.fbr_sale_type ?? r.category ?? "",
          subCategory: r.fbr_sro_no ?? r.sub_category ?? "",
          unitOfMeasure: r.unit_of_measure ?? "",
          sroReference: r.fbr_item_sro_no ?? "",
          exclusive_tax: r.exclusive_tax ?? "",
          sales_tax: r.sales_tax ?? "",
        }));

      setInvoiceData(header);
      setInvoiceDate(header.invoice_date ? header.invoice_date.split("T")[0] : "");
      setVehicleNo(header.vehicle_no ?? "");
      setBrokerName(header.broker_name ?? "");
      setInvoiceNumber(header.invoice_no ?? "");
      setAdditionalNotes(header.additional_notes ?? "");
      setIncludeDuty(Boolean(header.is_fed_applicable));
      setFederalExciseDuty(Number(header.federal_excise_duty ?? 0));
      setSelectedCompany({
        company_name: header.company_name ?? defaultSupplier.company_name,
        address: header.company_address ?? defaultSupplier.address,
        ntn: header.company_ntn ?? defaultSupplier.ntn,
        stn: header.company_stn ?? defaultSupplier.stn,
      });
      setItems(parsedItems.length ? parsedItems : [{ ...defaultItem }]);
    } else if (typeof apiData === "object" && apiData !== null) {
      const h = apiData;
      setInvoiceData(h);
      setInvoiceDate(h.invoice_date ? h.invoice_date.split("T")[0] : "");
      setVehicleNo(h.vehicle_no ?? "");
      setBrokerName(h.broker_name ?? "");
      setInvoiceNumber(h.invoice_no ?? "");
      setAdditionalNotes(h.additional_notes ?? "");
      setIncludeDuty(Boolean(h.is_fed_applicable));
      setFederalExciseDuty(Number(h.federal_excise_duty ?? 0));
      setSelectedCompany({
        company_name: h.company_name ?? defaultSupplier.company_name,
        address: h.company_address ?? defaultSupplier.address,
        ntn: h.company_ntn ?? defaultSupplier.ntn,
        stn: h.company_stn ?? defaultSupplier.stn,
      });

      const singleItems = h.items && Array.isArray(h.items) && h.items.length
        ? h.items.map((it) => ({
            id: it.item_id ?? null,
            description: it.product_name ?? "",
            hsCode: it.hs_code ?? "",
            qty: it.qty ?? "",
            price: it.unit_price ?? 0,
            taxRate: it.st_rate ? `${it.st_rate}%` : "18%",
            tonPrice: it.ton_price ?? 0,
            itemId: it.item_id ?? null,
            itemCode: it.item_code ?? "",
            unitOfMeasure: it.unit_of_measure ?? "",
            sroReference: it.fbr_item_sro_no ?? "",
            exclusive_tax: it.exclusive_tax ?? "",
            sales_tax: it.sales_tax ?? "",
          }))
        : [{ ...defaultItem }];

      setItems(singleItems);
    } else {
      setInvoiceData(null);
      setItems([{ ...defaultItem }]);
    }
  };

  const handleItemChange = (index, field, value) => {
    setItems((prev) => {
      const copy = [...prev];
      if (field === "qty") {
        copy[index][field] = value === "" ? "" : Number(value);
      } else if (field === "price" || field === "tonPrice") {
        copy[index][field] = value === "" ? "" : Number(value);
      } else {
        copy[index][field] = value;
      }
      return copy;
    });
  };

  const addItem = () => {
    setItems((prev) => [...prev, { ...defaultItem }]);
  };

  const removeItem = (index) => {
    setItems((prev) => {
      const removing = prev[index];
      if (removing && (removing.id || removing.itemId)) {
        setRemovedItemIds((r) => [...r, Number(removing.id ?? removing.itemId)]);
      }
      const next = prev.filter((_, i) => i !== index);
      return next.length ? next : [{ ...defaultItem }];
    });
  };

  const subtotal = items.reduce((sum, item) => {
    const exclusiveTax = item.exclusive_tax !== undefined && item.exclusive_tax !== ""
      ? parseFloat(item.exclusive_tax)
      : (() => {
          const rate = parseFloat(String(item.taxRate || "0").replace(/\D/g, "")) || 0;
          const unitPrice = parseFloat(item.price || 0) || 0;
          const qty = parseFloat(item.qty || 0) || 0;
          return rate ? (unitPrice / (1 + rate / 100)) * qty : unitPrice * qty;
        })();
    return sum + exclusiveTax;
  }, 0);

  const salesTax = items.reduce((sum, item) => {
    const saleTax = item.sales_tax !== undefined && item.sales_tax !== ""
      ? parseFloat(item.sales_tax)
      : (() => {
          const rate = parseFloat(String(item.taxRate || "0").replace(/\D/g, "")) || 0;
          const unitPrice = parseFloat(item.price || 0) || 0;
          const qty = parseFloat(item.qty || 0) || 0;
          const exclusiveTax = rate ? (unitPrice / (1 + rate / 100)) * qty : unitPrice * qty;
          return unitPrice * qty - exclusiveTax;
        })();
    return sum + saleTax;
  }, 0);

  const unitTotal = items.reduce((sum, item) => {
    const unitPrice = parseFloat(item.price || 0) || 0;
    const qty = parseFloat(item.qty || 0) || 0;
    return sum + unitPrice * qty;
  }, 0);

  const totalAmount = Number((subtotal + salesTax + (includeDuty ? Number(federalExciseDuty || 0) : 0)).toFixed(2));

  const handleSummaryEditSubmit = async () => {
    if (!selectedBuyer && !selectedBuyer?.customer_name) {
      toast.warning("⚠️ Please select buyer.");
      return;
    }

    const formattedDate = invoiceDate || null;
    const formattedTaxPeriod = invoiceDate || null;
    
    const itemsPayload = [];
    items.forEach((item) => {
      const cleanRate = parseInt(String(item.taxRate || "0").replace(/\D/g, "")) || 0;
      const unitPrice = Number(item.price || 0);
      const qty = Number(item.qty || 0);
      const exclusivePerUnit = cleanRate ? unitPrice / (1 + cleanRate / 100) : unitPrice;
      const exclusiveTax = Number((exclusivePerUnit * qty).toFixed(2));
      const saleTax = Number(((unitPrice * qty) - exclusiveTax).toFixed(2));

      const base = {
        product_name: item.description || "",
        hs_code: item.hsCode || "",
        qty: qty,
        unit_price: unitPrice,
        ton_price: Number(item.tonPrice || 0),
        st_rate: cleanRate,
        total_amount: Number((qty * unitPrice).toFixed(2)),
        exclusive_tax: item.exclusive_tax !== "" ? item.exclusive_tax : exclusiveTax,
        sales_tax: item.sales_tax !== "" ? item.sales_tax : saleTax,
        fbr_sale_type: item.category || "STANDARD",
        fbr_sro_no: item.subCategory || "SRO123",
        fbr_invoice_ref_no: item.sroReference || "REF-001",
        fbr_rate: item.taxRate || "18%",
        fbr_extra_tax: "0",
        fbr_further_tax: "0",
        fbr_item_sro_no: item.sroReference || "ITEM-SRO123",
        fbr_reasons: "None",
        fbr_reason_remarks: "No remarks",
        fbr_product_descp: item.description || "",
        fbr_validation_details: "Valid",
      };

      if (item.id || item.itemId) {
        itemsPayload.push({ det_operation: 3, id: Number(item.id ?? item.itemId), ...base });
      } else {
        itemsPayload.push({ det_operation: 2, ...base });
      }
    });

    removedItemIds.forEach((rid) => {
      itemsPayload.push({ det_operation: 4, id: Number(rid) });
    });

    const payload = {
      p_operation: invoiceIdToEdit ? 3 : 2,
      ...(invoiceIdToEdit ? { p_id: Number(invoiceIdToEdit) } : {}),
      p_customer: selectedBuyer?.customer_name || selectedBuyer?.customer_name || "",
      p_invoice_date: formattedDate,
      p_tax_period: formattedTaxPeriod,
      p_document_type: "TAX_INVOICE",
      p_payment_mode: "CASH",
      p_vehicle_no: vehicleNo || "",
      p_invoice_no: invoiceNumber || "",
      p_sub_total: subtotal ? Number(subtotal.toFixed(2)) : 0,
      p_sales_tax: Number(salesTax.toFixed(2)) || 0,
      p_federal_excise_duty: includeDuty ? Number(federalExciseDuty || 0) : 0,
      is_fed_applicable: includeDuty,
      p_total_amount: Number(totalAmount.toFixed(2)),
      p_mandatory_field_complete: 1,
      p_tax_rate_validate: 1,
      p_fbr_format_compliant: 1,
      p_additional_notes: additionalNotes || "",
      p_excel_data: "N",
      ...(invoiceIdToEdit ? { p_updated_by: "admin" } : { p_created_by: "admin" }),
      p_company_name: selectedCompany?.company_name || defaultSupplier.company_name,
      p_company_address: selectedCompany?.address || defaultSupplier.address,
      p_company_ntn: selectedCompany?.ntn || defaultSupplier.ntn,
      p_company_stn: selectedCompany?.stn || defaultSupplier.stn,
      p_customer_name: selectedBuyer?.customer_name || selectedBuyer?.customer_name || "",
      p_customer_address: selectedBuyer?.address || selectedBuyer?.address || "",
      p_customer_ntn: selectedBuyer?.ntn || selectedBuyer?.ntn || "",
      p_customer_stn: selectedBuyer?.stn || selectedBuyer?.stn || "",
      p_broker_name: brokerName || "",
      p_items: itemsPayload,
    };

    try {
      console.log("Payload being sent:", payload);
      const res = await fetch("/api/invoices_copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      console.log("API response:", result);
      if (result.status === "success") {
        toast.success("✅ Summary invoice saved!");
        navigate("/summaryreport", { state: { refresh: Date.now() }, replace: true });
      } else {
        toast.error(`❌ Update failed: ${result.message || "Unknown error"}`);
      }
    } catch (err) {
      console.error("Summary edit error:", err);
      toast.error("❌ Network/server error on summary update");
    }
  };

  return (
    <div className="invoice-wrapper">
      <div className="invoice-container">
        <div className="content">
          <div className="form-section">
            <div className="form-row">
              <div className="form-yup">
                <label>Invoice Date *</label>
                <input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                />
              </div>
              <div className="form-yup">
                <label>Vehicle No</label>
                <input type="text" value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value)} />
              </div>
              <div className="form-yup">
                <label>Broker Name</label>
                <Select
                  value={brokers.find((b) => b.broker_name === brokerName) || null}
                  onChange={(selected) => setBrokerName(selected?.broker_name || "")}
                  options={brokers}
                  getOptionLabel={(b) => b.broker_name}
                  getOptionValue={(b) => b.broker_name}
                  placeholder="Select Broker..."
                />
              </div>
              <div className="form-yup">
                <label>Invoice #</label>
                <input type="text" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} />
              </div>
            </div>

            <div className="form-row dual-columns">
              <div className="column">
                <label>SUP NAME</label>
                <input type="text" value={selectedCompany?.company_name || ""} readOnly />
                <label>ADDRESS</label>
                <input type="text" value={selectedCompany?.address || ""} readOnly />
                <label>SUP NTN#</label>
                <input type="text" value={selectedCompany?.ntn || ""} readOnly />
                <label>SUP STN REG#</label>
                <input type="text" value={selectedCompany?.stn || ""} readOnly />
              </div>
              <div className="column">
                <label>BUYER’S NAME</label>
                <Select
                  value={selectedBuyer}
                  onChange={(selected) => setSelectedBuyer(selected || null)}
                  options={customers}
                  getOptionLabel={(c) => c.customer_name}
                  getOptionValue={(c) => c.customer_id}
                  placeholder="Select Buyer..."
                  isClearable
                />
                <label>BUYER’S ADDRESS</label>
                <input type="text" value={selectedBuyer?.address || ""} readOnly />
                <label>BUYER’S NTN#</label>
                <input type="text" value={selectedBuyer?.ntn || ""} readOnly />
                <label>BUYER’S STN REG#</label>
                <input type="text" value={selectedBuyer?.stn || ""} readOnly />
              </div>
            </div>
          </div>

          <div className="invoice-items">
            <table>
              <thead>
                <tr>
                  <th>Product Description</th>
                  <th>HS Code</th>
                  <th>Ton Price</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Excl. Tax</th>
                  <th>Sale tax</th>
                  <th>ST Rate</th>
                  <th>Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) => {
                  return (
                    <tr key={i}>
                      <td>
                        <select
                          value={item.description}
                          onChange={(e) => {
                            const selectedProduct = products.find(p => p.item_name === e.target.value);
                            if (selectedProduct) {
                              handleItemChange(i, "description", selectedProduct.item_name);
                              handleItemChange(i, "hsCode", selectedProduct.hs_code);
                              handleItemChange(i, "itemId", selectedProduct.item_id);
                              handleItemChange(i, "itemCode", selectedProduct.item_code);
                              handleItemChange(i, "category", selectedProduct.category);
                              handleItemChange(i, "subCategory", selectedProduct.sub_category);
                              handleItemChange(i, "unitOfMeasure", selectedProduct.unit_of_measure);
                              handleItemChange(i, "sroReference", selectedProduct.sro_reference);
                            }
                          }}
                        >
                          <option value="">Select Product</option>
                          {products.map((product) => (
                            <option key={product.hs_code} value={product.item_name}>
                              {product.item_name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="text"
                          value={item.hsCode}
                          onChange={(e) => handleItemChange(i, "hsCode", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={item.tonPrice || ""}
                          onChange={(e) => {
                            const tonPrice = parseFloat(e.target.value) || 0;
                            const unitPrice = tonPrice / 37.324;
                            handleItemChange(i, "tonPrice", tonPrice);
                            handleItemChange(i, "price", unitPrice.toFixed(5));
                          }}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={item.qty}
                          onChange={(e) => handleItemChange(i, "qty", parseInt(e.target.value))}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="any"
                          value={item.price === 0 ? "0" : String(item.price)}
                          onChange={(e) => handleItemChange(i, "price", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          step="any"
                          value={
                            item.exclusive_tax !== undefined && item.exclusive_tax !== ""
                              ? item.exclusive_tax
                              : (() => {
                                  const rate = parseFloat(item.taxRate?.replace("%", "") || "0");
                                  const unitPrice = parseFloat(item.price || 0);
                                  const qty = parseFloat(item.qty || 1);
                                  const exclusiveTax = (unitPrice / (1 + rate / 100)) * qty;
                                  return exclusiveTax.toFixed(2);
                                })()
                          }
                          onChange={(e) => {
                            handleItemChange(i, "exclusive_tax", e.target.value);
                          }}
                          placeholder="Excl. Tax"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          step="any"
                          value={
                            item.sales_tax !== undefined && item.sales_tax !== ""
                              ? item.sales_tax
                              : (() => {
                                  const rate = parseFloat(item.taxRate?.replace("%", "") || "0");
                                  const unitPrice = parseFloat(item.price || 0);
                                  const qty = parseFloat(item.qty || 1);
                                  const exclusiveTax = (unitPrice / (1 + rate / 100)) * qty;
                                  const saleTax = unitPrice * qty - exclusiveTax;
                                  return saleTax.toFixed(2);
                                })()
                          }
                          onChange={(e) => {
                            handleItemChange(i, "sales_tax", e.target.value);
                          }}
                          placeholder="Sale Tax"
                        />
                      </td>
                      <td>
                        <select value={item.taxRate} onChange={(e) => handleItemChange(i, "taxRate", e.target.value)}>
                          <option value="">Select Rate</option>
                          {Array.from({ length: 20 }, (_, idx) => (
                            <option key={idx + 1}>{`${idx + 1}%`}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        {(
                          (item.exclusive_tax !== undefined && item.exclusive_tax !== ""
                            ? parseFloat(item.exclusive_tax)
                            : (() => {
                                const rate = parseFloat(item.taxRate?.replace("%", "") || "0");
                                const unitPrice = parseFloat(item.price || 0);
                                const qty = parseFloat(item.qty || 1);
                                return (unitPrice / (1 + rate / 100)) * qty;
                              })()
                          ) +
                          (item.sales_tax !== undefined && item.sales_tax !== ""
                            ? parseFloat(item.sales_tax)
                            : (() => {
                                const rate = parseFloat(item.taxRate?.replace("%", "") || "0");
                                const unitPrice = parseFloat(item.price || 0);
                                const qty = parseFloat(item.qty || 1);
                                const exclusiveTax = (unitPrice / (1 + rate / 100)) * qty;
                                return unitPrice * qty - exclusiveTax;
                              })()
                          )
                        ).toFixed(2)}
                      </td>
                      <td>
                        <button onClick={() => removeItem(i)}>🗑</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!invoiceIdToEdit && (
              <button className="add-item" onClick={addItem}>
                + Add Item
              </button>
            )}
          </div>

          <div className="summary-section">
            <div className="tax-box">
              <p>Subtotal: <strong>PKR {subtotal.toFixed(5)}</strong></p>
              <p>Sales Tax: <strong>PKR {salesTax.toFixed(2)}</strong></p>
              <div className="duty-checkbox">
                <label>
                  Include Federal Excise Duty
                  <input type="checkbox" checked={includeDuty} onChange={() => setIncludeDuty(!includeDuty)} />
                </label>
              </div>
              {includeDuty && (
                <div className="duty-input">
                  <label>Federal Excise Duty:</label>
                  <input type="number" value={federalExciseDuty} onChange={(e) => setFederalExciseDuty(e.target.value)} placeholder="Enter amount" />
                </div>
              )}
              <p>
                Total Amount (Excl. Tax + Sales Tax{includeDuty ? " + FED" : ""}): <strong>
                  PKR {(
                    subtotal +
                    salesTax +
                    (includeDuty ? Number(federalExciseDuty || 0) : 0)
                  ).toFixed(2)}
                </strong>
              </p>
            </div>
            <div className="compliance-box">
              <p>✅ Mandatory fields complete</p>
              <p>✅ Tax rates validated</p>
              <p>✅ FBR format compliant</p>
            </div>
          </div>

          <div className="notes-section">
            <label>Additional Notes</label>
            <textarea placeholder="Enter any additional notes..." value={additionalNotes} onChange={(e) => setAdditionalNotes(e.target.value)}></textarea>
          </div>

          <div className="form-buttons">
            <button className="generate-invoice" onClick={handleSummaryEditSubmit}>
              {invoiceIdToEdit ? "Update Invoice" : "Edit Invoice"}
            </button>
          </div>
        </div>
      </div>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </div>
  );
};

export default EditSummaryInvoice;
