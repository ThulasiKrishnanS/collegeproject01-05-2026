import React, { useState, useEffect } from "react";
import "../../styles/ViewTraveller.css";

const EditTraveller = ({ traveller, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: traveller.name || "",
    rollno: traveller.rollno || "",
    role: traveller.role || "",
    year: traveller.year || "",
    branch: traveller.branch || "",
    doorno: traveller.doorno || "",
    street: traveller.street || "",
    place: traveller.place || "",
    point: traveller.point || "",
    routeid: traveller.routeid || "",
  });

  const [routes, setRoutes] = useState([]);
  const [stages, setStages] = useState([]);

  useEffect(() => {
    // Fetch routes for dropdown
    fetch("http://localhost:5000/getRoute")
      .then(res => res.json())
      .then(data => setRoutes(data))
      .catch(err => console.error("Error fetching routes:", err));

    // Fetch stages for the current route
    if (formData.routeid) {
      fetch(`http://localhost:5000/getStagesByRouteId?routeid=${formData.routeid}`)
        .then(res => res.json())
        .then(data => setStages(data.stages || []))
        .catch(err => console.error("Error fetching stages:", err));
    }
  }, [formData.routeid]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // If route changes, fetch new stages
    if (name === "routeid") {
      fetch(`http://localhost:5000/getStagesByRouteId?routeid=${value}`)
        .then(res => res.json())
        .then(data => setStages(data.stages || []))
        .catch(err => console.error("Error fetching stages:", err));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...traveller,
      ...formData,
    });
  };

  return (
    <div className="edit-traveller-modal">
      <div className="edit-traveller-content">
        <h2>Edit Traveller</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Roll Number</label>
            <input
              type="text"
              name="rollno"
              value={formData.rollno}
              onChange={handleChange}
              required
              disabled
            />
          </div>
          <div className="form-group">
            <label>Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="">Select Role</option>
              <option value="Student">Student</option>
              <option value="Staff">Staff</option>
            </select>
          </div>
          <div className="form-group">
            <label>Year</label>
            <select
              name="year"
              value={formData.year}
              onChange={handleChange}
              required
            >
              <option value="">Select Year</option>
              <option value="1styear">1st Year</option>
              <option value="2ndyear">2nd Year</option>
              <option value="3rdyear">3rd Year</option>
              <option value="4thyear">4th Year</option>
              <option value="staff">Staff</option>
            </select>
          </div>
          <div className="form-group">
            <label>Branch</label>
            <input
              type="text"
              name="branch"
              value={formData.branch}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Door No</label>
            <input
              type="text"
              name="doorno"
              value={formData.doorno}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Street</label>
            <input
              type="text"
              name="street"
              value={formData.street}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Place</label>
            <input
              type="text"
              name="place"
              value={formData.place}
              onChange={handleChange}
              list="place-options"
              placeholder="Select or enter city"
              required
            />
            <datalist id="place-options">
              <option value="Chennai" />
              <option value="Coimbatore" />
              <option value="Madurai" />
              <option value="Trichy" />
            </datalist>
          </div>
          <div className="form-group">
            <label>Route</label>
            <select
              name="routeid"
              value={formData.routeid}
              onChange={handleChange}
              required
            >
              <option value="">Select Route</option>
              {routes.map((route) => (
                <option key={route.routeid} value={route.routeid}>
                  {route.routename}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Pickup Point</label>
            <select
              name="point"
              value={formData.point}
              onChange={handleChange}
              required
            >
              <option value="">Select Stage</option>
              {stages.map((stage, index) => (
                <option key={index} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>
          <div className="form-actions">
            <button type="submit">Save</button>
            <button type="button" onClick={onCancel}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTraveller;
