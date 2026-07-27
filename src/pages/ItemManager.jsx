import React, { useState, useEffect } from "react";
import Select from "react-select";
import "../style/ItemManager.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ItemManager = () => {
  const [showForm, setShowForm] = useState(false);
  const [items, setItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [barcodeOptions, setBarcodeOptions] = useState([]);
const [selectedBarcode, setSelectedBarcode] = useState(null);

  const [scenarioOptions, setScenarioOptions] = useState([]);
const [selectedScenario, setSelectedScenario] = useState(null);

  const [hsCodeOptions, setHsCodeOptions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [subCategoryOptions, setSubCategoryOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedHSCode, setSelectedHSCode] = useState(null);

const [selectedCategory, setSelectedCategory] = useState(null);
const [selectedSubCategory, setSelectedSubCategory] = useState(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 1 }),
      });
      const result = await res.json();
      const data = result.status === "success" && result.data
        ? Array.isArray(result.data) ? result.data : [result.data]
        : [];
      setItems(data);
    } catch (e) {
      console.error("Error fetching items:", e);
      setItems([]);
      toast.error("Error fetching items.");
    } finally {
      setLoading(false);
    }
  };

  const fetchHsCodes = async () => {
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 6 }),
      });
      const result = await res.json();
      console.log("HS Code Data:", result.data);
      const options = result.status === "success" && result.data
        ? Array.isArray(result.data) ? result.data.filter(hs => hs.hs_code) : []
        : [];
      setHsCodeOptions(options);
    } catch (e) {
      console.error("Error fetching HS Codes:", e);
      setHsCodeOptions([]);
    }
  };

const fetchScenarioItems = async () => {
  try {
    const res = await fetch("/api/scenario", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ p_operation: 1 }),
    });

    const result = await res.json();
    if (result.status === "success" && result.data) {
      const data = Array.isArray(result.data) ? result.data : [result.data];
      const dropdownOptions = data
        .filter(item => item.scenario_item_no)
        .map(item => ({
          value: item.scenario_item_no,
          label: item.scenario_item_no
        }));
      setScenarioOptions(dropdownOptions);
    }
  } catch (error) {
    console.error("Error fetching scenario items:", error);
    setScenarioOptions([]);
  }
};




  const fetchFBRTypes = async () => {
    try {
      const res = await fetch("/api/fbr_types", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 1 }),
      });
      const result = await res.json();
      if (result.status === "success" && result.data) {
        const data = Array.isArray(result.data) ? result.data : [result.data];
        const uniqueScenarios = [...new Set(data.map(d => d.scenario).filter(Boolean))];
        const uniqueSaleTypes = [...new Set(data.map(d => d.sale_type).filter(Boolean))];
        setSubCategoryOptions(uniqueScenarios);
        setCategoryOptions(uniqueSaleTypes);
      }
    } catch (e) {
      console.error("Error fetching FBR types:", e);
      setSubCategoryOptions([]);
      setCategoryOptions([]);
    }
  };

useEffect(() => {
  fetchItems();
  fetchHsCodes();
  fetchFBRTypes();
    fetchItemSrNos();

  fetchScenarioItems();
}, []);
  useEffect(() => {
    if (editingItem?.hs_code && hsCodeOptions.length > 0) {
      const matched = hsCodeOptions.find(
        (hs) => hs.hs_code === editingItem.hs_code
      );
      if (matched) {
        setSelectedHSCode({
          value: matched.hs_code,
          label: `${matched.hs_code}${matched.description ? ` - ${matched.description}` : ""}`,
        });
      }
    }
  }, [editingItem, hsCodeOptions]);

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowForm(true);
  };






  const fetchItemSrNos = async () => {
  try {
    const res = await fetch("/api/item-sr-no", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ p_operation: 1 }),
    });
    const result = await res.json();
    const data = result.status === "success" && result.data
      ? Array.isArray(result.data) ? result.data : [result.data]
      : [];
    const options = data
      .filter(item => item.item_sr_no)
      .map(item => ({
        value: item.item_sr_no,
        label: item.item_sr_no,
      }));
    setBarcodeOptions(options);
  } catch (error) {
    console.error("Error fetching item_sr_no:", error);
    setBarcodeOptions([]);
  }
};




