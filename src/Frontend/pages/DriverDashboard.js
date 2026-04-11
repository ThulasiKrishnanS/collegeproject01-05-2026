import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaUser, FaUserEdit, FaClipboardList, FaCalendarAlt, FaQuestionCircle, FaSignOutAlt } from 'react-icons/fa';
import DriverPageHeader from '../components/DriverPageHeader';
import '../styles/DriverDashboard.css';

const DriverDashboard = () => {
  const [driverData, setDriverData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const vehicleId = localStorage.getItem('vehicleId');

  useEffect(() => {
    if (!vehicleId) {
      navigate('/login');
      return;
    }

    const fetchDrivers = async () => {
      try {
        const response = await axios.get("http://localhost:5000/getdrivers");
        const drivers = response.data;
        const matchedDriver = drivers.find(driver => String(driver.vehicleid) === String(vehicleId));
        if (matchedDriver) {
          setDriverData(matchedDriver);
        } else {
          setError("Driver not found");
        }
        setLoading(false);
      } catch (err) {
        setError('Failed to load driver data');
        setLoading(false);
      }
    };

    fetchDrivers();
  }, [vehicleId, navigate]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

return (
    <div className="driver-dashboard-container">
      <div className="driver-header">
        <div className="driver-header-content">
          {driverData && driverData.imageUrl && driverData.imageUrl.length > 100 && (
            <img src={driverData.imageUrl} alt="Driver" className="driver-avatar" />
          )}
          <div>
            <h1>Driver Dashboard</h1>
          </div>
        </div>
        <button className="logout-btn" onClick={() => {
          localStorage.removeItem('vehicleId');
          localStorage.removeItem('staffcode');
          localStorage.removeItem('isDriver');
          navigate('/login');
        }}>
          <FaSignOutAlt /> Logout
        </button>
      </div>

      <DriverPageHeader />

      <div className="blog-container">
        <div className="blog-card" onClick={() => navigate('/driver-profile')}>
          <FaUser className="blog-icon" />
          <h3>Driver Profile</h3>
          <p>View your personal details</p>
        </div>

        <div className="blog-card" onClick={() => navigate('/edit-driver-profile')}>
          <FaUserEdit className="blog-icon" />
          <h3>Edit Profile</h3>
          <p>Update your information</p>
        </div>

        <div className="blog-card" onClick={() => navigate('/driver-attendance')}>
          <FaClipboardList className="blog-icon" />
          <h3>Student Attendance</h3>
          <p>Manage student attendance</p>
        </div>

        <div className="blog-card" onClick={() => navigate('/leave-request')}>
          <FaCalendarAlt className="blog-icon" />
          <h3>Leave Request</h3>
          <p>Apply for leave</p>
        </div>

        <div className="blog-card" onClick={() => navigate('/driver-query')}>
          <FaQuestionCircle className="blog-icon" />
          <h3>Query</h3>
          <p>Raise a query or issue</p>
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;
