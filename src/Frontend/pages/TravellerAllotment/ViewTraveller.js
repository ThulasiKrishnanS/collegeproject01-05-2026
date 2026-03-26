import React, { useState, useEffect } from "react";
import axios from "axios";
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

  useEffect(() => {
    axios.get("http://localhost:5000/getTraveller")
      .then(res => {
        console.log("Fetched data:", res.data);
        setTravellerData(res.data);
        setFilteredData(res.data);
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

  const handleSearch = () => {
    const selectedRoute = routes.find(route => route.routename === routeName);
    const selectedRouteId = selectedRoute ? selectedRoute.routeid : "";
    const result = travellerData.filter(item =>
      (rollNumber === "" || item.rollno === rollNumber) &&
      (routeName === "" || item.routeid === selectedRouteId) &&
      (place === "" || item.place === place) &&
      (pickupPoint === "" || item.point === pickupPoint)
    );
    setFilteredData(result);
  };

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

          <button className="view-search-button" onClick={handleSearch}>SEARCH</button>
        </div>

        <div style={{ textAlign: "right", margin: "10px 0" }}>
          <button
            className="report-button"
            onClick={() => exportToExcel(filteredData, "Traveller_Report")}
          >
            Generate Report
          </button>
        </div>

        <table className="view-traveller-table">
          <thead>
            <tr>
              <th>Roll Number</th>
              <th>Name</th>
              <th>Role</th>
              <th>Branch</th>
              <th>Door No</th>
              <th>Street</th>
              <th>Place</th>
              <th>Route ID</th>
              <th>Pickup Point</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((traveller, index) => (
                <tr key={index}>
                  <td>{traveller.rollno}</td>
                  <td>{traveller.name}</td>
                  <td>{traveller.role}</td>
                  <td>{traveller.branch}</td>
                  <td>{traveller.doorno}</td>
                  <td>{traveller.street}</td>
                  <td>{traveller.place}</td>
                  <td>{traveller.routeid}</td>
                  <td>{traveller.point}</td>
                  <td>
                    <button onClick={() => handleEdit(traveller)} style={{ marginRight: '5px' }}>Edit</button>
                    <button onClick={() => handleDelete(traveller.rollno)}>Delete</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10">No Data Found</td>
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
