import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import io from 'socket.io-client';
import axios from 'axios';
import { API_URL, SOCKET_URL } from '../config';
import '../styles/BusLocation.css';

const BusLocation = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [deviceLocation, setDeviceLocation] = useState(null);
  const [userAddress, setUserAddress] = useState('');
  const [deviceAddress, setDeviceAddress] = useState('');
  const [socket, setSocket] = useState(null);

  // Custom bus icon
  const busIcon = L.divIcon({
    html: '🚌',
    className: 'custom-bus-icon',
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  });

  useEffect(() => {
    fetchLocations();

    // Initialize Socket.IO connection for real-time updates
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    newSocket.on('locationUpdate', (data) => {
      console.log('Real-time location update:', data);
      setLocations(prevLocations => {
        const existingIndex = prevLocations.findIndex(loc => loc.vehicleid === data.busId);
        if (existingIndex !== -1) {
          // Update existing location
          const updatedLocations = [...prevLocations];
          updatedLocations[existingIndex] = {
            ...updatedLocations[existingIndex],
            latitude: data.latitude,
            longitude: data.longitude,
            speed: data.speed,
            timestamp: data.timestamp
          };
          return updatedLocations;
        } else {
          // Add new location
          return [...prevLocations, {
            vehicleid: data.busId,
            latitude: data.latitude,
            longitude: data.longitude,
            speed: data.speed,
            timestamp: data.timestamp,
            registrationno: `Vehicle ${data.busId}`,
            drivername: 'Unknown'
          }];
        }
      });
    });

    // Refresh locations every 30 seconds
    const interval = setInterval(fetchLocations, 30000);
    return () => {
      clearInterval(interval);
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    fetchDeviceLocation();
    // Refresh device location every 30 seconds
    const interval = setInterval(fetchDeviceLocation, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setUserLocation({ lat, lng });
          // Fetch address
          try {
            const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            setUserAddress(response.data.display_name || 'Address not found');
          } catch (error) {
            console.error('Error fetching address:', error);
            setUserAddress('Unable to fetch address');
          }
        },
        (error) => {
          console.error('Error getting user location:', error);
        }
      );
    } else {
      console.error('Geolocation is not supported by this browser.');
    }
  }, []);

  const fetchDeviceLocation = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/getDeviceLocation/862223055557644`);
      const device = response.data;
      setDeviceLocation({ lat: device.latitude, lng: device.longitude });
      // Fetch address
      try {
        const addrResponse = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${device.latitude}&lon=${device.longitude}`);
        setDeviceAddress(addrResponse.data.display_name || 'Address not found');
      } catch (error) {
        console.error('Error fetching address:', error);
        setDeviceAddress('Unable to fetch address');
      }
    } catch (error) {
      console.error('Error fetching device location:', error);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/getLocations`);
      // Filter to ensure unique vehicleid to avoid duplicate keys
      const uniqueLocations = response.data.filter((loc, index, self) =>
        self.findIndex(l => l.vehicleid === loc.vehicleid) === index
      );
      setLocations(uniqueLocations);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching locations:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading bus locations...</div>;
  }

  return (
    <div className="bus-location-container">
      <h2>Live Bus Locations</h2>
      <div className="map-container">
        <MapContainer
          center={[9.9252, 78.1198]} // Default center (Tirunelveli coordinates)
          zoom={10}
          style={{ height: '600px', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          {locations.map((location) => (
            <Marker
              key={location.vehicleid}
              position={[location.latitude, location.longitude]}
              icon={busIcon}
            >
              <Popup>
                <div>
                  <strong>Bus No: {location.vehicleid}</strong><br />
                  <strong>Vehicle:</strong> {location.registrationno || 'N/A'}<br />
                  Driver: {location.drivername || 'Not assigned'}<br />
                  Speed: {location.speed ? `${location.speed} km/h` : 'N/A'}<br />
                  Last Updated: {new Date(location.timestamp).toLocaleString()}
                </div>
              </Popup>
            </Marker>
          ))}
          {userLocation && (
            <Marker
              position={[userLocation.lat, userLocation.lng]}
            >
              <Popup>
                <div>
                  <strong>Your Location</strong><br />
                  {userAddress || 'Fetching address...'}
                </div>
              </Popup>
            </Marker>
          )}
          {deviceLocation && (
            <Marker
              position={[deviceLocation.lat, deviceLocation.lng]}
            >
              <Popup>
                <div>
                  <strong>Device Location (IMEI: 862223055557644)</strong><br />
                  Model: M2010J19SI<br />
                  {deviceAddress || 'Fetching address...'}
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
      <div className="location-list">
        <h3>Bus Details</h3>
        {locations.length === 0 ? (
          <p>No active buses found.</p>
        ) : (
          <ul>
            {locations.map((location) => (
              <li key={location.vehicleid}>
                <strong>Bus No: {location.vehicleid}</strong> - {location.registrationno ? `Reg No: ${location.registrationno}` : 'Reg No: N/A'} - Driver: {location.drivername || 'N/A'} - Speed: {location.speed || 'N/A'} km/h
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default BusLocation;
