import React, { useState, useEffect, useRef } from "react";
import "../style/customer.css";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const CustomerManager = () => {
  const [showForm, setShowForm] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editCustomerId, setEditCustomerId] = useState(null);
  const [customerList, setCustomerList] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [counts, setCounts] = useState({ total: 0, registered: 0, unregistered: 0 });

  const [formData, setFormData] = useState({
    p_customer_name: "",
    p_email: "",
    p_mobile_no: "",
    p_customer_type: "Individual",
    p_address: "",
    p_province: "",
    p_register: "N",
    p_ntn: "",
    p_stn: "",
  });

  const selectAllCheckboxRef = useRef(null);

  useEffect(() => {
    fetchCustomersCount();
    fetchCustomersList();
  }, []);

  const fetchCustomersCount = async () => {
    try {
      const response = await fetch("/api/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 5 }),
      });
      const result = await response.json();
      if (result.status === "success") {
        setCounts({
          total: result.total_customer || 0,
          registered: result.register_customer || 0,
          unregistered: result.unregister_customer || 0,
        });
      }
    } catch (error) {
      console.error("Error fetching customer count:", error);
    }
  };

  const fetchCustomersList = async () => {
    try {
      const response = await fetch("/api/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 4 }),
      });
      const result = await response.json();
      if (result.status === "success" && Array.isArray(result.customers)) {
        setCustomerList(result.customers);
      }
    } catch (error) {
      console.error("Error fetching customer list:", error);
    }
  };

  const handleToggleForm = () => {
    setShowForm(true);
    setIsEditMode(false);
    setEditCustomerId(null);
    setFormData({
      p_customer_name: "",
      p_email: "",
      p_mobile_no: "",
      p_customer_type: "Individual",
      p_address: "",
      p_province: "",
      p_register: "N",
      p_ntn: "",
      p_stn: "",
    });
  };

  const handleResetForm = () => {
    setShowForm(false);
    setIsEditMode(false);
    setEditCustomerId(null);
    setFormData({
      p_customer_name: "",
      p_email: "",
      p_mobile_no: "",
      p_customer_type: "Individual",
      p_address: "",
      p_province: "",
      p_register: "N",
      p_ntn: "",
      p_stn: "",
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? (checked ? "Y" : "N") : value,
    });
  };
const isValidNTN = (ntn) => {
    // Allows any string, including empty ones, if the field is not a required format.
    return true; 
}
const handleSubmit = async () => {
    if (formData.p_register === "Y" && !isValidNTN(formData.p_ntn)) {
      toast.error("Invalid NTN format. It should be like 1234567-8");
      return;
    }

    const payload = {
      p_operation: isEditMode ? 2 : 1,
      p_customer_id: isEditMode ? Number(editCustomerId) : null,
      p_customer_name: formData.p_customer_name,
      p_address: formData.p_address,
      p_city: "Lahore",
      p_ntn: formData.p_ntn || "",
      p_stn: formData.p_stn || "",
      p_customer_type: formData.p_customer_type,
      p_tel_no: "0421234567",
      p_fax_no: "0427654321",
      p_mobile_no: formData.p_mobile_no,
      p_email: formData.p_email,
      p_country: "Pakistan",
      p_created_by: 1,
      p_province: formData.p_province,
      p_cnic: "35202-1234567-1",
      p_register: formData.p_register,
    };

    try {
      const res = await fetch("/api/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (result.status === "success") {
        toast.success(isEditMode ? "Customer updated successfully!" : "Customer created successfully!");
        await fetchCustomersCount();
        await fetchCustomersList();
        handleResetForm();
      } else {
        toast.error("Error: " + result.message);
      }
    } catch (error) {
      toast.error("Network Error: " + error.message);
    }
  };

const formatNTN = (ntn) => {
  if (!ntn) return "";

  // Remove spaces
  ntn = ntn.trim();

  // ✅ Agar already correct format hai (7 chars + dash + 1 char)
  if (/^[A-Za-z0-9]{7}-[A-Za-z0-9]$/.test(ntn)) {
    return ntn;
  }

  // ✅ Agar sirf digits hain
  if (/^\d+$/.test(ntn)) {
    // 8-digit NTN (Pakistan individual NTN)
    if (ntn.length === 8) {
      return ntn.slice(0, 7) + "-" + ntn.slice(7);
    }
    // 15-digit STRN (Sales Tax Reg. Number)
    if (ntn.length === 15) {
      return ntn.slice(0, 7) + "-" + ntn.slice(7);
    }
  }

  // ✅ Agar alphanumeric hai (jaise G115561-1), as-is return karo
  return ntn;
};

