import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "../../styles/ViewTraveller.css";
import { exportToExcel } from "../ReportGenerator";
import EditTraveller from "./EditTraveller";
import { API_URL } from "../../config";

const yearCategories = [
  { value: "all", label: "All" },
  { value: "1styear", label: "1st Year" },
  { value: "2ndyear", label: "2nd Year" },
  { value: "3rdyear", label: "3rd Year" },
  { value: "4thyear", label: "4th Year" },
  { value: "staff", label: "Staff" }
];

const ViewTraveller = () => {
  const [travellers, setTravellers] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [rollNumber, setRollNumber] = useState("");
  const [routeId, setRouteId] = useState("");
  const [city, setCity] = useState("");
  const [stage, setStage] = useState("");
  const [editingTraveller, setEditingTraveller] = useState(null);

  const fetchTravellers = async () => {
    try {
      const response = await axios.get(`${API_URL}/getTraveller`);
      setTravellers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching traveller data:", error);
    }
  };

  useEffect(() => {
    fetchTravellers();
  }, []);

  const filteredData = useMemo(() => {
    return travellers.filter((traveller) => {
      const travellerRole = (traveller.role || "").toLowerCase();
      const travellerYear = (traveller.year || "").toLowerCase();

      if (selectedCategory === "staff" && travellerRole !== "staff") {
        return false;
      }

      if (selectedCategory !== "all" && selectedCategory !== "staff" && travellerYear !== selectedCategory) {
        return false;
      }

      if (rollNumber && traveller.rollno !== rollNumber) {
        return false;
      }

      if (routeId && traveller.routeid !== routeId) {
        return false;
      }

      if (city && (traveller.city || traveller.place) !== city) {
        return false;
      }

      if (stage && (traveller.stage || traveller.point) !== stage) {
        return false;
      }

      return true;
    });
  }, [city, rollNumber, routeId, selectedCategory, stage, travellers]);

  const routeOptions = useMemo(
    () =>
      Array.from(
        new Map(
          travellers
            .filter((traveller) => traveller.routeid)
            .map((traveller) => [
              traveller.routeid,
              {
                routeid: traveller.routeid,
                routename: traveller.routename || traveller.routeid
              }
            ])
        ).values()
      ),
    [travellers]
  );

  const rollNumberOptions = [...new Set(travellers.map((traveller) => traveller.rollno).filter(Boolean))];
  const cityOptions = [...new Set(travellers.map((traveller) => traveller.city || traveller.place).filter(Boolean))];
  const stageOptions = [...new Set(travellers.map((traveller) => traveller.stage || traveller.point).filter(Boolean))];

  const handleDelete = async (rollno) => {
    if (!window.confirm("Are you sure you want to delete this traveller record?")) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/deleteTraveller/${rollno}`);
      alert("Traveller deleted successfully.");
      fetchTravellers();
    } catch (error) {
      console.error("Error deleting traveller:", error);
      alert("Failed to delete traveller record.");
    }
  };

  const handleSaveEdit = async (updatedTraveller) => {
    try {
      await axios.put(`${API_URL}/updateTraveller/${updatedTraveller.rollno}`, updatedTraveller);
      alert("Traveller updated successfully.");
      setEditingTraveller(null);
      fetchTravellers();
    } catch (error) {
      console.error("Error updating traveller:", error);
      alert(error.response?.data?.message || "Failed to update traveller record.");
    }
  };

  const handleExport = () => {
    const reportData = filteredData.map((traveller) => ({
      Name: traveller.name,
      "Roll Number": traveller.rollno,
      Role: traveller.role,
      Year: traveller.year,
      "Staff Type": traveller.stafftype,
      Branch: traveller.branch,
      "Phone No": traveller.phoneno,
      City: traveller.city || traveller.place,
      Route: traveller.routename || traveller.routeid,
      "Bus No": traveller.busno || "N/A",
      Stage: traveller.stage || traveller.point
    }));

    exportToExcel(reportData, "Traveller_Report");
  };

  return (
    <div className="view-traveller-container">
      <div className="view-traveller-box-wrapper">
        <div className="view-traveller-main-title">TRAVELLER MANAGEMENT</div>
        <div className="view-traveller-title">Traveller List</div>

        <div className="view-filter-container">
          <div className="view-filter-item">
            <label>Roll Number</label>
            <select value={rollNumber} onChange={(event) => setRollNumber(event.target.value)}>
              <option value="">All</option>
              {rollNumberOptions.map((number) => (
                <option key={number} value={number}>
                  {number}
                </option>
              ))}
            </select>
          </div>

          <div className="view-filter-item">
            <label>Route</label>
            <select value={routeId} onChange={(event) => setRouteId(event.target.value)}>
              <option value="">All</option>
              {routeOptions.map((route) => (
                <option key={route.routeid} value={route.routeid}>
                  {route.routeid} - {route.routename}
                </option>
              ))}
            </select>
          </div>

          <div className="view-filter-item">
            <label>City</label>
            <select value={city} onChange={(event) => setCity(event.target.value)}>
              <option value="">All</option>
              {cityOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="view-filter-item">
            <label>Stage</label>
            <select value={stage} onChange={(event) => setStage(event.target.value)}>
              <option value="">All</option>
              {stageOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="category-buttons">
          {yearCategories.map((category) => (
            <button
              key={category.value}
              type="button"
              className={`category-button ${selectedCategory === category.value ? "active" : ""}`}
              onClick={() => setSelectedCategory(category.value)}
            >
              {category.label}
            </button>
          ))}
        </div>

        <div className="view-traveller-actions">
          <button type="button" className="report-button" onClick={handleExport}>
            Generate Report
          </button>
        </div>

        <div className="view-traveller-table-shell">
          <table className="view-traveller-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll Number</th>
                <th>Role</th>
                <th>Year / Staff Type</th>
                <th>Branch</th>
                <th>Phone No</th>
                <th>City</th>
                <th>Route</th>
                <th>Bus No</th>
                <th>Stage</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((traveller) => (
                  <tr key={traveller.rollno}>
                    <td>{traveller.name}</td>
                    <td>{traveller.rollno}</td>
                    <td>{traveller.role}</td>
                    <td>{traveller.role === "Staff" ? traveller.stafftype || "N/A" : traveller.year || "N/A"}</td>
                    <td>{traveller.branch}</td>
                    <td>{traveller.phoneno || "N/A"}</td>
                    <td>{traveller.city || traveller.place || "N/A"}</td>
                    <td>{traveller.routename || traveller.routeid}</td>
                    <td>{traveller.busno || "N/A"}</td>
                    <td>{traveller.stage || traveller.point || "N/A"}</td>
                    <td className="view-traveller-action-cell">
                      <button type="button" onClick={() => setEditingTraveller(traveller)}>
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(traveller.rollno)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="11">No traveller records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {editingTraveller ? (
          <EditTraveller traveller={editingTraveller} onSave={handleSaveEdit} onCancel={() => setEditingTraveller(null)} />
        ) : null}
      </div>
    </div>
  );
};

export default ViewTraveller;
