// src/Pages/Dashboard.js
import React from "react";
import { FaBus, FaRoute, FaUsers, FaUserTie, FaMapMarkerAlt, FaMap } from "react-icons/fa";
import { Link } from "react-router-dom";
import "../styles/Dashboard.css";

const Dashboard = ({ counts, onCardClick }) => {
  const handleCardClick = (type) => {
    onCardClick(type);
  };

  return (
    <div className="blog-container">
      <div className="blog-card" onClick={() => handleCardClick('vehicles')}>
        <FaBus className="blog-icon" />
        <h3>Total Vehicles</h3>
        <p>{counts.vehicle}</p>
      </div>
      <div className="blog-card" onClick={() => handleCardClick('routes')}>
        <FaRoute className="blog-icon" />
        <h3>Total Routes</h3>
        <p>{counts.route}</p>
      </div>
      <div className="blog-card" onClick={() => handleCardClick('travellers')}>
        <FaUsers className="blog-icon" />
        <h3>Total Travellers</h3>
        <p>{counts.traveller}</p>
      </div>
      <div className="blog-card" onClick={() => handleCardClick('drivers')}>
        <FaUserTie className="blog-icon" />
        <h3>Total Drivers</h3>
        <p>{counts.driver}</p>
      </div>
      <div className="blog-card" onClick={() => handleCardClick('stages')}>
        <FaMapMarkerAlt className="blog-icon" />
        <h3>Total Stages</h3>
        <p>{counts.stage}</p>
      </div>
      <Link to="/home/buslocation" className="blog-card-link">
        <div className="blog-card">
          <FaMap className="blog-icon" />
          <h3>Bus Live Location</h3>
          <p>Track buses in real-time</p>
        </div>
      </Link>
    </div>
  );
};

export default Dashboard;