const handleEditCustomer = async (id) => {
  try {
    const res = await fetch("/api/customer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ p_operation: 6, p_customer_id: id }),
    });

    const result = await res.json();
    if (result.status === "success") {
      const cust = result.customer;

      setFormData({
        p_customer_name: cust.customer_name || "",
        p_email: cust.email || "",
        p_mobile_no: cust.mobile_no || "",
        p_customer_type: cust.customer_type || "Individual",
        p_address: cust.address || "",
        p_province: cust.province || "",
        p_register: cust.register || "N",
        p_ntn: formatNTN(cust.ntn), // ✅ Format NTN here
        p_stn: cust.stn || "",
      });

      setEditCustomerId(id);
      setIsEditMode(true);
      setShowForm(true);
    } else {
      toast.error("Customer not found.");
    }
  } catch (error) {
    console.error("Error fetching customer details:", error);
    toast.error("Network error fetching customer details.");
  }
};

  const handleDeleteCustomer = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this customer?");
    if (!confirmDelete) return;

    try {
      const res = await fetch("/api/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          p_operation: 3,
          p_customer_id: id,
          p_customer_name: null,
          p_address: null,
          p_city: null,
          p_ntn: null,
          p_stn: null,
          p_customer_type: null,
          p_tel_no: null,
          p_fax_no: null,
          p_mobile_no: null,
          p_email: null,
          p_country: null,
          p_created_by: 1,
          p_province: null,
          p_cnic: null,
          p_register: null,
        }),
      });

      const result = await res.json();
      if (result.status === "success") {
        toast.success("Customer deleted successfully!");
        setCustomerList((prev) => prev.filter((cust) => cust.customer_id !== id));
        fetchCustomersCount();
      } else {
        toast.error("Failed to delete customer: " + result.message);
      }
    } catch (error) {
      toast.error("Network error while deleting customer: " + error.message);
    }
  };

  const handleApproveSelected = async () => {
    if (selectedCustomers.length === 0) {
      toast.warn("No customer selected to approve.");
      return;
    }

    try {
      for (const customerId of selectedCustomers) {
        const res = await fetch("/api/customer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ p_operation: 7, p_customer_id: customerId }),
        });

        const result = await res.json();
        if (result.status !== "success") {
          toast.error(`Failed to approve customer ID ${customerId}`);
          return;
        }
      }

      toast.success("Selected customers approved!");
      setSelectedCustomers([]);
      fetchCustomersList();
      fetchCustomersCount();
    } catch (error) {
      console.error("Error approving customers:", error);
      toast.error("Network error while approving customers.");
    }
  };

