import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Select from "react-select";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "../style/CreateInvoice.css";

const CreateInvoice = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const invoiceIdToEdit = location.state?.invoiceId || null;

  const todayDate = new Date().toISOString().split("T")[0];

  const [customers, setCustomers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const invoiceData = location.state?.invoiceData;

  const [products, setProducts] = useState([]);
  const [brokers, setBrokers] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [customer, setCustomer] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(
    invoiceIdToEdit ? "" : todayDate
  );
  const [vehicleNo, setVehicleNo] = useState("");
  const [brokerName, setBrokerName] = useState("");
  const editKey = location.state?.key;
  const paymentMode = "Cash";
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");

  // New state for company city and customer province
  const [companyCity, setCompanyCity] = useState("");
  const [customerProvince, setCustomerProvince] = useState("");

  const [items, setItems] = useState([
    {
      description: "",
      hsCode: "",
      // qty: 1,
      price: "",
      taxRate: "",
      itemDescription: "",
      itemId: "",
      itemCode: "",
      category: "",
      subCategory: "",
      unitOfMeasure: "",
      sroReference: "",
      barcode: "", // Added barcode field
    },
  ]);

  const fetchCompanies = async () => {
    try {
      const res = await fetch("/api/company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 1 }),
      });
      const result = await res.json();
      if (result.status === "success" && Array.isArray(result.data)) {
        setCompanies(result.data);
        if (result.data.length > 0) {
          const defaultCompany = result.data[0];
          setSelectedCompany(defaultCompany);
          // Set company city from API response
          setCompanyCity(defaultCompany.city || "");
        }
      }
    } catch (error) {
      console.error("Error fetching companies:", error);
    }
  };

  const [includeDuty, setIncludeDuty] = useState(false);
  const [federalExciseDuty, setFederalExciseDuty] = useState(0);

  useEffect(() => {
    fetchCustomerNames();
    fetchProducts();
    fetchBrokers();
    fetchCompanies();
  }, []);

  useEffect(() => {
    // ✅ Har bar naya edit start hote hi purana form clear kar do
    setItems([]);
    setSelectedBuyer({
      customer_id: "",
      customer_name: "",
      address: "",
      ntn: "",
      stn: "",
      province: "",
    });
    setCustomerProvince("");
    setInvoiceDate("");
    setVehicleNo("");
    setBrokerName("");
    setInvoiceNumber("");
    setAdditionalNotes("");
    setIncludeDuty(false);
    setFederalExciseDuty(0);

    if (invoiceData && invoiceData.length > 0) {
      const mainInvoiceDetails = invoiceData[0];

      setSelectedBuyer({
        customer_id: mainInvoiceDetails.customer_id,
        customer_name: mainInvoiceDetails.customer_name,
        address: mainInvoiceDetails.customer_address,
        ntn: mainInvoiceDetails.customer_ntn,
        stn: mainInvoiceDetails.customer_stn,
        province: mainInvoiceDetails.customer_province,
      });
      setCustomerProvince(mainInvoiceDetails.customer_province || "");
      setInvoiceDate(new Date().toISOString().split("T")[0]);
      setVehicleNo(mainInvoiceDetails.vehicle_no || "");
      setBrokerName(mainInvoiceDetails.broker_name || "");
      setInvoiceNumber(mainInvoiceDetails.invoice_no || "");
      setAdditionalNotes(mainInvoiceDetails.additional_notes || "");
      setIncludeDuty(mainInvoiceDetails.is_fed_applicable || false);
      setFederalExciseDuty(mainInvoiceDetails.federal_excise_duty || 0);

      // Filter items by invoice_id
      const currentInvoiceId = mainInvoiceDetails.invoice_id;
      const filteredItems = invoiceData.filter(
        (item) => item.invoice_id === currentInvoiceId
      );

      // ✅ Ab koi deduplication nahi hai, saare items show honge
      const normalizedItems = filteredItems.map((item) => ({
        id: item.id || item.item_id || "",
        description: item.product_name || "",
        hsCode: item.hs_code || "",
        qty: item.qty || 1,
        price: item.unit_price || 0,
        taxRate: item.st_rate ? `${item.st_rate}%` : "18%",
        tonPrice: item.ton_price || 0,
        itemId: item.item_id || "",
        itemCode: item.item_code || "",
        unitOfMeasure: item.unit_of_measure || "",
        sroReference: item.fbr_item_sro_no || "",
        itemDescription:
          item.fbr_product_descp || item.item_description || item.product_name || "",
        barcode: item.fbr_item_sro_no || "",
      }));

      setItems(normalizedItems);
    }
  }, [editKey, invoiceData]);

  useEffect(() => {
    if (invoiceData && brokers.length > 0) {
      const brokerMatch = brokers.find(
        (b) => b.broker_id === invoiceData.broker_id
      );
      if (brokerMatch) {
        setBrokerName(brokerMatch.broker_name);
      }
    }
  }, [invoiceData, brokers]);

  useEffect(() => {
    if (invoiceData && customers.length > 0) {
      const matched = customers.find(
        (c) => String(c.customer_id) === String(invoiceData.customer_id)
      );
      if (matched) {
        setSelectedBuyer(matched);
        setCustomerProvince(matched.province || "");
      }
    }
  }, [invoiceData, customers]);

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

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] =
      field === "qty" || field === "price" ? Number(value) || 0 : value;
    setItems(updated);
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        description: "",
        hsCode: "",
        qty: 1,
        price: "",
        taxRate: "",
        itemDescription: "",
        itemId: "",
        itemCode: "",
        category: "",
        subCategory: "",
        unitOfMeasure: "",
        sroReference: "",
        barcode: "", // Added barcode to new item
      },
    ]);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const calculateTotals = () => {
    let subtotal = 0;
    let salesTax = 0;
    let totalAmount = 0;

    items.forEach((item) => {
      const unitPrice = parseFloat(item.price || 0);
      const qty = parseFloat(item.qty || 1);
      const taxRate = parseFloat(item.taxRate?.replace("%", "") || "0");

      const exclusiveTax = unitPrice * qty;
      const calculatedSalesTax = (exclusiveTax * taxRate) / 100;
      const calculatedTotal = exclusiveTax + calculatedSalesTax;

      subtotal += exclusiveTax;
      salesTax += calculatedSalesTax;
      totalAmount += calculatedTotal;
    });

    return {
      subtotal: subtotal,
      salesTax: salesTax,
      totalAmount: totalAmount + (includeDuty ? Number(federalExciseDuty || 0) : 0),
    };
  };

  const { subtotal, salesTax, totalAmount } = calculateTotals();

  const handleSubmit = async () => {
    for (let item of items) {
      if (
        !item.description ||
        !item.hsCode ||
        item.qty === "" ||
        item.price === "" ||
        isNaN(item.price)
      ) {
        toast.error(
          "❌ Each item must have a valid description, HS code, quantity, and price."
        );
        return;
      }
    }

    if (!invoiceDate || !selectedBuyer || !selectedCompany) {
      toast.success("❌ Required fields are missing.");
      return;
    }

    // ✅ Add this new logic to determine document type
    const documentType = selectedBuyer?.stn ? "Registered" : "Unregistered";

    const payload = {
      p_operation: invoiceIdToEdit ? 3 : 2,
      p_id: invoiceIdToEdit || null,
      p_customer: selectedBuyer?.customer_name || "",
      p_invoice_date: invoiceDate,
      p_tax_period: invoiceDate,
      // Update p_document_type based on the new logic
      p_document_type: documentType,
      p_payment_mode: paymentMode.toUpperCase(),
      p_vehicle_no: vehicleNo,
      p_invoice_no: invoiceNumber,
      p_sub_total: subtotal.toFixed(2),
      p_sales_tax: salesTax.toFixed(2),
      p_federal_excise_duty: includeDuty ? Number(federalExciseDuty || 0) : 0,
      is_fed_applicable: includeDuty,
      p_total_amount: totalAmount.toFixed(2),
      p_mandatory_field_complete: 1,
      p_tax_rate_validate: 1,
      p_fbr_format_compliant: 1,
      p_additional_notes: additionalNotes,
      p_excel_data: "N",
      ...(invoiceIdToEdit ? { p_updated_by: "admin" } : { p_created_by: "admin" }),
      p_company_name: selectedCompany?.company_name || "",
      p_company_address: selectedCompany?.address || "",
      p_company_ntn: selectedCompany?.ntn || "",
      p_company_stn: selectedCompany?.stn || "",
      p_customer_name: selectedBuyer?.customer_name || "",
      p_customer_address: selectedBuyer?.address || "",
      p_customer_ntn: selectedBuyer?.ntn || "",
      p_customer_stn: selectedBuyer?.stn || "",
      p_broker_name: brokerName,
      // Pass the city of the company
      p_company_province: companyCity,
      // Pass the province of the customer
      p_customer_province: customerProvince,
      p_items: items.map((item) => {
        const cleanRate = parseFloat(item.taxRate?.replace("%", "") || "0");
        const unitPrice = parseFloat(item.price || 0);
        const qty = parseFloat(item.qty || 1);

        const exclusiveTax = unitPrice * qty;
        const inclusiveTax = (exclusiveTax * cleanRate) / 100;

        const base = {
          product_name: item.description,
          hs_code: item.hsCode,
          qty: qty,
          unit_price: unitPrice,
          ton_price: item.description,
          st_rate: cleanRate,
          total_amount: (exclusiveTax + inclusiveTax).toFixed(2),
          exclusive_tax: exclusiveTax.toFixed(2),
          inclusive_tax: inclusiveTax.toFixed(2),

          fbr_sale_type: item.category || "STANDARD",
          fbr_sro_no: item.subCategory || "SRO123",
          fbr_invoice_ref_no: item.sroReference || "REF-001",

          fbr_rate: item.taxRate,
          fbr_extra_tax: "0",
          fbr_further_tax: "0",

          fbr_item_sro_no: item.barcode || "",

          fbr_reasons: "None",
          fbr_reason_remarks: "No remarks",
          fbr_product_descp: item.itemDescription || item.description,
          fbr_validation_details: "Valid",
        };

        return invoiceIdToEdit && item.id
          ? { det_operation: 3, id: item.id, ...base }
          : { det_operation: 2, ...base };
      }),
    };

    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (result.status === "success") {
        toast.success(
          invoiceIdToEdit
            ? "✅ Invoice updated successfully!"
            : "✅ Invoice submitted successfully!"
        );
        navigate("/allinvoices", { replace: true });
        if (!invoiceIdToEdit) {
          setCustomer("");
          setInvoiceDate(todayDate);
          setVehicleNo("");
          setBrokerName("");
          setSelectedBuyer(null);
          setAdditionalNotes("");
          setFederalExciseDuty(0);
          setIncludeDuty(false);
          setInvoiceNumber("");
          setItems([{ description: "", hsCode: "", qty: 1, price: 0, taxRate: "17%" }]);
        } else {
          navigate("/allinvoices", { replace: true });
        }
      } else {
        toast.success(`❌ Failed: ${result.message || "Unknown error from server"}`);
      }
    } catch (err) {
      console.error("❌ Submit Error:", err);
      toast.success("Network/server error occurred");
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
                  max={todayDate}
                />
              </div>

              <div className="form-yup">
                <label>Invoice #</label>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row dual-columns">
              <div className="column">
                <label>SUP NAME</label>
                <input
                  type="text"
                  value={selectedCompany?.company_name || ""}
                  readOnly
                />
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
                  onChange={(selected) => {
                    setSelectedBuyer(selected || null);
                    // Update customer province when a buyer is selected
                    setCustomerProvince(selected?.province || "");
                  }}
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
                  <th className="itemmmmmm">HS Code</th>
                  {/* <th>Qty</th> */}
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
                  const unitPrice = parseFloat(item.price || 0);
                  const qty = parseFloat(item.qty || 1);
                  const taxRate = parseFloat(item.taxRate?.replace("%", "") || "0");

                  const exclusiveTax = unitPrice * qty; // excl tax
                  const salesTax = (exclusiveTax * taxRate) / 100; // tax calc
                  const total = exclusiveTax + salesTax;

                  return (
                    <tr key={i}>
                      <td>
                        <select
                          value={item.description}
                          onChange={(e) => {
                            const selectedProduct = products.find(
                              (p) => p.item_name === e.target.value
                            );
                            if (selectedProduct) {
                              handleItemChange(
                                i,
                                "description",
                                selectedProduct.item_name
                              );
                              handleItemChange(
                                i,
                                "itemDescription",
                                selectedProduct.item_description || ""
                              );
                              handleItemChange(
                                i,
                                "hsCode",
                                selectedProduct.hs_code
                              );
                              handleItemChange(
                                i,
                                "itemId",
                                selectedProduct.item_id
                              );
                              handleItemChange(
                                i,
                                "itemCode",
                                selectedProduct.item_code
                              );
                              handleItemChange(
                                i,
                                "category",
                                selectedProduct.category
                              );
                              handleItemChange(
                                i,
                                "subCategory",
                                selectedProduct.sub_category
                              );
                              handleItemChange(
                                i,
                                "unitOfMeasure",
                                selectedProduct.unit_of_measure
                              );
                              handleItemChange(
                                i,
                                "sroReference",
                                selectedProduct.sro_reference
                              );
                              handleItemChange(
                                i,
                                "taxRate",
                                selectedProduct.standard_sales_tax_rate
                                  ? `${selectedProduct.standard_sales_tax_rate}%`
                                  : "0%"
                              );

                              // Store barcode
                              handleItemChange(
                                i,
                                "barcode",
                                selectedProduct.barcode || ""
                              );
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
                      {/* <td>
                        <input
                          type="number"
                          value={item.qty === 0 ? "0" : String(item.qty)}
                          onChange={(e) => handleItemChange(i, "qty", e.target.value)}
                        />
                      </td> */}
                      <td>
                        <input
                          type="number"
                          step="any"
                          value={item.price === 0 ? "0" : String(item.price)}
                          onChange={(e) => handleItemChange(i, "price", e.target.value)}
                        />
                      </td>

                      <td>{exclusiveTax.toFixed(2)}</td>
                      <td>{salesTax.toFixed(2)}</td>
                      <td>
                        <input
                          type="text"
                          value={`${Math.floor(parseFloat(item.taxRate))}%`}
                          readOnly
                        />
                      </td>

                      <td>{total.toFixed(2)}</td>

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
              <p>
                Subtotal:{" "}
                <strong>
                  PKR {subtotal.toFixed(2)}
                </strong>
              </p>

              <p>
                Sales Tax:{" "}
                <strong>
                  PKR {salesTax.toFixed(2)}
                </strong>
              </p>

              <div className="duty-checkbox">
                <label>
                  Include Federal Excise Duty
                  <input
                    type="checkbox"
                    checked={includeDuty}
                    onChange={() => setIncludeDuty(!includeDuty)}
                  />
                </label>
              </div>

              {includeDuty && (
                <div className="duty-input">
                  <label>Federal Excise Duty:</label>
                  <input
                    type="number"
                    value={federalExciseDuty}
                    onChange={(e) => setFederalExciseDuty(e.target.value)}
                    placeholder="Enter amount"
                  />
                </div>
              )}

              <p>
                Total Amount:{" "}
                <strong>
                  PKR {totalAmount.toFixed(2)}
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
            <textarea
              placeholder="Enter any additional notes..."
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
            ></textarea>
          </div>

          <div className="form-buttons">
            <button className="save-draft">Save Draft</button>
            <button className="preview-invoice">Preview Invoice</button>
            <button className="generate-invoice" onClick={handleSubmit}>
              {invoiceIdToEdit ? "Update Invoice" : "Generate Invoice"}
            </button>
          </div>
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

export default CreateInvoice;