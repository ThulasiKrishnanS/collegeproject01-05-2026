import React, { useState, useEffect } from "react";
import axios from "axios";
import * as XLSX from 'xlsx';
import "../../styles/ViewTraveller.css";
import { exportToExcel } from "../ReportGenerator";
import EditTraveller from "./EditTraveller";

const ViewTraveller = () => {
  const [travellerData, setTravellerData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [rollNumber, setRollNumber] = useState("");
  const [routeName, setRouteName] = useState("");
  const [place, setPlace] = useState("");
  const [pickupPoint, setPickupPoint] = useState("");
  const [routes, setRoutes] = useState([]);
  const [editingTraveller, setEditingTraveller] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [importFile, setImportFile] = useState(null);

  useEffect(() => {
    axios.get("http://localhost:5000/getTraveller")
      .then(res => {
        console.log("Fetched data:", res.data);
        setTravellerData(res.data);
      })
      .catch(err => {
        console.error("Error fetching traveller data:", err);
      });

    axios.get("http://localhost:5000/getRoute")
      .then(res => {
        setRoutes(res.data);
      })
      .catch(err => {
        console.error("Error fetching routes:", err);
      });
  }, []);

  useEffect(() => {
    let data = travellerData;
    if (selectedCategory !== "all") {
      if (selectedCategory === "staff") {
        data = data.filter(item => item.role && item.role.toLowerCase() === "staff");
      } else {
        data = data.filter(item => item.year && item.year.toLowerCase() === selectedCategory.toLowerCase());
      }
    }
    const selectedRoute = routes.find(route => route.routename === routeName);
    const selectedRouteId = selectedRoute ? selectedRoute.routeid : "";
    const result = data.filter(item =>
      (rollNumber === "" || item.rollno === rollNumber) &&
      (routeName === "" || item.routeid === selectedRouteId) &&
      (place === "" || item.place === place) &&
      (pickupPoint === "" || item.point === pickupPoint)
    );
    setFilteredData(result);
  }, [travellerData, selectedCategory, rollNumber, routeName, place, pickupPoint, routes]);

  const handleEdit = (traveller) => {
    setEditingTraveller(traveller);
  };

  const handleDelete = async (rollno) => {
    if (window.confirm("Are you sure you want to delete this traveller record?")) {
      try {
        await axios.delete(`http://localhost:5000/deleteTraveller/${rollno}`);
        alert("Traveller record deleted successfully");
        // Refresh the list
        const response = await axios.get("http://localhost:5000/getTraveller");
        setTravellerData(response.data);
        setFilteredData(response.data);
      } catch (error) {
        console.error("Error deleting traveller:", error);
        alert("Failed to delete traveller record");
      }
    }
  };

  const handleSaveEdit = async (updatedTraveller) => {
    try {
      await axios.put(`http://localhost:5000/updateTraveller/${updatedTraveller.rollno}`, updatedTraveller);
      alert("Traveller record updated successfully");
      setEditingTraveller(null);
      // Refresh the list
      const response = await axios.get("http://localhost:5000/getTraveller");
      setTravellerData(response.data);
      setFilteredData(response.data);
    } catch (error) {
      console.error("Error updating traveller:", error);
      alert("Failed to update traveller record");
    }
  };

  const handleCancelEdit = () => {
    setEditingTraveller(null);
  };

  const handleImport = async () => {
    if (!importFile) {
      alert("Please select a file to import");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      try {
        await axios.post("http://localhost:5000/importTravellers", jsonData);
        alert("Data imported successfully");
        // Refresh data
        const response = await axios.get("http://localhost:5000/getTraveller");
        setTravellerData(response.data);
      } catch (error) {
        console.error("Error importing data:", error);
        alert("Failed to import data");
      }
    };
    reader.readAsArrayBuffer(importFile);
  };

  const rollNumberOptions = [...new Set(travellerData.map(t => t.rollno))];
  const routeNameOptions = [...new Set(routes.map(r => r.routename))];
  const placeOptions = [...new Set(travellerData.map(t => t.place))];
  const pickupPointOptions = [...new Set(travellerData.map(t => t.point))];

  return (
    <div className="view-traveller-container">
      <div className="view-traveller-box-wrapper">
        <div className="view-traveller-main-title">TRAVELLER ALLOTMENT</div>
        <div className="view-traveller-title">View</div>

        <div className="view-filter-container">
          <div className="view-filter-item">
            <label>Roll Number</label>
            <select value={rollNumber} onChange={(e) => setRollNumber(e.target.value)}>
              <option value="">All</option>
              {rollNumberOptions.map((num, index) => (
                <option key={index} value={num}>{num}</option>
              ))}
            </select>
          </div>

          <div className="view-filter-item">
            <label>Route Name</label>
            <select value={routeName} onChange={(e) => setRouteName(e.target.value)}>
              <option value="">All</option>
              {routeNameOptions.map((name, index) => (
                <option key={index} value={name}>{name}</option>
              ))}
            </select>
          </div>

          <div className="view-filter-item">
            <label>Place</label>
            <select value={place} onChange={(e) => setPlace(e.target.value)}>
              <option value="">All</option>
              {placeOptions.map((p, index) => (
                <option key={index} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="view-filter-item">
            <label>Pickup Point</label>
            <select value={pickupPoint} onChange={(e) => setPickupPoint(e.target.value)}>
              <option value="">All</option>
              {pickupPointOptions.map((pp, index) => (
                <option key={index} value={pp}>{pp}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="category-buttons" style={{ margin: "10px 0", display: "flex", gap: "10px" }}>
          <button className={`category-button ${selectedCategory === "all" ? "active" : ""}`} onClick={() => setSelectedCategory("all")}>All</button>
          <button className={`category-button ${selectedCategory === "1styear" ? "active" : ""}`} onClick={() => setSelectedCategory("1styear")}>1st Year</button>
          <button className={`category-button ${selectedCategory === "2ndyear" ? "active" : ""}`} onClick={() => setSelectedCategory("2ndyear")}>2nd Year</button>
          <button className={`category-button ${selectedCategory === "3rdyear" ? "active" : ""}`} onClick={() => setSelectedCategory("3rdyear")}>3rd Year</button>
          <button className={`category-button ${selectedCategory === "4thyear" ? "active" : ""}`} onClick={() => setSelectedCategory("4thyear")}>4th Year</button>
          <button className={`category-button ${selectedCategory === "staff" ? "active" : ""}`} onClick={() => setSelectedCategory("staff")}>Staff</button>
        </div>

        <div style={{ textAlign: "right", margin: "10px 0" }}>
          <button
            className="report-button"
            onClick={() => {
              const reportData = filteredData.map(traveller => ({
                Regno: traveller.rollno,
                Name: traveller.name,
                Dept: traveller.branch,
                Year: traveller.year,
                Stage: traveller.point,
              }));
              exportToExcel(reportData, "Traveller_Report");
            }}
          >
            Generate Report
          </button>
        </div>

        <div style={{ textAlign: "right", margin: "10px 0", display: "flex", gap: "10px", alignItems: "center" }}>
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={(e) => setImportFile(e.target.files[0])}
            style={{ marginRight: "10px" }}
          />
          <button className="report-button" onClick={handleImport}>
            Import Data
          </button>
        </div>

        <table className="view-traveller-table">
          <thead>
            <tr>
              <th>Regno</th>
              <th>Name</th>
              <th>Dept</th>
              <th>Year</th>
              <th>Stage</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((traveller, index) => (
                <tr key={index}>
                  <td>{traveller.rollno}</td>
                  <td>{traveller.name}</td>
                  <td>{traveller.branch}</td>
                  <td>{traveller.year}</td>
                  <td>{traveller.point}</td>
                  <td>
                    <button onClick={() => handleEdit(traveller)} style={{ marginRight: '5px' }}>Edit</button>
                    <button onClick={() => handleDelete(traveller.rollno)}>Delete</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6">No Data Found</td>
              </tr>
            )}
          </tbody>
        </table>

        {editingTraveller && (
          <EditTraveller
            traveller={editingTraveller}
            onSave={handleSaveEdit}
            onCancel={handleCancelEdit}
          />
        )}
      </div>
    </div>
  );
};

export default ViewTraveller;
