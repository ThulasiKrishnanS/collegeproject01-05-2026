import React, { useState, useEffect } from "react";
import "../../styles/AddTraveller.css";
import axios from "axios";
import * as XLSX from "xlsx";

const AddTraveller = () => {
    const [routeOptions, setRouteOptions] = useState([]);
    const [stageOptions, setStageOptions] = useState([]);
    const [travellerData, setTravellerData] = useState({
        name: "",
        rollno: "",
        role: "",
        year: "",
        doorno: "",
        street: "",
        place: "",
        branch: "",
        routeid: "",
        point: ""
    });
    const [importYear, setImportYear] = useState("");
    const [importFile, setImportFile] = useState(null);
    const [isImporting, setIsImporting] = useState(false);

    useEffect(() => {
        axios.get("http://localhost:5000/getRoute")
            .then(response => {
                const filteredRoutes = response.data.map(route => ({
                    routeid: route.routeid,
                    routename: route.routename
                }));
                setRouteOptions(filteredRoutes);
            })
            .catch(error => console.error("Error fetching routes:", error));
    }, []);
    

    const handleChange = (e) => {
        let { name, value } = e.target;

        if (name === "routeid") {  // ✅ corrected
            value = String(value);
            axios.get(`http://localhost:5000/getStagesByRouteId?routeid=${value}`)
                .then(res => setStageOptions(res.data.stages))
                .catch(err => {
                    console.error("Error fetching stages:", err);
                    setStageOptions([]);
                });
        }

        setTravellerData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImport = () => {
        if (!importYear) {
            return alert("Please select a year before importing.");
        }
        if (!importFile) {
            return alert("Please select an Excel file to import.");
        }

        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                setIsImporting(true);
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: "array" });
                const worksheet = workbook.Sheets[workbook.SheetNames[0]];
                const rawData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

                const mappedData = rawData.map(row => {
                    const rollno = row.rollno || row.RegNo || row["Reg No"] || row["reg no"] || row["student reg no"] || row["Student Reg No"] || row["RegNo"] || row["REGNO"];
                    const name = row.name || row.Name || row["Student Name"] || row["student name"];
                    const branch = row.department || row.Department || row.dept || row.Dept || row.branch || row.Branch;
                    const point = row.stage || row.Stage || row.point || row.Point;
                    const routeid = row["allocated bus no"] || row["Allocated Bus No"] || row["allocatedBusNo"] || row["allocated_bus_no"] || row.busno || row.BusNo || row["Bus No"] || row["bus no"] || row.routeid || row.RouteID || row.route_id;

                    return {
                        rollno,
                        name,
                        role: importYear === "staff" ? "Staff" : "Student",
                        year: importYear,
                        branch,
                        doorno: "",
                        street: "",
                        place: "",
                        point,
                        routeid,
                    };
                }).filter(item => item.rollno && item.name);

                if (mappedData.length === 0) {
                    alert("No valid rows found in the Excel file.");
                    setIsImporting(false);
                    return;
                }

                await axios.post("http://localhost:5000/importTravellers", mappedData);
                alert("Traveller data imported successfully.");
                setImportFile(null);
                setImportYear("");
            } catch (err) {
                console.error(err);
                alert("Error importing traveller data.");
            } finally {
                setIsImporting(false);
            }
        };

        reader.readAsArrayBuffer(importFile);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        axios.post("http://localhost:5000/addTraveller", travellerData)
            .then(res => {
                alert("Traveller details submitted successfully!");
            })
            .catch(err => {
                console.error(err);
                alert("Error submitting details.");
            });
    };

    return (
        <div className="traveller-form-container">
            <form className="traveller-form" onSubmit={handleSubmit}>
                <h2 className="traveller-title">Traveller Allotment</h2>

                <div className="traveller-import-section">
                    <h3>Import Traveller List</h3>
                    <div className="traveller-form-group">
                        <label>Select Year</label>
                        <select value={importYear} onChange={(e) => setImportYear(e.target.value)} required>
                            <option value="">Select Year</option>
                            <option value="1styear">1st Year</option>
                            <option value="2ndyear">2nd Year</option>
                            <option value="3rdyear">3rd Year</option>
                            <option value="4thyear">4th Year</option>
                            <option value="staff">Staff</option>
                        </select>
                    </div>
                    <div className="traveller-form-group">
                        <label>Excel File</label>
                        <input type="file" accept=".xlsx,.xls" onChange={(e) => setImportFile(e.target.files[0])} />
                    </div>
                    <button
                        type="button"
                        className="traveller-submit-button"
                        onClick={handleImport}
                        disabled={!importYear || !importFile || isImporting}
                    >
                        {isImporting ? "Importing..." : "Import Excel"}
                    </button>
                    <p className="import-note">Use Excel columns: Regno, Name, Department, Stage, Allocated Bus No</p>
                    <hr />
                </div>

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
                    <label>Year</label>
                    <select name="year" value={travellerData.year} onChange={handleChange} required>
                        <option value="">Select Year</option>
                        <option value="1styear">1st Year</option>
                        <option value="2ndyear">2nd Year</option>
                        <option value="3rdyear">3rd Year</option>
                        <option value="4thyear">4th Year</option>
                        <option value="staff">Staff</option>
                    </select>
                </div>

                <div className="traveller-form-group">
                    <label>Branch</label>
                    <input type="text" name="branch" value={travellerData.branch} onChange={handleChange} required />
                </div>

                <div className="traveller-form-group">
                    <label>Door No</label>
                    <input type="text" name="doorno" value={travellerData.doorno} onChange={handleChange} required /> {/* ✅ corrected */}
                </div>

                <div className="traveller-form-group">
                    <label>Street</label>
                    <input type="text" name="street" value={travellerData.street} onChange={handleChange} required />
                </div>

                <div className="traveller-form-group">
                    <label>Place</label>
                    <select name="place" value={travellerData.place} onChange={handleChange} required>
                        <option value="">Select City</option>
                        <option value="Kovilpatti">Kovilpatti</option>
                        <option value="Thoothukudi">Thoothukudi</option>
                        <option value="Tirunelveli">Tirunelveli</option>
                        <option value="Sattur">Sattur</option>
                        <option value="Virudhunagar">Virudhunagar</option>
                        <option value="Vilathikulam">Vilathikulam</option>
                        <option value="Sivakasi">Sivakasi</option>
                        <option value="Kayathar">Kayathar</option>
                        <option value="Sankarakovil">Sankarakovil</option>
                        <option value="Kalugumali">Kalugumali</option>
                    </select>
                </div>

                <div className="traveller-form-group">
                    <label>Route</label>
                    <select name="routeid" value={travellerData.routeid} onChange={handleChange} required>
                        <option value="">Select Route</option>
                        {routeOptions.map((route, index) => (
                        <option key={index} value={route.routeid}>
                            {route.routeid} - {route.routename}
                        </option>
                        ))}
                    </select>
                </div>

                <div className="traveller-form-group">
                    <label>Point (Stage)</label>
                    <select name="point" value={travellerData.point} onChange={handleChange} required>
                        <option value="">Select Stage</option>
                        {stageOptions.map((stage, idx) => (
                            <option key={idx} value={stage}>{stage}</option>
                        ))}
                    </select>
                </div>

                <button type="submit" className="traveller-submit-button">Submit</button>
            </form>
        </div>
    );
};

export default AddTraveller;