const handleExportToExcel = () => {
  const dataToExport = filteredCustomers.map(cust => ({
    "Customer Name": cust.customer_name,
    "Email": cust.email,
    "Mobile No": cust.mobile_no,
    "Customer Type": cust.customer_type,
    "Address": cust.address,
    "Province": cust.province,
    "Registration Status": cust.register === "Y" ? "Registered" : "Unregistered",
    "NTN": cust.ntn,
    "STRN": cust.stn,
    "Status": cust.status
  }));

  // ✅ Convert data to sheet
  const worksheet = XLSX.utils.json_to_sheet(dataToExport);

  // ✅ Set column widths (adjust as needed)
  const colWidths = [
    { wch: 20 }, // Customer Name
    { wch: 25 }, // Email
    { wch: 15 }, // Mobile No
    { wch: 18 }, // Customer Type
    { wch: 30 }, // Address
    { wch: 15 }, // Province
    { wch: 20 }, // Registration Status
    { wch: 15 }, // NTN
    { wch: 15 }, // STRN
    { wch: 12 }, // Status
  ];
  worksheet["!cols"] = colWidths;

  // ✅ Make header bold
  const range = XLSX.utils.decode_range(worksheet["!ref"]);
  for (let C = range.s.c; C <= range.e.c; ++C) {
    const cellAddress = XLSX.utils.encode_cell({ r: 0, c: C });
    if (!worksheet[cellAddress]) continue;
    worksheet[cellAddress].s = {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "4F81BD" } }, // nice blue
      alignment: { horizontal: "center" },
      border: {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "thin", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } },
      }
    };
  }

  // ✅ Create workbook
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Customers");

  // ✅ Export file
  const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array", cellStyles: true });
  const data = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(data, "customers.xlsx");
};

  const filteredCustomers = customerList.filter((cust) => {
    const matchesSearch =
      cust.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cust.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cust.mobile_no?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || cust.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedCustomers(filteredCustomers.map((cust) => cust.customer_id));
    } else {
      setSelectedCustomers([]);
    }
  };

  useEffect(() => {
    if (selectAllCheckboxRef.current) {
      selectAllCheckboxRef.current.indeterminate =
        selectedCustomers.length > 0 &&
        selectedCustomers.length < filteredCustomers.length;
    }
  }, [selectedCustomers, filteredCustomers]);

  return (
    <div className="main-wrapper">
      <ToastContainer />
      {showForm ? (
        <div className="customer-form expanded">
          <h3>{isEditMode ? "Edit Customer" : "Add New Customer"}</h3>

          <div className="form-row">
            <div className="form-group">
              <label>Customer Name *</label>
              <input
                className="hello"
                type="text"
                name="p_customer_name"
                value={formData.p_customer_name}
                onChange={handleChange}
                placeholder="Enter customer name"
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="p_email"
                value={formData.p_email}
                onChange={handleChange}
                placeholder="customer@example.com"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone</label>
              <input
                type="text"
                name="p_mobile_no"
                value={formData.p_mobile_no}
                onChange={handleChange}
                placeholder="+92 300 1234567"
              />
            </div>
            <div className="form-group">
              <label>Customer Type</label>
              <select
                name="p_customer_type"
                value={formData.p_customer_type}
                onChange={handleChange}
              >
                <option>Individual</option>
                <option>Business</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group full-width">
              <label>Address</label>
              <textarea
                name="p_address"
                value={formData.p_address}
                onChange={handleChange}
                placeholder="Enter complete address"
              />
            </div>
          </div>

          <div className="form-row checkbox-row">
            <label>
              <input
                type="checkbox"
                name="p_register"
                checked={formData.p_register === "Y"}
                onChange={handleChange}
              />{" "}
              Registered Taxpayer
            </label>
          </div>

{formData.p_register === "Y" && (
  <div className="form-row">
    <div className="form-group">
      <label>NTN</label>
      <input
        type="text" // free text input
        name="p_ntn"
        value={formData.p_ntn}
        onChange={handleChange}
        placeholder="Enter NTN"
      />
    </div>
    <div className="form-group">
      <label>STRN</label>
      <input
        type="text"
        name="p_stn"
        value={formData.p_stn}
        onChange={handleChange}
        placeholder="Enter STRN"
      />
    </div>
  </div>
)}

          <div className="form-row">
            <div className="form-group">
              <label>Province</label>
              <select
                className="hello"
                name="p_province"
                value={formData.p_province}
                onChange={handleChange}
              >
                <option value="">Select province</option>
                <option>punjab</option>
                <option>Sindh</option>
                <option>KPK</option>
                <option>Balochistan</option>
                <option>Capital Territory</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button className="reset-btn" onClick={handleResetForm}>
              Cancel
            </button>
            <button className="create-btn" onClick={handleSubmit}>
              {isEditMode ? "Update Customer" : "Create Customer"}
            </button>
          </div>
        </div>
      ) : (
        !showForm && (
          <div className="customer-wrapper">
            <div className="customer-header">
              <h2>Customers</h2>
              <p>Manage your customer database</p>
              <button className="add-btn" onClick={handleToggleForm}>
                + Add Customer
              </button>
            </div>

            <div className="stats-boxes">
              <div className="box">
                <span>Total Customers</span>
                <strong>{counts.total}</strong>
              </div>
              <div className="box">
                <span>Registered Customers</span>
                <strong>{counts.registered}</strong>
              </div>
              <div className="box">
                <span>Unregistered Customers</span>
                <strong>{counts.unregistered}</strong>
              </div>
            </div>

            <div className="search-box">
              <input
                type="text"
                placeholder="🔍 Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="customer-table">
              <div className="customer-table-header">
                <h3>Customer Database</h3>
                <div className="filter-actions">
                  <select
                    className="filter-dropdown"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="All">🔍 All</option>
                    <option value="CREATED">🆕 CREATED</option>
                    <option value="APPROVED">✅ APPROVED</option>
                  </select>

                  <button className="approve-btn" onClick={handleApproveSelected}>
                    ✅ Approve Selected
                  </button>

                  <button className="export-btn" onClick={handleExportToExcel}>
                    📊 Export to Excel
                  </button>
                </div>
              </div>

              <table>
                <thead>
                  <tr>
                    <th>
                      <input
                        type="checkbox"
                        ref={selectAllCheckboxRef}
                        onChange={handleSelectAll}
                        checked={filteredCustomers.length > 0 && selectedCustomers.length === filteredCustomers.length}
                      />
                    </th>
                    <th>Customer</th>
                    <th>Contact</th>
                    <th>Registration</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.length > 0 ? (
                    filteredCustomers.map((cust, index) => (
                      <tr key={index}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedCustomers.includes(cust.customer_id)}
                            onChange={(e) => {
                              e.stopPropagation();
                              const checked = e.target.checked;
                              setSelectedCustomers((prev) =>
                                checked
                                  ? [...prev, cust.customer_id]
                                  : prev.filter((id) => id !== cust.customer_id)
                              );
                            }}
                          />
                        </td>
                        <td>
                          <strong>{cust.customer_name}</strong>
                          <br />
                          {cust.address}
                        </td>
                        <td>
                          📧 {cust.email || "-"}
                          <br />
                          📞 {cust.mobile_no || "-"}
                        </td>
                        <td>
                          NTN: {cust.ntn || "-"}
                          <br />
                          STRN: {cust.stn || "-"}
                        </td>
                        <td className="what">{cust.register === "Y" ? "Registered" : "Unregistered"}</td>
                        <td>{cust.province || "-"}</td>
                        <td>{cust.status || "-"}</td>
                        <td className="actions">
                          <i
                            className="fas fa-edit"
                            style={{ color: "#007bff", cursor: "pointer", marginRight: "12px" }}
                            title="Edit"
                            onClick={() => handleEditCustomer(cust.customer_id)}
                          ></i>
                          <i
                            className="fas fa-trash"
                            style={{ color: "red", cursor: "pointer" }}
                            title="Delete"
                            onClick={() => handleDeleteCustomer(cust.customer_id)}
                          ></i>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8">No customers found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default CustomerManager;