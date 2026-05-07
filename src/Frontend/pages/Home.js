import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBus,
  FaRoute,
  FaUserTie,
  FaUsers,
  FaSignOutAlt,
  FaMapMarkerAlt,
  FaFileAlt,
  FaPlus,
  FaCaretDown,
  FaCaretUp,
  FaDollarSign,
  FaHome,
  FaMap
} from "react-icons/fa";
import axios from "axios";
import { API_URL } from "../config";
import "../styles/Home.css";

import ViewVehicle from "./VehicleMaster/ViewVehicle";
import AddVehicle from "./VehicleMaster/AddVehicle";
import ViewPermit from "./VehicleMaster/PermitDetails/ViewPermit";
import AddPermit from "./VehicleMaster/PermitDetails/AddPermit";
import ViewInsurance from "./VehicleMaster/InsuranceDetails/ViewInsurance";
import AddInsurance from "./VehicleMaster/InsuranceDetails/AddInsurance";
import ViewFC from "./VehicleMaster/FCDetails/ViewFC";
import AddFC from "./VehicleMaster/FCDetails/AddFC";
import ViewStage from "./StageMaster/ViewStage";
import AddStage from "./StageMaster/AddStage";
import ViewRoute from "./RouteMaster/ViewRoute";
import AddRoute from "./RouteMaster/AddRoute";
import ViewDriver from "./DriverAllotment/ViewDriver";
import AddDriver from "./DriverAllotment/AddDriver";
import ViewTraveller from "./TravellerAllotment/ViewTraveller";
import AddTraveller from "./TravellerAllotment/AddTraveller";
import ViewCost from "./CostMaster/ViewCost";
import Dashboard from "./Dashboard";
import LeaveRequest from "./LeaveRequest";
import BusLocation from "./BusLocation";
import StudentAttendance from "./StudentAttendance";

