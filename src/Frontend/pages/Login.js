import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import { API_URL } from '../config';
import "../styles/Login.css";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("admin");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await axios({
        method: 'post',
        url: `${API_URL}/login`,
        data: {
          username: username.trim(),
          password: password.trim(),
          role
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const { data } = response;
      
      if (data.success) {
        if (role === 'admin') {
          localStorage.setItem('adminEmail', data.adminInfo.email);
          localStorage.setItem('isAdmin', 'true');
          navigate('/home');
        } else {
          localStorage.setItem('vehicleId', data.driverInfo.vehicleId);
          localStorage.setItem('staffcode', data.driverInfo.staffcode);
          localStorage.setItem('isDriver', 'true');
          navigate('/driver-dashboard');
        }
      }
    } catch (error) {
      console.error('Login Error:', error);
      setError(error.response?.data?.message || 'Invalid credentials');
    }
  };

  return (
    <div className="login-container">
      <div className="header">
        <img src="/Images/Logo.png" alt="Left Logo" className="logo left-logo" />
        <div className="header-content">
          <h1>National Engineering College</h1>
          <p>
            (An Autonomous Institution Affiliated to Anna University Chennai)
            <br />
            K.R. Nagar, Kovilpatti - 628503, Thoothukudi Dist. Tamilnadu
            <br />
            Phone: 04632 - 222502, 230227 | Email:{" "}
            <a href="mailto:principal@nec.edu.in" className="header-link">
              principal@nec.edu.in
            </a>{" "}
            | Web:{" "}
            <a href="https://www.nec.edu.in" target="_blank" rel="noopener noreferrer" className="header-link">
              www.nec.edu.in
            </a>
          </p>
        </div>
        <img src="/Images/Founder.jpg" alt="Right Logo" className="logo right-logo" />
      </div>

      <div className="login">
        <div className="login-box">
          <h1>Login</h1>
          <form onSubmit={handleLogin}>
            <div className="role-selection">
              <label>
                <input
                  type="radio"
                  value="admin"
                  checked={role === "admin"}
                  onChange={(e) => setRole(e.target.value)}
                />
                Admin
              </label>
              <label>
                <input
                  type="radio"
                  value="driver"
                  checked={role === "driver"}
                  onChange={(e) => setRole(e.target.value)}
                />
                Driver
              </label>
            </div>

            <div className="form-group">
              <label>{role === "driver" ? "Bus Number" : "User Name"}</label>
              <input
                type="text"
                placeholder={role === "driver" ? "Enter Bus Number" : "Enter User Name"}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="stay-signed-in">
              <input type="checkbox" id="staySignedIn" />
              <label htmlFor="staySignedIn">Stay signed in</label>
            </div>

            <button type="submit" className="login-button">Login</button>

            {error && <div className="error-message" style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{error}</div>}

            <div className="forgot-password">
              <a href="#">Forgot password / username</a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
