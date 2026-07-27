import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash } from "react-icons/fa";
import '../style/BrokerInfo.css';

const BrokerInfo = () => {
  const [brokers, setBrokers] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [newBroker, setNewBroker] = useState('');
  const [editingBroker, setEditingBroker] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const fetchBrokers = async () => {
      try {
        const response = await fetch("/api/broker", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ p_operation: 1 }),
        });

        const result = await response.json();

        if (result.status === "success") {
          const formatted = result.data.map((item) => ({
            area_id: item.broker_id,
            area_name: item.broker_name,
            created_date: item.created_date,
          }));
          setBrokers(formatted);
        }
      } catch (error) {
        console.error("Error fetching brokers:", error);
      }
    };

    fetchBrokers();
  }, []);

  const openModal = () => {
    setModalOpen(true);
    setNewBroker('');
    setEditingBroker(null);
    setErrorMessage('');
  };

  const closeModal = () => {
    setModalOpen(false);
    setNewBroker('');
    setEditingBroker(null);
    setErrorMessage('');
  };

  const saveBroker = async () => {
    if (!newBroker.trim()) return;

    if (editingBroker) {
      if (newBroker.trim().toLowerCase() === editingBroker.area_name.trim().toLowerCase()) {
        setErrorMessage("No changes made to the name.");
        return;
      }

      try {
        const response = await fetch("/api/broker", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            p_operation: 3,
            p_broker_id: editingBroker.area_id,
            p_broker_name: newBroker,
            p_updated_by: "editor",
            p_updated_date: new Date().toISOString().split("T")[0],
          }),
        });

        const result = await response.json();

        if (result.status === "success") {
          const updatedBrokers = brokers.map((b) =>
            b.area_id === editingBroker.area_id ? { ...b, area_name: newBroker } : b
          );
          setBrokers(updatedBrokers);
          closeModal();
        } else {
          setErrorMessage("Failed to update broker.");
        }
      } catch (error) {
        console.error("Error updating broker:", error);
        setErrorMessage("Network error. Try again later.");
      }

    } else {
      const isDuplicate = brokers.some(
        (b) => b.area_name.trim().toLowerCase() === newBroker.trim().toLowerCase()
      );
      if (isDuplicate) {
        setErrorMessage("Broker Name Already Exists");
        return;
      }

      try {
        const response = await fetch("/api/broker", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            p_operation: 2,
            p_broker_name: newBroker,
            p_created_by: "admin",
            p_created_date: new Date().toISOString(),
            p_updated_by: "admin",
            p_updated_date: new Date().toISOString(),
          }),
        });

        const result = await response.json();

        if (result.status === "success") {
          const newEntry = {
            area_id: result.broker_id,
            area_name: newBroker,
            created_date: new Date().toISOString(),
          };
          setBrokers([...brokers, newEntry]);
          closeModal();
        } else {
          setErrorMessage("Failed to add broker. Try again.");
        }
      } catch (error) {
        console.error("Error adding broker:", error);
        setErrorMessage("Network error. Try again later.");
      }
    }
  };

  const handleEdit = async (broker) => {
    try {
      const response = await fetch("/api/broker", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          p_operation: 5,
          p_broker_id: broker.area_id,
        }),
      });

      const result = await response.json();

      if (result.status === "success" && result.data) {
        const brokerData = result.data;
        setEditingBroker({
          area_id: brokerData.broker_id,
          area_name: brokerData.broker_name,
          created_by: brokerData.created_by,
          created_date: brokerData.created_date,
          updated_by: brokerData.updated_by,
          updated_date: brokerData.updated_date,
        });
        setNewBroker(brokerData.broker_name);
        setModalOpen(true);
        setErrorMessage('');
      } else {
        console.error("Failed to fetch broker details.");
      }
    } catch (error) {
      console.error("Error fetching broker details:", error);
    }
  };

  const deleteBroker = async (brokerId) => {
    const confirmDelete = window.confirm("⚠️ Are you sure you want to delete this broker?");
    if (!confirmDelete) return;

    try {
      const response = await fetch("/api/broker", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          p_operation: 4,
          p_broker_id: brokerId,
        }),
      });

      const result = await response.json();

      if (result.status === "success") {
        const updatedBrokers = brokers.filter((b) => b.area_id !== brokerId);
        setBrokers(updatedBrokers);
      } else {
        alert("❌ Failed to delete broker.");
      }
    } catch (error) {
      console.error("Error deleting broker:", error);
      alert("⚠️ Network error. Try again later.");
    }
  };

  const filteredBrokers = brokers.filter(broker =>
    broker.area_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="broker-container">

    <main>
        <div className="broker-card">
          <div className="broker-card-header">
            <h3>Brokers</h3>
            <div className="broker-actions">
              <input
                className="broker-search-input"
                type="text"
                placeholder="Search Broker..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button onClick={openModal}>+ Add</button>
            </div>
          </div>

          <table className="broker-table">
            <thead>
              <tr>
                <th>SR</th>
                <th>Broker Name</th>
                <th>Create Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBrokers.map((broker, index) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{broker.area_name}</td>
                  <td>{new Date(broker.created_date).toLocaleDateString()}</td>
                  <td>
                    <FaEdit
                      className="broker-edit-icon"
                      onClick={() => handleEdit(broker)}
                      style={{ cursor: 'pointer', marginRight: '10px' }}
                    />
                    <FaTrash
                      className="broker-delete-icon"
                      onClick={() => deleteBroker(broker.area_id)}
                      style={{ cursor: 'pointer', color: 'red' }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="broker-pagination">
            <button>Previous</button>
            <button>Next</button>
          </div>
        </div>
      </main>

      {modalOpen && (
        <div className="broker-modal">
          <div className="broker-modal-content">
            <h2>{editingBroker ? 'Edit Broker' : 'Add New Broker'}</h2>
            <p>{editingBroker ? 'Update the broker name below' : 'Fill in the details for the new broker'}</p>
            <input
              type="text"
              placeholder="Broker Name"
              value={newBroker}
              onChange={(e) => {
                setNewBroker(e.target.value);
                setErrorMessage('');
              }}
            />
            {errorMessage && <p className="broker-error">{errorMessage}</p>}
            <div className="broker-modal-buttons">
              <button className="broker-cancel" onClick={closeModal}>Cancel</button>
              <button className="broker-save" onClick={saveBroker}>
                {editingBroker ? 'Update' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrokerInfo;
