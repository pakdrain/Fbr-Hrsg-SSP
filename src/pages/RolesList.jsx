import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import '../style/Role.css';

const RolesList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewRoleForm, setShowNewRoleForm] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [roles, setRoles] = useState([]);
  const [roleName, setRoleName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Updated module list with correct keys
  const moduleList = [
    { name: 'Dashboard', key: 'dashboard' },
    { name: 'Company', key: 'company' },
    { name: 'Buyers', key: 'buyers' },
    { name: 'Brokers', key: 'brokers' },
    { name: 'Brokers Summary', key: 'brokers_summary' },
    { name: 'Items', key: 'items' },
    { name: 'New Invoices', key: 'new_invoices' },
    { name: 'Users', key: 'users' },
    { name: 'Roles', key: 'roles' },
    { name: 'All Invoices', key: 'all_invoices' },
    { name: 'FBR Invoices', key: 'fbr_invoices' },
    { name: 'Send To FBR', key: 'send_to_fbr' },
    { name: 'Settings', key: 'settings' },
    { name: 'Excel Import Invoice', key: 'excel_import_invoice' },
    { name: 'Approve FBR', key: 'approve_fbr' },
    { name: 'Send FBR Invoices', key: 'send_fbr_invoices' },
    { name: 'All Inv App (buttons)', key: 'all_inv_app' },
    { name: 'All Inv Del (buttons)', key: 'all_inv_del' },
    { name: 'Exc All Inv App (buttons)', key: 'exc_all_inv_app' },
    { name: 'Exc All Inv Del (buttons)', key: 'exc_all_inv_del' },
  ];

  const initialPermissions = moduleList.reduce((acc, module) => {
    acc[module.key] = false;
    return acc;
  }, {});

  const [modulePermissions, setModulePermissions] = useState(initialPermissions);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_operation: 1 })
      });

      const data = await response.json();
      if (Array.isArray(data.data)) {
        setRoles(data.data);
      } else {
        setRoles([]);
      }
    } catch (err) {
      setError('Failed to fetch roles.');
    } finally {
      setLoading(false);
    }
  };

  const handleAllSelect = (key) => {
    setModulePermissions(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleEditClick = async (roleId) => {
    try {
      const response = await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          p_operation: 5,
          p_role_id: roleId
        })
      });

      const data = await response.json();

      if (data?.status === "success" && data?.code === 1 && data?.data) {
        const roleData = data.data;
        setSelectedRoleId(roleData.role_id);
        setRoleName(roleData.role_name);

        const newPermissions = {};
        moduleList.forEach(module => {
          newPermissions[module.key] = roleData[module.key] === 'Y';
        });

        setModulePermissions(newPermissions);
        setShowNewRoleForm(true);
      } else {
        alert('Failed to fetch role details for editing.');
      }
    } catch (error) {
      console.error('Edit fetch error:', error);
      alert('Error occurred while fetching role details.');
    }
  };

  const handleDeleteClick = async (roleId) => {
    if (!window.confirm('Are you sure you want to delete this role?')) return;

    try {
      await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_operation: 4, p_role_id: roleId })
      });

      alert('Role deleted successfully!');
      fetchRoles();
    } catch (err) {
      console.error('Delete error:', err);
      alert('Error occurred while deleting role.');
    }
  };

  const handleSaveRole = async () => {
    if (!roleName) {
      alert('Please enter the role name.');
      return;
    }

    const permissions = moduleList.reduce((acc, module) => {
      acc[`p_${module.key}`] = modulePermissions[module.key] ? 'Y' : 'N';
      return acc;
    }, {});

    const payload = {
      p_operation: selectedRoleId ? 3 : 2, // Corrected operations
      p_role_name: roleName,
      p_role_descp: `${roleName} role`,
      ...permissions,
      p_created_by: "admin",
      ...(selectedRoleId && { p_role_id: selectedRoleId })
    };

    try {
      const response = await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result?.status === "success" && result?.code === 1) {
        alert('Role saved successfully!');
        setShowNewRoleForm(false);
        setRoleName('');
        setSelectedRoleId(null);
        setModulePermissions(initialPermissions);
        fetchRoles();
      } else {
        alert('Failed to save role: ' + (result?.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Save error:', error);
      alert('Error occurred while saving role.');
    }
  };

  const filteredRoles = roles.filter(role =>
    role.role_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="roles-container">
      <div className="area-card">
        <div className="controls">
          <button
            className="new-role-btn"
            onClick={() => {
              setShowNewRoleForm(true);
              setSelectedRoleId(null);
              setRoleName('');
              setModulePermissions(initialPermissions);
            }}
          >
            + New Role
          </button>
          <div className="search-box">
            <input
              className="pendisiri"
              type="text"
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button className="search-btn">Search</button>
          </div>
        </div>

        {loading ? (
          <p style={{ padding: '20px' }}>Loading...</p>
        ) : error ? (
          <p style={{ color: 'red', padding: '20px' }}>{error}</p>
        ) : showNewRoleForm ? (
          <div className="new-role-form">
            <h3 style={{ marginTop: '10px' }}>Enter Role Name</h3>
            <table className="user-details-table">
              <thead>
                <tr>
                  <th>Sr</th>
                  <th>Role Name</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>1</td>
                  <td>
                    <input
                      type="text"
                      placeholder="Enter Role Name"
                      className="input-field"
                      value={roleName}
                      onChange={(e) => setRoleName(e.target.value)}
                    />
                  </td>
                </tr>
              </tbody>
            </table>

            <table className="roles-table" style={{ marginTop: '20px' }}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Modules</th>
                  <th>All Select</th>
                </tr>
              </thead>
              <tbody>
                {moduleList.map((module, idx) => {
                  const isApprove = module.key.includes("app");
                  const isDelete = module.key.includes("del");

                  return (
                    <tr key={module.key}>
                      <td>{idx + 1}</td>
                      <td style={{ color: isApprove ? "green" : isDelete ? "red" : "inherit" }}>
                        {module.name}
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={modulePermissions[module.key] || false}
                          onChange={() => handleAllSelect(module.key)}
                          style={{
                            accentColor: isApprove ? "green" : isDelete ? "red" : "#00bcd4",
                            cursor: "pointer",
                          }}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="role-form-actions">
              <button className="action-btn" onClick={handleSaveRole}>
                {selectedRoleId ? 'Update' : 'Save'}
              </button>
              <button
                className="cancel-role-btn"
                onClick={() => {
                  setShowNewRoleForm(false);
                  setSelectedRoleId(null);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <table className="roles-table">
            <thead>
              <tr>
                <th>Sr#</th>
                <th>Role Id</th>
                <th>Role Name</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRoles.map((role, index) => (
                <tr key={role.role_id}>
                  <td>{index + 1}</td>
                  <td>{role.role_id}</td>
                  <td>{role.role_name}</td>
                  <td>
                    <FaEdit
                      color="#00bcd4"
                      style={{ cursor: 'pointer', marginRight: '10px' }}
                      onClick={() => handleEditClick(role.role_id)}
                    />
                    <FaTrash
                      color="red"
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleDeleteClick(role.role_id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default RolesList;
