import React, { useState, useEffect } from "react";
import "../style/sendtofbr.css";

const Responsepage = () => {
  const [responses, setResponses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  

  useEffect(() => {
    fetchResponsesFromAPI();
  }, []);

  const fetchResponsesFromAPI = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p_operation: 1 }),
      });
      const data = await res.json();
      
      // Assuming the response is an array of response objects
      const responsesArray = data?.data || data || [];
      setResponses(responsesArray);
    } catch (error) {
      console.error("Failed to fetch responses:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredResponses = responses
    .filter((response) =>
      response.invoice_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      response.fbr_invoice_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      response.response?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((response) => {
      // If we don't have date information in the response, show all
      // You might need to adjust this based on your actual data structure
      return true;
    });

  return (
    <div className="invoice-page">
      <div className="invoice-card">
        <div className="invoice-header">
          <h2>FBR Responses</h2>
        </div>

        <div className="filters">
          <input
            name="search"
            type="text"
            placeholder="🔍 Search by invoice no, FBR no, or response..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <input
            name="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <input
            name="endDate"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <button onClick={fetchResponsesFromAPI} className="refresh-button">
            {isLoading ? "⏳ Refreshing..." : "🔄 Refresh"}
          </button>
        </div>

        <div className="invoice-table">
          {isLoading ? (
            <div className="loading">
              <div className="loader"></div>
              <p>Loading responses...</p>
            </div>
          ) : filteredResponses.length === 0 ? (
            <div className="no-invoices">
              <div className="icon">📄</div>
              <p>No responses found</p>
            </div>
          ) : (
            <table className="mainchiz">
              <thead>
                <tr>
                  <th>Response ID</th>
                  <th>Invoice ID</th>
                  <th>Invoice No</th>
                  <th>FBR Invoice No</th>
                  <th>Response</th>
                </tr>
              </thead>
              <tbody>
                {filteredResponses.map((response) => (
                  <tr key={response.response_id}>
                    <td>{response.response_id}</td>
                    <td>{response.invoice_id}</td>
                    <td>{response.invoice_no}</td>
                    <td>
                      {response.fbr_invoice_no ? (
                        response.fbr_invoice_no
                      ) : (
                        <span className="empty-field">-</span>
                      )}
                    </td>
                    <td className="response-cell">
                      {response.response ? (
                        <div className="response-content">
                          {response.response}
                        </div>
                      ) : (
                        <span className="empty-field">No response</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Responsepage;