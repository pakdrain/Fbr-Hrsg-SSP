import React, { useEffect, useRef, useState } from 'react';
import { FaEdit, FaPlus, FaTrash } from 'react-icons/fa';
import '../style/UserList.css';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);

  const [newUser, setNewUser] = useState({
    user_name: '',
    password: '',
    email: '',
    full_name: '',
    ntn: '',
    strn: '',
    is_active: false,
    role_id: '',
    role_name: ''
  });

  const profileRef = useRef(null);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await fetch('/api/roles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ p_operation: 1 })
        });

        const data = await response.json();

        if (data.status === 'success' && Array.isArray(data.data)) {
          const rolesData = data.data.map(role => ({
            role_id: role.role_id,
            role_name: role.role_name
          }));
          setRoles(rolesData);
        } else {
          console.error('Failed to fetch roles:', data.message);
        }
      } catch (error) {
        console.error('Error fetching roles:', error);
      }
    };

    const fetchUsers = async () => {
      try {
        const response = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ p_operation: 1 })
        });

        const result = await response.json();

        if (result.status === 'success' && Array.isArray(result.data)) {
          const formattedUsers = result.data.map(user => ({
            user_id: user.user_id,
            user_name: user.username,
            password: user.password, // 🟢 Assumes the API returns the password
            email: user.email,
            full_name: user.full_name,
            ntn: user.ntn,
            strn: user.strn,
            is_active: user.is_active,
            status: user.is_active ? 'Active' : 'Inactive',
            role_id: user.role_id
          }));
          setUsers(formattedUsers);
        } else {
          console.error('Failed to fetch users:', result.message);
        }
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    fetchRoles();
    fetchUsers();
  }, []);

  const handleSaveUser = async () => {
    let payload;

    if (editingUserId) {
      // 🟢 UPDATE USER
      payload = {
        p_operation: 3,
        p_user_id: editingUserId,
        p_username: newUser.user_name,
        p_email: newUser.email,
        p_password: newUser.password, // 🟢 Password is now included in the update payload
        p_is_active: newUser.is_active,
        p_full_name: newUser.full_name,
        p_ntn: newUser.ntn,
        p_strn: newUser.strn,
        p_role_id: parseInt(newUser.role_id)
      };
    } else {
      // 🟢 ADD USER
      payload = {
        p_operation: 2,
        p_username: newUser.user_name,
        p_password: newUser.password,
        p_email: newUser.email,
        p_full_name: newUser.full_name,
        p_ntn: newUser.ntn,
        p_strn: newUser.strn,
        p_role_id: parseInt(newUser.role_id),
        p_is_active: newUser.is_active
      };
    }

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.status === 'success') {
        if (editingUserId) {
          setUsers(prev =>
            prev.map(user =>
              user.user_id === editingUserId
                ? {
                    ...user,
                    user_name: newUser.user_name,
                    password: newUser.password, // 🟢 Update the password in local state
                    email: newUser.email,
                    full_name: newUser.full_name,
                    ntn: newUser.ntn,
                    strn: newUser.strn,
                    is_active: newUser.is_active,
                    status: newUser.is_active ? 'Active' : 'Inactive',
                    role_id: newUser.role_id
                  }
                : user
            )
          );
        } else {
          const addedUser = {
            user_id: Date.now(),
            user_name: newUser.user_name,
            password: newUser.password, // 🟢 Add the password for the new user
            email: newUser.email,
            full_name: newUser.full_name,
            ntn: newUser.ntn,
            strn: newUser.strn,
            is_active: newUser.is_active,
            status: newUser.is_active ? 'Active' : 'Inactive',
            role_id: newUser.role_id
          };
          setUsers(prev => [...prev, addedUser]);
        }
        setShowModal(false);
      } else {
        alert('Failed: ' + result.message);
      }
    } catch (error) {
      console.error('Error saving/updating user:', error);
      alert('API error');
    }

    // Reset form after save
    setNewUser({
      user_name: '',
      password: '',
      email: '',
      full_name: '',
      ntn: '',
      strn: '',
      is_active: false,
      role_id: '',
      role_name: ''
    });
    setEditingUserId(null);
  };

  const handleEditUser = (user) => {
    setNewUser({
      user_name: user.user_name,
      password: user.password || '', // 🟢 This line shows the password from the fetched data
      email: user.email,
      full_name: user.full_name,
      ntn: user.ntn,
      strn: user.strn,
      is_active: user.is_active,
      role_id: user.role_id,
      role_name: roles.find(role => role.role_id === user.role_id)?.role_name || ''
    });
    setEditingUserId(user.user_id);
    setShowModal(true);
  };

  // 🔴 DELETE USER FUNCTION