useEffect(() => {
  if (editingItem?.barcode && barcodeOptions.length > 0) {
    const matched = barcodeOptions.find(
      (item) => item.value === editingItem.barcode
    );
    if (matched) setSelectedBarcode(matched);
  }
}, [editingItem, barcodeOptions]);








  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 4, p_item_id: id }),
      });
      const result = await res.json();
      if (result.status === "success") {
        toast.success("Item deleted successfully!");
      } else {
        toast.error("Deletion failed.");
      }
      fetchItems();
    } catch (e) {
      console.error("Error deleting:", e);
      toast.error("Error occurred while deleting.");
    }
  };
const handleSubmit = async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);

  // Validate required HS Code and Category only
  if (!selectedHSCode) {
    toast.error("Please select HS Code");
    return;
  }

  if (!selectedCategory) {
    toast.error("Please select Category");
    return;
  }

  const payload = {
    p_operation: editingItem ? 3 : 2,
    p_item_id: editingItem?.item_id,
    p_item_code: fd.get("p_item_code"),
    p_item_name: fd.get("p_item_name"),
    p_item_desc: fd.get("p_item_desc"),
    p_category: selectedCategory?.value || "",
    p_sub_category: selectedSubCategory?.value || "",
    p_unit_of_measure: fd.get("p_unit_of_measure"),
    p_hs_code: selectedHSCode?.value || "",
    p_barcode: selectedBarcode?.value || "",
    p_is_active: fd.get("p_is_active") ? "Y" : "N",
    p_sales_tax_applicable: fd.get("p_sales_tax_applicable") ? "Y" : "N",
    p_standard_sales_tax_rate: parseFloat(fd.get("p_standard_sales_tax_rate")) || 0,
    p_reduced_sales_tax_rate: parseFloat(fd.get("p_reduced_sales_tax_rate") || 0),
    p_is_exempted: fd.get("p_is_exempted") ? "Y" : "N",
    p_is_zero_rated: fd.get("p_is_zero_rated") ? "Y" : "N",
    p_is_fed_applicable: fd.get("p_is_fed_applicable") ? "Y" : "N",
    p_sro_reference: selectedScenario?.value || "",
    p_is_tax_inclusive_price: fd.get("p_is_tax_inclusive_price") ? "Y" : "N",
    p_cost_price: parseFloat(fd.get("p_cost_price")) || 0,
    p_selling_price: parseFloat(fd.get("p_selling_price")) || 0,
    p_wholesale_price: parseFloat(fd.get("p_wholesale_price")) || 0,
    p_retail_price: parseFloat(fd.get("p_retail_price")) || 0,
    p_min_order_qty: parseInt(fd.get("p_min_order_qty")) || 0,
    p_is_fbr_api_linked: fd.get("p_is_fbr_api_linked") ? "Y" : "N",
    p_inclu_in_fed_retyrn: fd.get("p_inclu_in_fed_retyrn") ? "Y" : "N",
    p_enable_real_time_trans: fd.get("p_enable_real_time_trans") ? "Y" : "N",
    p_linked_in_str: fd.get("p_linked_in_str") ? "Y" : "N",
    p_wht_applicable: fd.get("p_wht_applicable") ? "Y" : "N",
    p_qr_code_gen_needed: fd.get("p_qr_code_gen_needed") ? "Y" : "N",
    p_last_updated_by: "admin",
    p_last_update_date: new Date().toISOString().slice(0, 10),
  };

  try {
    const res = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    if (result.status === "success") {
      toast.success(`Item ${editingItem ? "updated" : "created"} successfully!`);
    } else {
      toast.error("Failed to save item.");
    }
    setShowForm(false);
    setEditingItem(null);
    setSelectedHSCode(null);
    fetchItems();
  } catch (e) {
    console.error("Error saving:", e);
    toast.error("Save error.");
  }
};





  const filteredItems = items.filter((item) =>
    (item.item_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.item_code || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.category || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.hs_code || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const hsCodeSelectOptions = hsCodeOptions.map((hs) => ({
    value: hs.hs_code,
    label: `${hs.hs_code}${hs.description ? ` - ${hs.description}` : ""}`,
  }));



  const categorySelectOptions = categoryOptions.map((ct) => ({
  value: ct,
  label: ct,
}));

const subCategorySelectOptions = subCategoryOptions.map((sc) => ({
  value: sc,
  label: sc,
}));


useEffect(() => {
  if (editingItem?.category && categoryOptions.length > 0) {
    setSelectedCategory({
      value: editingItem.category,
      label: editingItem.category,
    });
  }
  if (editingItem?.sub_category && subCategoryOptions.length > 0) {
    setSelectedSubCategory({
      value: editingItem.sub_category,
      label: editingItem.sub_category,
    });
  }
  if (editingItem?.sro_reference && scenarioOptions.length > 0) {
    setSelectedScenario({
      value: editingItem.sro_reference,
      label: editingItem.sro_reference,
    });
  }
}, [editingItem, categoryOptions, subCategoryOptions, scenarioOptions]);

  return (
    <div className="main-wrapper">
      <ToastContainer position="top-right" autoClose={5000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="light" />
      {loading ? (
        <div style={{ padding: "40px", textAlign: "center" }}>
          <h3>⏳ Loading items...</h3>
        </div>
      ) : (
        <>
          <div className="item-wrapper">
            {!showForm ? (
              <div className="item-card">
                <div className="item-header">
                  <h2>📦 Items Management</h2>
                  <button
                    className="add-btn"
                    onClick={() => {
                      setEditingItem(null);
                      setShowForm(true);
                    }}
                  >
                    + Add New Item
                  </button>
                </div>
                <div className="search-row">
                  <input
                    type="text"
                    placeholder="🔍 Search items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <span>{filteredItems.length} items</span>
                </div>
                <div className="item-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>HS Code</th>
                        <th>Category</th>
{/*                         <th>Unit</th> */}
{/*                         <th>Selling Price</th> */}
{/*                         <th>Status</th> */}
                        <th>ST</th>
{/*                         <th>FED</th> */}
{/*                         <th>Date</th> */}
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredItems.length > 0 ? (
                        filteredItems.map((item, i) => (
                          <tr key={i}>
                            <td>
                              <strong>{item.item_name || "Unnamed"}</strong>
                              <br />
                              Code: {item.item_code || "-"}
                            </td>
                            <td>{item.hs_code || "-"}</td>
                            <td>{item.category || "-"}</td>
{/*                             <td>{item.unit_of_measure || "-"}</td> */}
{/*                             <td className="price">
                              {item.selling_price || "0"}
                            </td> */}
{/*                             <td>
                              <span
                                className={
                                  item.is_active === "Y"
                                    ? "status active"
                                    : "status inactive"
                                }
                              >
                                {item.is_active === "Y" ? "Active" : "Inactive"}
                              </span>
                            </td> */}
                            <td>
                              <span className="tag st">
                                ST {item.standard_sales_tax_rate || 0}%
                              </span>
                            </td>
{/*                             <td>
                              {item.is_fed_applicable === "Y" ? (
                                <span className="tag fed">FED</span>
                              ) : (
                                "-"
                              )}
                            </td> */}
{/*                             <td>
                              {item.creation_date
                                ? item.creation_date.slice(0, 10)
                                : "-"}
                            </td> */}
                            <td>
                              <button
                                onClick={() => handleEdit(item)}
                                className="edit-btn"
                                title="Edit Item"
                              >
                                🛠
                              </button>
                              <button
                                onClick={() => handleDelete(item.item_id)}
                                className="delete-btn"
                                title="Delete Item"
                                style={{ marginLeft: "6px" }}
                              >
                                🗑
                              </button>
                          </td>
                        </tr>
                      ))
                      ) : (
                        <tr>
                          <td colSpan="10">🚫 No items found.</td>
                        </tr>
                      )}
                  </tbody>
                </table>
              </div>
          </div>
            ) : (
          <form onSubmit={handleSubmit} className="item-form">
            <h3>{editingItem ? "📝 Edit Item" : "📝 Create New Item"}</h3>
            <div className="form-scroll">
              <div className="formmm-box">
                <h4>🔍 General Information</h4>
                <div className="form-grid">
                  <label>
                    Item Code *
                    <input type="text" name="p_item_code" defaultValue={editingItem?.item_code || ""}  />
                  </label>
                  <label>
                    Item Name *
                    <input type="text" name="p_item_name" defaultValue={editingItem?.item_name || ""}  />
                  </label>
{/*                  <label className="full-width">
                    Item Description
                    <textarea name="p_item_desc" defaultValue={editingItem?.item_desc || ""} />
                  </label> */}

{/*                   <label>
                    Unit of Measure *
                    <select name="p_unit_of_measure" defaultValue={editingItem?.unit_of_measure || "PCS"}>
                      <option>PCS</option>
                                            <option>KG</option>

                      <option>LTR</option>
                      <option>MT</option>
                      <option>GM</option>
                      <option>ML</option>
                      <option>CM</option>
                                            <option>M</option>
                                                                                        <option>Numbers, pieces, units</option>



                    </select>
                  </label> */}


                  <label>
                    Standard Sales Tax Rate (%)
                    <input type="number" name="p_standard_sales_tax_rate" defaultValue={editingItem?.standard_sales_tax_rate || ""} step="0.01" />
                  </label>

                </div>
              </div>

              {/* Tax Information */}
              <div className="formmm-box">
                <h4>💸 Tax Information</h4>
                <div className="form-grid">
{/*                   <label>
                    Sales Tax Applicable
                    <input type="checkbox" name="p_sales_tax_applicable" defaultChecked={editingItem ? editingItem.sales_tax_applicable === "Y" : true} />
                  </label> */}


                  <label className="full-width">
  Serial Item no 
  <Select
    name="p_barcode"
    options={barcodeOptions}
    value={selectedBarcode}
    onChange={(option) => setSelectedBarcode(option)}
    placeholder="Select Item SRO No"
    isSearchable
  />
</label>

<label>
  HS Code *
  <Select
    name="p_hs_code"
    options={hsCodeSelectOptions}
    defaultValue={
      editingItem?.hs_code
        ? hsCodeSelectOptions.find(opt => opt.value === editingItem.hs_code)
        : null
    }
    onChange={(selectedOption) => setSelectedHSCode(selectedOption)}
    placeholder="Select HS Code"
    isSearchable
    required
  />
</label>


<label>
  Category
  <Select
    name="p_category"
    options={categorySelectOptions}
    value={selectedCategory}
    onChange={(selectedOption) => setSelectedCategory(selectedOption)}
    placeholder="Select Sale Type"
    isSearchable
    required
  />
</label>
<label>
  Sub-category
  <Select
    name="p_sub_category"
    options={subCategorySelectOptions}
    value={selectedSubCategory}
    onChange={(selectedOption) => setSelectedSubCategory(selectedOption)}
    placeholder="Select Scenario"
    isSearchable
  />
</label>

<label className="full-width">
  SRO NO/Schedule No
  <Select
    name="p_sro_reference"
    options={scenarioOptions}
    value={selectedScenario}
    onChange={(option) => setSelectedScenario(option)}
    placeholder="Select SRO Reference"
    isSearchable
  />
</label>
{/* 
                  <label>
                    Tax Inclusive Price
                    <input type="checkbox" name="p_is_tax_inclusive_price" defaultChecked={editingItem?.is_tax_inclusive_price === "Y"} />
                  </label> */}
                </div>
              </div>

{/*               <div className="formmm-box">
                <h4>💰 Pricing Information</h4>
                <div className="form-grid">
                  <label>
                    Cost Price ()
                    <input type="number" name="p_cost_price" defaultValue={editingItem?.cost_price || "100"} step="0.01" />
                  </label>
                  <label>
                    Selling Price () *
                    <input type="number" name="p_selling_price" defaultValue={editingItem?.selling_price || "150"} step="0.01"  />
                  </label>
                  <label>
                    Wholesale Price ()
                    <input type="number" name="p_wholesale_price" defaultValue={editingItem?.wholesale_price || "130"} step="0.01" />
                  </label>
                  <label>
                    Retail Price ()
                    <input type="number" name="p_retail_price" defaultValue={editingItem?.retail_price || "150"} step="0.01" />
                  </label>
                  <label className="full-width">
                    Minimum Order Quantity
                    <input type="number" name="p_min_order_qty" defaultValue={editingItem?.min_order_qty || "1"} />
                  </label>
                </div>
              </div> */}
            </div>

            <div style={{ marginTop: "30px", textAlign: "right" }}>
              <button className="add-btn" type="submit">✅ {editingItem ? "Update Item" : "Create Item"}</button>
            </div>
          </form>               )}
          </div>
        </>
      )}
    </div>
  );
};

export default ItemManager;