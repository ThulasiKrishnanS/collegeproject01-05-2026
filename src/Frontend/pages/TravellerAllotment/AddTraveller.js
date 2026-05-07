import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import "../../styles/AddTraveller.css";
import { API_URL } from "../../config";

const initialTravellerData = {
  name: "",
  rollno: "",
  role: "",
  year: "",
  stafftype: "",
  branch: "",
  phoneno: "",
  city: "",
  routeid: "",
  stage: ""
};

const yearOptions = [
  { value: "1styear", label: "1st Year" },
  { value: "2ndyear", label: "2nd Year" },
  { value: "3rdyear", label: "3rd Year" },
  { value: "4thyear", label: "4th Year" }
];
const staffTypeOptions = ["Teaching", "Non Teaching"];

const normalizeColumnKey = (key) =>
  String(key || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const firstValue = (row, keys) => {
  const entries = Object.entries(row || {});
  const normalizedRow = new Map(entries.map(([key, value]) => [normalizeColumnKey(key), value]));

  for (const key of keys) {
    const directValue = row?.[key];
    if (directValue !== undefined && directValue !== null && String(directValue).trim() !== "") {
      return String(directValue).trim();
    }

    const normalizedValue = normalizedRow.get(normalizeColumnKey(key));
    if (normalizedValue !== undefined && normalizedValue !== null && String(normalizedValue).trim() !== "") {
      return String(normalizedValue).trim();
    }
  }

  return "";
};

const AddTraveller = () => {
  const [routeOptions, setRouteOptions] = useState([]);
  const [stageOptions, setStageOptions] = useState([]);
  const [travellerData, setTravellerData] = useState(initialTravellerData);
  const [importFile, setImportFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const response = await axios.get(`${API_URL}/getRoute`);
        setRouteOptions(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Error fetching routes:", error);
      }
    };

    fetchRoutes();
  }, []);

  useEffect(() => {
    const fetchStages = async () => {
      if (!travellerData.routeid) {
        setStageOptions([]);
        return;
      }

      try {
        const response = await axios.get(`${API_URL}/getStagesByRouteId`, {
          params: { routeid: travellerData.routeid }
        });
        setStageOptions(response.data?.stages || []);
      } catch (error) {
        console.error("Error fetching stages:", error);
        setStageOptions([]);
      }
    };

    fetchStages();
  }, [travellerData.routeid]);

  const routeLookup = useMemo(() => {
    const lookup = new Map();

    routeOptions.forEach((route) => {
      const routeId = String(route.routeid || "").trim();
      const routeName = String(route.routename || "").trim();

      if (routeId) {
        lookup.set(routeId.toLowerCase(), routeId);
      }

      if (routeName) {
        lookup.set(routeName.toLowerCase(), routeId);
        lookup.set(`${routeId} - ${routeName}`.toLowerCase(), routeId);
      }
    });

    return lookup;
  }, [routeOptions]);

  const resetForm = () => {
    setTravellerData(initialTravellerData);
    setStageOptions([]);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setTravellerData((previous) => {
      const updatedData = {
        ...previous,
        [name]: value
      };

      if (name === "role") {
        if (value === "Student") {
          updatedData.stafftype = "";
        }
        if (value === "Staff") {
          updatedData.year = "";
        }
      }

      if (name === "routeid") {
        updatedData.stage = "";
      }

      return updatedData;
    });
  };

  const buildPayload = (data) => ({
    name: data.name.trim(),
    rollno: data.rollno.trim(),
    role: data.role,
    year: data.role === "Student" ? data.year : "",
    stafftype: data.role === "Staff" ? data.stafftype : "",
    branch: data.branch.trim(),
    phoneno: data.phoneno.trim(),
    city: data.city.trim(),
    routeid: data.routeid,
    stage: data.stage
  });

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      await axios.post(`${API_URL}/addTraveller`, buildPayload(travellerData));
      alert("Traveller added successfully.");
      resetForm();
    } catch (error) {
      console.error("Error submitting traveller:", error);
      alert(error.response?.data?.message || "Failed to add traveller.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const parseImportRows = (rows) =>
    rows
      .map((row) => {
        const routeValue = firstValue(row, [
          "Route",
          "route",
          "Route Name",
          "route name",
          "RouteNo",
          "route no",
          "RouteID",
          "routeid",
          "Allocated Bus No",
          "allocated bus no",
          "Bus No",
          "bus no"
        ]);

        const routeid = routeLookup.get(routeValue.toLowerCase()) || routeValue;
        const role = firstValue(row, ["Role", "role"]) || "Student";

        return {
          name: firstValue(row, ["Name", "name", "Student Name", "student name"]),
          rollno: firstValue(row, ["Roll Number", "roll number", "RollNo", "rollno", "RegNo", "Reg No"]),
          role,
          year: role.toLowerCase() === "student" ? firstValue(row, ["Year", "year"]) : "",
          stafftype:
            role.toLowerCase() === "staff"
              ? firstValue(row, ["Staff Type", "staff type", "StaffType", "stafftype"])
              : "",
          branch: firstValue(row, ["Branch", "branch", "Department", "department", "Dept", "dept"]),
          phoneno: firstValue(row, ["Ph no", "PH No", "Phone No", "phone no", "Phone", "phone", "Mobile", "mobile", "Mobile No", "mobile no"]),
          city: firstValue(row, ["City", "city", "Place", "place", "Town", "town", "Location", "location"]),
          routeid,
          stage: firstValue(row, ["Stage", "stage", "Stage Name", "stage name", "StageName", "Pickup Point", "pickup point", "Point", "point"])
        };
      })
      .filter((traveller) => traveller.name && traveller.rollno && traveller.routeid);

  const handleImport = () => {
    if (!importFile) {
      alert("Please choose an Excel file to import.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        setIsImporting(true);
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
        const travellers = parseImportRows(rows);

        if (travellers.length === 0) {
          alert("No valid traveller rows were found in the Excel file.");
          return;
        }

        await axios.post(`${API_URL}/importTravellers`, travellers);
        alert(`Successfully imported ${travellers.length} travellers.`);
        setImportFile(null);
      } catch (error) {
        console.error("Error importing traveller data:", error);
        alert(error.response?.data?.message || "Failed to import traveller data.");
      } finally {
        setIsImporting(false);
      }
    };

    reader.readAsArrayBuffer(importFile);
  };

  return (
    <div className="traveller-form-container">
      <form className="traveller-form traveller-form-grid-layout" onSubmit={handleSubmit}>
        <div className="traveller-header-block">
          <h2 className="traveller-title">Add Traveller</h2>
          <p className="traveller-subtitle">
            Add travellers manually or import many records from Excel in one step.
          </p>
        </div>

        <section className="traveller-import-card">
          <h3>Import From Excel</h3>
          <p>
            Supported columns: <strong>Name</strong>, <strong>Roll Number</strong>, <strong>Role</strong>,
            <strong> Year</strong>, <strong>Staff Type</strong>, <strong>Branch</strong>,
            <strong> Ph no</strong>, <strong>City</strong>, <strong>Route</strong>, <strong>Stage</strong>.
          </p>
          <div className="traveller-import-row">
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={(event) => setImportFile(event.target.files?.[0] || null)}
            />
            <button
              type="button"
              className="traveller-submit-button traveller-secondary-button"
              onClick={handleImport}
              disabled={!importFile || isImporting}
            >
              {isImporting ? "Importing..." : "Import Excel"}
            </button>
          </div>
        </section>

        <div className="traveller-form-grid">
          <div className="traveller-form-group">
            <label>Name</label>
            <input type="text" name="name" value={travellerData.name} onChange={handleChange} required />
          </div>

          <div className="traveller-form-group">
            <label>Roll Number</label>
            <input type="text" name="rollno" value={travellerData.rollno} onChange={handleChange} required />
          </div>

          <div className="traveller-form-group">
            <label>Role</label>
            <select name="role" value={travellerData.role} onChange={handleChange} required>
              <option value="">Select Role</option>
              <option value="Student">Student</option>
              <option value="Staff">Staff</option>
            </select>
          </div>

          <div className="traveller-form-group">
            <label>{travellerData.role === "Staff" ? "Staff Type" : "Year"}</label>
            {travellerData.role === "Staff" ? (
              <select name="stafftype" value={travellerData.stafftype} onChange={handleChange} required>
                <option value="">Select Staff Type</option>
                {staffTypeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : (
              <select name="year" value={travellerData.year} onChange={handleChange} required={travellerData.role === "Student"}>
                <option value="">Select Year</option>
                {yearOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="traveller-form-group">
            <label>Branch</label>
            <input type="text" name="branch" value={travellerData.branch} onChange={handleChange} required />
          </div>

          <div className="traveller-form-group">
            <label>Phone Number</label>
            <input type="tel" name="phoneno" value={travellerData.phoneno} onChange={handleChange} required />
          </div>

          <div className="traveller-form-group">
            <label>City</label>
            <input type="text" name="city" value={travellerData.city} onChange={handleChange} required />
          </div>

          <div className="traveller-form-group">
            <label>Route</label>
            <select name="routeid" value={travellerData.routeid} onChange={handleChange} required>
              <option value="">Select Route</option>
              {routeOptions.map((route) => (
                <option key={route.routeid} value={route.routeid}>
                  {route.routeid} - {route.routename}
                </option>
              ))}
            </select>
          </div>

          <div className="traveller-form-group traveller-form-group-full">
            <label>Stage</label>
            <select
              name="stage"
              value={travellerData.stage}
              onChange={handleChange}
              disabled={!travellerData.routeid}
              required
            >
              <option value="">{travellerData.routeid ? "Select Stage" : "Select Route First"}</option>
              {stageOptions.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button type="submit" className="traveller-submit-button" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save Traveller"}
        </button>
      </form>
    </div>
  );
};

export default AddTraveller;