// 🟢 DELETE USER FUNCTION with proper confirmation handling
const handleDeleteUser = async (userId) => {
    // Show confirmation dialog. If the user clicks "Cancel",
    // the function will stop here and nothing else will happen.
    const confirmDelete = window.confirm("Are you sure you want to delete this user?");
    if (!confirmDelete) {
        // Log a message for clarity, but don't show an error to the user
        // as they intentionally canceled the action.
        console.log("User canceled the delete action.");
        return; // Exit the function
    }

    try {
        // Only make the API call if the user confirmed.
        const response = await fetch('/api/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                p_operation: 4,
                p_user_id: userId
            })
        });

        const result = await response.json();

        // Check if the API operation was successful.
        if (result.status === 'success') {
            // Update the UI by removing the user from the state.
            setUsers(prev => prev.filter(user => user.user_id !== userId));
            // Show a success message.
            alert("User deleted successfully ✅");
        } else {
            // If the API call returned a 'failed' status, show a specific error message.
            alert('Failed to delete: ' + result.message);
        }
    } catch (error) {
        // This block handles network errors or issues with the fetch request itself.
        console.error('Error deleting user:', error);
        alert('An API error occurred. Please try again later.');
    }
};


  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const filteredUsers = users.filter(user =>
    Object.values(user).some(val =>
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <div className="userlist-container">
      <main>
        <div className="userlist-card">
          <div className="header-section">
            <h2>User List</h2>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                className="search-input"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button
                className="add-btn"
                onClick={() => {
                  setEditingUserId(null);
                  setNewUser({
                    user_name: '',
                    password: '',
                    email: '',
                    full_name: '',
                    ntn: '',
                    strn: '',
                    is_active: false,
                    role_id: '',
                    role_name: ''
                  });
                  setShowModal(true);
                }}
              >
                <FaPlus /> Add User
              </button>
            </div>
          </div>

          <table className="user-table">
            <thead>
              <tr>
                <th>Serial</th>
                <th>User Name</th>
                <th>Status</th>
                <th>Role Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>{user.user_name}</td>
                    <td>{user.status}</td>
                    <td>{roles.find(r => r.role_id === user.role_id)?.role_name || 'N/A'}</td>
                    <td>
                      <FaEdit
                        className="action-icon edit"
                        title="Edit"
                        onClick={() => handleEditUser(user)}
                      />
                      <FaTrash
                        className="action-icon delete"
                        title="Delete"
                        onClick={() => handleDeleteUser(user.user_id)}
                        style={{ marginLeft: '10px', color: 'red', cursor: 'pointer' }}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center' }}>
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>{editingUserId ? 'Edit User' : 'Add New User'}</h3>

            <label>
              Username
              <input
                type="text"
                value={newUser.user_name}
                onChange={(e) => setNewUser({ ...newUser, user_name: e.target.value })}
              />
            </label>

            <label>
              Password
              <input
                type="text" // 🟢 Changed to type="text" to display the password
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              />
            </label>

            <label>
              {newUser.is_active ? 'Active' : 'Inactive'}
              <div className="toggle-wrapper">
                <input
                  type="checkbox"
                  checked={newUser.is_active}
                  onChange={(e) =>
                    setNewUser({ ...newUser, is_active: e.target.checked })
                  }
                />
                <span className="switch" />
              </div>
            </label>

            <label>
              Role Name
              <select
                value={newUser.role_id}
                onChange={(e) => {
                  const selected = roles.find(r => r.role_id === parseInt(e.target.value));
                  if (selected) {
                    setNewUser({
                      ...newUser,
                      role_id: selected.role_id,
                      role_name: selected.role_name
                    });
                  }
                }}
              >
                <option value="">Select Role</option>
                {roles.map((role) => (
                  <option key={role.role_id} value={role.role_id}>
                    {role.role_name}
                  </option>
                ))}
              </select>
            </label>

            <div className="modal-actions">
              <button onClick={handleSaveUser}>
                {editingUserId ? 'Update' : 'Save'}
              </button>
              <button onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;