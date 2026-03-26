import React, { useState, useEffect } from "react";
import { useNavigate, Outlet } from "react-router-dom";
import {
  FaBus, FaRoute, FaUserTie, FaUsers, FaSignOutAlt, FaMapMarkerAlt,
  FaFileAlt, FaPlus, FaCaretDown, FaCaretUp, FaDollarSign, FaHome, FaMap
} from "react-icons/fa";
import axios from "axios";
import { API_URL } from '../config';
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
  const [dropdowns, setDropdowns] = useState({});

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
        const [
          vehicleRes,
          routeRes,
          travellerRes,
          driverRes,
          stageRes
        ] = await Promise.all([
          axios.get(`${API_URL}/count/vehicle`),
          axios.get(`${API_URL}/count/route`),
          axios.get(`${API_URL}/count/traveller`),
          axios.get(`${API_URL}/count/driver`),
          axios.get(`${API_URL}/count/stage`)
        ]);

        const newCounts = {
          vehicle: vehicleRes.data.count,
          route: routeRes.data.count,
          traveller: travellerRes.data.count,
          driver: driverRes.data.count,
          stage: stageRes.data.count
        };

        // Step 1: Save the fetched counts
        setCounts(newCounts);

        // Step 2: Show Dashboard (home view) by default
// setSelectedComponent removed - dashboard renders conditionally below
      } catch (error) {
        console.error("Failed to fetch dashboard counts", error);
      }
    };

    fetchCounts();
  }, []);


  const [selectedType, setSelectedType] = useState(null);
  const [galleryData, setGalleryData] = useState([]);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const getItemTitle = (item) => {
    switch (selectedType) {
      case 'vehicles':
        return `Vehicle ${item.vehicleid}`;
      case 'routes':
        return `Route ${item.routeid}`;
      case 'travellers':
        return `Traveller ${item.rollno}`;
      case 'drivers':
        return `Driver ${item.staffcode}`;
      case 'stages':
        return `Stage ${item.stageid || item.stagename}`;
      default:
        return 'Item';
    }
  };

  const getItemSubtitle = (item) => {
    switch (selectedType) {
      case 'vehicles':
        return item.registrationno || 'N/A';
      case 'routes':
        return item.routename || 'N/A';
      case 'travellers':
        return item.name || 'N/A';
      case 'drivers':
        return item.staffname || 'N/A';
      case 'stages':
        return item.stagename || 'N/A';
      default:
        return 'Details';
    }
  };

  const handleDashboardCardClick = async (type) => {
    setSelectedType(type);
    try {
      let data;
      switch (type) {
        case 'vehicles':
          const vehicleRes = await axios.get(`${API_URL}/getVehicle`);
          data = vehicleRes.data;
          break;
        case 'routes':
          const routeRes = await axios.get(`${API_URL}/getRoute`);
          data = routeRes.data;
          break;
        case 'travellers':
          const travellerRes = await axios.get(`${API_URL}/getTraveller`);
          data = travellerRes.data;
          break;
        case 'drivers':
          const driverRes = await axios.get("http://localhost:5000/getdrivers");
          data = driverRes.data;
          break;
        case 'stages':
          const stageRes = await axios.get("http://localhost:5000/getStage");
          data = stageRes.data;
          break;
        default:
          return;
      }
      setGalleryData(data);
    } catch (error) {
      console.error(`Failed to fetch ${type}:`, error);
    }
  };


  const handleGalleryItemClick = (item) => {
    setSelectedItem(item);
    setShowDetailsModal(true);
  };

  const handleBackToDashboard = () => {
    setSelectedType(null);
    setGalleryData([]);
  };

  const renderGridImage = (item, type) => {
    const imgStyle = {
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      objectFit: 'cover',
      marginBottom: '20px',
      display: 'block',
      marginLeft: 'auto',
      marginRight: 'auto'
    };

    const iconStyle = {
      fontSize: '48px',
      marginBottom: '20px',
      display: 'block',
      marginLeft: 'auto',
      marginRight: 'auto'
    };

    switch (type) {
      case 'drivers':
        const driverImg = item.imageUrl || (item.photo ? `data:image/jpeg;base64,${item.photo}` : null);
        if (driverImg) {
          return (
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <img 
                src={driverImg} 
                alt="Driver" 
                style={imgStyle} 
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentNode.querySelector('.fallback-icon').style.display = 'block';
                }}
              />
              <FaUserTie 
                className="fallback-icon"
                style={{...iconStyle, display: 'none', position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)' }} 
              />
            </div>
          );
        }
        return <FaUserTie style={iconStyle} />;
      case 'routes':
        return <FaRoute style={iconStyle} />;
      case 'vehicles':
        return <FaBus style={iconStyle} />;
      case 'travellers':
        return <FaUsers style={iconStyle} />;
      case 'stages':
        return <FaMapMarkerAlt style={iconStyle} />;
      default:
        return <FaBus style={iconStyle} />;
    }
  };



  const toggleDropdown = (key) => {
    setDropdowns((prev) => ({ ...prev, [key]: !prev[key] }));
  };


  const DropdownSection = ({ icon: Icon, title, name, items }) => (
    <div className="dropdown">
      <div className="dropdown-toggle" onClick={() => toggleDropdown(name)}>
        <Icon /> {title} {dropdowns[name] ? <FaCaretUp /> : <FaCaretDown />}
      </div>
      {dropdowns[name] && (
        <div className="dropdown-menu">
          {items.map(({ label, component }, i) => (
            <button key={i} onClick={() => setSelectedComponent(component)}>
              {label.includes("Add") ? <FaPlus /> : <FaFileAlt />} {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="home-layout">
      <div className="home-header">
        <h1 className="home-header-title">National Engineering College</h1>
        <div className="live-clock">{time.toLocaleTimeString()}</div>
        <button
          className="logout-btn"
          onClick={() => {
            localStorage.removeItem("vehicleId");
            navigate("/");
          }}
        >
          <FaSignOutAlt className="logout-icon" />
        </button>
      </div>

      <div className="home-container">
        <div className="sidebar">
          <DropdownSection
            icon={FaHome}
            title="Home"
            name="home"
            items={[{ label: "Dashboard", component: <Dashboard counts={counts} onCardClick={handleDashboardCardClick} /> }]}
          />


          <DropdownSection
            icon={FaBus}
            title="Vehicle Master"
            name="vehicle"
            items={[
              { label: "View", component: <ViewVehicle /> },
              { label: "Add", component: <AddVehicle /> },
              { label: "View Permit", component: <ViewPermit /> },
              { label: "Add Permit", component: <AddPermit /> },
              { label: "View Insurance", component: <ViewInsurance /> },
              { label: "Add Insurance", component: <AddInsurance /> },
              { label: "View FC", component: <ViewFC /> },
              { label: "Add FC", component: <AddFC /> },
            ]}
          />

          <DropdownSection
            icon={FaRoute}
            title="Route"
            name="route"
            items={[
              { label: "View", component: <ViewRoute /> },
              { label: "Add", component: <AddRoute /> },
            ]}
          />

          <DropdownSection
            icon={FaMapMarkerAlt}
            title="Stage"
            name="stage"
            items={[
              { label: "View", component: <ViewStage /> },
              { label: "Add", component: <AddStage /> },
            ]}
          />

          <DropdownSection
            icon={FaUserTie}
            title="Driver"
            name="driver"
            items={[
              { label: "View", component: <ViewDriver /> },
              { label: "Add", component: <AddDriver /> },
              { label: "Leave Requests", component: <LeaveRequest /> },
            ]}
          />

          <DropdownSection
            icon={FaUsers}
            title="Student Attendance"
            name="student_attendance"
            items={[
              { label: "View Attendance", component: <StudentAttendance /> },
            ]}
          />

          <DropdownSection
            icon={FaUsers}
            title="Traveller"
            name="traveller"
            items={[
              { label: "View", component: <ViewTraveller /> },
              { label: "Add", component: <AddTraveller /> },
            ]}
          />
          <DropdownSection
            icon={FaMap}
            title="Tracking"
            name="tracking"
            items={[
              { label: "Live Bus Location", component: <BusLocation /> }
            ]}
          />

          <DropdownSection
            icon={FaDollarSign}
            title="Cost"
            name="cost"
            items={[{ label: "View", component: <ViewCost /> }]}
          />
        </div>

        <div className="content-area">
          {selectedComponent ? (
            <div className="form-container">{selectedComponent}</div>
          ) : selectedType ? (
            <div style={{ padding: '40px 20px', minHeight: 'calc(100vh - 80px)' }}>
              <button 
                onClick={handleBackToDashboard}
                style={{
                  backgroundColor: '#667eea',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  marginBottom: '30px',
                  fontSize: '16px'
                }}
              >
                ← Back to Dashboard
              </button>
              <div className="blog-container">
                {galleryData.map((item, index) => (
                  <div key={index} className="blog-card" style={{ cursor: 'pointer' }} onClick={() => handleGalleryItemClick(item)}>
                    {renderGridImage(item, selectedType)}
                    <h3>{getItemTitle(item)}</h3>
                    <p>{getItemSubtitle(item)}</p>
                  </div>
                ))}

              </div>
              {showDetailsModal && selectedItem && (
                <div style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: 'rgba(0,0,0,0.6)',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  zIndex: 1000
                }}>
                  <div style={{
                    backgroundColor: 'white',
                    padding: '40px',
                    borderRadius: '16px',
                    width: '80%',
                    maxWidth: '700px',
                    maxHeight: '90vh',
                    overflowY: 'auto'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
                      <h2 style={{ margin: 0 }}>Details</h2>
                      <button 
                        onClick={() => setShowDetailsModal(false)}
                        style={{
                          background: 'none',
                          border: 'none',
                          fontSize: '24px',
                          cursor: 'pointer'
                        }}
                      >
                        ×
                      </button>
                    </div>
                    <div style={{ lineHeight: '2', fontSize: '16px' }}>
                      {Object.entries(selectedItem).map(([key, value]) => (
                        <div key={key} style={{ marginBottom: '12px' }}>
                          <strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</strong> {value || 'N/A'}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Dashboard counts={counts} onCardClick={handleDashboardCardClick} />
          )}
        </div>


      </div>
    </div>
  );
};

export default Home;