const Home = () => {
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date());
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [activeView, setActiveView] = useState("Dashboard");
  const [dropdowns, setDropdowns] = useState({
    overview: true,
    vehicle: true
  });
  const [counts, setCounts] = useState({
    vehicle: 0,
    route: 0,
    traveller: 0,
    driver: 0,
    stage: 0
  });

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [vehicleRes, routeRes, travellerRes, driverRes, stageRes] =
          await Promise.all([
            axios.get(`${API_URL}/count/vehicle`),
            axios.get(`${API_URL}/count/route`),
            axios.get(`${API_URL}/count/traveller`),
            axios.get(`${API_URL}/count/driver`),
            axios.get(`${API_URL}/count/stage`)
          ]);

        setCounts({
          vehicle: vehicleRes.data.count,
          route: routeRes.data.count,
          traveller: travellerRes.data.count,
          driver: driverRes.data.count,
          stage: stageRes.data.count
        });
      } catch (error) {
        console.error("Failed to fetch dashboard counts", error);
      }
    };

    fetchCounts();
  }, []);

  const openView = (label, component) => {
    setActiveView(label);
    setSelectedComponent(component);
  };

  const showDashboard = () => {
    setActiveView("Dashboard");
    setSelectedComponent(null);
  };

  const handleDashboardCardClick = (type) => {
    switch (type) {
      case "vehicles":
        openView("Vehicle Records", <ViewVehicle />);
        break;
      case "routes":
        openView("Route Records", <ViewRoute />);
        break;
      case "travellers":
        openView("Traveller Records", <ViewTraveller />);
        break;
      case "drivers":
        openView("Driver Records", <ViewDriver />);
        break;
      case "stages":
        openView("Stage Records", <ViewStage />);
        break;
      default:
        break;
    }
  };

  const handleOpenTracking = () => {
    openView("Live Bus Tracking", <BusLocation />);
  };

  const toggleDropdown = (key) => {
    setDropdowns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const formattedDate = time.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const formattedTime = time.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  const navigationSections = [
    {
      name: "overview",
      title: "Overview",
      icon: FaHome,
      items: [{ label: "Dashboard", action: showDashboard, type: "view" }]
    },
    {
      name: "vehicle",
      title: "Vehicle Master",
      icon: FaBus,
      items: [
        { label: "View Vehicles", action: () => openView("Vehicle Records", <ViewVehicle />), type: "view" },
        { label: "Add Vehicle", action: () => openView("Add Vehicle", <AddVehicle />), type: "add" },
        { label: "View Permit", action: () => openView("Permit Records", <ViewPermit />), type: "view" },
        { label: "Add Permit", action: () => openView("Add Permit", <AddPermit />), type: "add" },
        { label: "View Insurance", action: () => openView("Insurance Records", <ViewInsurance />), type: "view" },
        { label: "Add Insurance", action: () => openView("Add Insurance", <AddInsurance />), type: "add" },
        { label: "View FC", action: () => openView("Fitness Certificate Records", <ViewFC />), type: "view" },
        { label: "Add FC", action: () => openView("Add Fitness Certificate", <AddFC />), type: "add" }
      ]
    },
    {
      name: "route",
      title: "Route Management",
      icon: FaRoute,
      items: [
        { label: "View Routes", action: () => openView("Route Records", <ViewRoute />), type: "view" },
        { label: "Add Route", action: () => openView("Add Route", <AddRoute />), type: "add" }
      ]
    },
    {
      name: "stage",
      title: "Stage Management",
      icon: FaMapMarkerAlt,
      items: [
        { label: "View Stages", action: () => openView("Stage Records", <ViewStage />), type: "view" },
        { label: "Add Stage", action: () => openView("Add Stage", <AddStage />), type: "add" }
      ]
    },
    {
      name: "driver",
      title: "Driver Administration",
      icon: FaUserTie,
      items: [
        { label: "View Drivers", action: () => openView("Driver Records", <ViewDriver />), type: "view" },
        { label: "Add Driver", action: () => openView("Add Driver", <AddDriver />), type: "add" },
        { label: "Leave Requests", action: () => openView("Leave Requests", <LeaveRequest />), type: "view" }
      ]
    },
    {
      name: "studentAttendance",
      title: "Student Attendance",
      icon: FaUsers,
      items: [
        { label: "View Attendance", action: () => openView("Student Attendance", <StudentAttendance />), type: "view" }
      ]
    },
    {
      name: "traveller",
      title: "Traveller Management",
      icon: FaUsers,
      items: [
        { label: "View Travellers", action: () => openView("Traveller Records", <ViewTraveller />), type: "view" },
        { label: "Add Traveller", action: () => openView("Add Traveller", <AddTraveller />), type: "add" }
      ]
    },
    {
      name: "tracking",
      title: "Tracking",
      icon: FaMap,
      items: [{ label: "Live Bus Location", action: handleOpenTracking, type: "view" }]
    },
    {
      name: "cost",
      title: "Cost Monitoring",
      icon: FaDollarSign,
      items: [{ label: "View Costs", action: () => openView("Cost Records", <ViewCost />), type: "view" }]
    }
  ];

  const DropdownSection = ({ icon: Icon, title, name, items }) => (
    <section className="nav-section">
      <button
        type="button"
        className={`dropdown-toggle ${dropdowns[name] ? "open" : ""}`}
        onClick={() => toggleDropdown(name)}
      >
        <span className="dropdown-label">
          <span className="dropdown-icon-shell">
            <Icon />
          </span>
          <span>{title}</span>
        </span>
        {dropdowns[name] ? <FaCaretUp /> : <FaCaretDown />}
      </button>

      {dropdowns[name] && (
        <div className="dropdown-menu">
          {items.map(({ label, action, type }) => (
            <button
              key={label}
              type="button"
              className={`nav-item ${activeView === label ? "active" : ""}`}
              onClick={action}
            >
              {type === "add" ? <FaPlus /> : <FaFileAlt />}
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="home-layout">
      <header className="home-header">
        <div className="home-header-copy">
          <p className="home-header-kicker">National Engineering College</p>
          <h1 className="home-header-title">Transport Management Portal</h1>
          <p className="home-header-subtitle">Academic mobility operations, fleet records, and daily administration</p>
        </div>

        <div className="home-header-meta">
          <div className="live-clock">
            <span className="clock-label">Campus Time</span>
            <strong>{formattedTime}</strong>
            <span>{formattedDate}</span>
          </div>
          <button
            type="button"
            className="logout-btn"
            onClick={() => {
              localStorage.removeItem("vehicleId");
              navigate("/");
            }}
          >
            <FaSignOutAlt className="logout-icon" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <div className="home-container">
        <aside className="sidebar">
          <nav className="sidebar-nav">
            {navigationSections.map((section) => (
              <DropdownSection key={section.name} {...section} />
            ))}
          </nav>
        </aside>

        <main className="content-area">
          <div className="content-topbar">
            <div>
              {(selectedComponent || activeView !== "Dashboard") && <h2>{activeView}</h2>}
            </div>
            {selectedComponent ? (
              <button type="button" className="secondary-action" onClick={showDashboard}>
                Back to Dashboard
              </button>
            ) : null}
          </div>

          <section className="content-panel">
            {selectedComponent ? (
              <div className="form-container">{selectedComponent}</div>
            ) : (
              <Dashboard
                counts={counts}
                onCardClick={handleDashboardCardClick}
                onOpenTracking={handleOpenTracking}
              />
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default Home;
