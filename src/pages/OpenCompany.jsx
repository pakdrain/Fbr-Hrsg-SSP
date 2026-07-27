import React, { useState, useEffect } from "react";
import "../style/OpenCompany.css";

const OpenCompany = () => {
  const [formData, setFormData] = useState({
    companyName: "",
    address: "",
    phoneNo: "",
    faxNo: "",
    uan: "",
    email: "",
    city: "",
      province: "", // ✅ Added

    ntn: "",
    stn: "",
    logo: null,
  });

  const [editingIndex, setEditingIndex] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const response = await fetch("/api/company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 1 }),
      });

      const result = await response.json();
      if (result.status === "success" && Array.isArray(result.data)) {
        setCompanies(result.data);
      } else {
        setCompanies([]);
        console.warn("Unexpected response format:", result);
      }
    } catch (error) {
      console.error("Error fetching companies:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "logo") {
      setFormData({ ...formData, logo: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const requestBody = {
      p_operation: editingIndex !== null ? 3 : 2, // 3 for update, 2 for insert
      p_company_name: formData.companyName,
      p_address: formData.address,
      p_phone_no: formData.phoneNo,
      p_fax_no: formData.faxNo,
      p_uan: formData.uan,
      p_email: formData.email,
p_city: formData.province, // ✅ Save selected province as p_city
      p_logo: null,
      p_ntn: formData.ntn,
      p_stn: formData.stn,
      p_created_by: "admin",
      p_created_date: null,
    };

    if (editingIndex !== null) {
      requestBody.p_company_id = companies[editingIndex].company_id;
    }

    try {
      const response = await fetch("/api/company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();
      alert("Company saved successfully!");
      setShowForm(false);
      setEditingIndex(null);
      fetchCompanies();
    } catch (error) {
      console.error("Error saving company:", error);
      alert("Failed to save company.");
    }
  };

  const handleEdit = async (company, index) => {
    try {
      const response = await fetch("/api/company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 5, p_company_id: company.company_id }),
      });

      const result = await response.json();

      if (result.status === "success" && result.data) {
        const data = result.data;

        setFormData({
          companyName: data.company_name || "",
          address: data.address || "",
          phoneNo: data.phone_no || "",
          faxNo: data.fax_no || "",
          uan: data.uan || "",
          email: data.email || "",
province: data.city || "", // ✅ Preload province from p_city
          ntn: data.ntn || "",
          stn: data.stn || "",
          logo: null,
        });

        setEditingIndex(index);
        setShowForm(true);
      } else {
        alert("Failed to fetch company details.");
      }
    } catch (error) {
      console.error("Error fetching company by ID:", error);
      alert("Error fetching company details.");
    }
  };

  return (
    <div className="company-page">
      {/* Topbar */}
      {/* <div className="topbar-wrapper">
        <div className="topbar-company">
          <div className="branding">
            <span className="title">FBR Invoice System ✨</span>
            <span className="subtitle">Pakistan Tax Compliance Portal</span>
          </div>
          <div className="topbar-right">
            <span className="ntn-box">NTN: 1232122-8</span>
            <div className="profile">
              <div className="avatar">👤</div>
              <span>Muhammad Tayyab 👑</span>
            </div>
          </div>
        </div>
      </div> */}

      {/* Add Button */}
      {/* {!showForm && (
        <div className="add-btn-wrapper">
          <button className="add-company-btn" onClick={() => setShowForm(true)}>
            ➕ Add Company
          </button>
        </div>
      )} */}

      {/* Company Form */}
      {showForm && (
        <form className="company-form" onSubmit={handleSubmit}>
          <div className="company-card">
            <div className="form-row">
              <div className="form-group">
                <label>Company</label>
                <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Address</label>
                <input type="text" name="address" value={formData.address} onChange={handleChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Phone No</label>
                <input type="text" name="phoneNo" value={formData.phoneNo} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Fax No</label>
                <input type="text" name="faxNo" value={formData.faxNo} onChange={handleChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>UAN</label>
                <input type="text" name="uan" value={formData.uan} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} />
              </div>
            </div>
            <div className="form-row">
<div className="form-group">
  <label>Province</label>
  <select
    name="province"
    value={formData.province}
    onChange={handleChange}
  >
    <option value="">Select Province</option>
    <option value="punjab">punjab</option>
    <option value="Sindh">Sindh</option>
    <option value="Balochistan">Balochistan</option>
    <option value="Khyber Pakhtunkhwa">Khyber Pakhtunkhwa</option>
        <option value="Capital Territory">Capital Territory</option>


        
  </select>
  </div>

              <div className="form-group">
                <label>NTN#</label>
                <input type="text" name="ntn" value={formData.ntn} onChange={handleChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>STN#</label>
                <input type="text" name="stn" value={formData.stn} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Logo</label>
                <input type="file" name="logo" onChange={handleChange} />
              </div>
            </div>
            <div className="submit-wrapper">
              <button type="submit" className="save-btn">
                {editingIndex !== null ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Company Table */}
      {!showForm && (
        <div className="company-table-wrapper">
          <table className="company-table">
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Address</th>
                <th>Phone</th>
                <th>Fax</th>
                <th>UAN</th>
                <th>Email</th>
                <th>Province</th>
                <th>NTN</th>
                <th>STN</th>
                <th>Logo</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {companies.length > 0 ? (
                companies.map((company, index) => (
                  <tr key={index}>
                    <td>{company.company_name}</td>
                    <td>{company.address}</td>
                    <td>{company.phone_no}</td>
                    <td>{company.fax_no}</td>
                    <td>{company.uan}</td>
                    <td>{company.email}</td>
                    <td>{company.city}</td>
                    <td>{company.ntn}</td>
                    <td>{company.stn}</td>
                    <td>
                      {company.logo ? (
                        <img
                          src={company.logo}
                          alt="Logo"
                          style={{
                            width: "50px",
                            height: "50px",
                            objectFit: "cover",
                            borderRadius: "6px",
                            border: "1px solid #ccc",
                          }}
                        />
                      ) : (
                        <span>No Logo</span>
                      )}
                    </td>
                    <td>
                      <button className="edit-btn" onClick={() => handleEdit(company, index)}>
                        ✏️ Edit
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="11">No companies found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default OpenCompany;
