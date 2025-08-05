import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "./SideBar";
import axios from "./api/axios";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "./ItineraryView.css";

// 📍 Custom Pin Icon
const markerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
});

export default function ItineraryView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [itinerary, setItinerary] = useState(null);

  useEffect(() => {
    axios.get(`/itineraries/${id}`).then((res) => {
      setItinerary(res.data);
    });
  }, [id]);

  if (!itinerary) {
    return <p style={{ textAlign: "center", marginTop: "50px" }}>Loading itinerary...</p>;
  }

  return (
    <div className="itinerary-view-page">
      <Sidebar />

      <div className="itinerary-view-container">
        {/* ✅ HEADER */}
<div className="view-header">
  <h1>🌍 {itinerary.title}</h1>
  <p className="trip-dates">
    📅 {new Date(itinerary.startDate).toLocaleDateString()} –{" "}
    {new Date(itinerary.endDate).toLocaleDateString()}
  </p>

  {/* ✅ BUTTON ROW */}
  <div className="button-row">
    <button className="edit-btn" onClick={() => navigate(`/itineraries/${id}/edit`)}>
      ✏ Edit
    </button>
    <button className="back-btn" onClick={() => navigate("/itineraries")}>
      ↩ Back
    </button>
  </div>
</div>



        {/* ✅ DAYS LIST */}
        {itinerary.days.map((day, index) => (
          <div className="day-card" key={index}>
            <h2 className="day-title">
               Day {day.day} – {new Date(day.date).toDateString()}
            </h2>
            {day.stops.map((stop, i) => (
              <div className="stop-card" key={i}>
                <img src={stop.image} alt={stop.name} className="stop-image" />
                <div className="stop-info">
                  <h3>{stop.name}</h3>
                  {stop.note && <p className="stop-note">📝 {stop.note}</p>}
                </div>
              </div>
            ))}
          </div>
        ))}

        {/*  MAP SECTION */}
        <div className="map-card">
          <h2 className="map-title">🗺 Trip Map</h2>
          <MapContainer
            center={[48.8566, 2.3522]} // Default to Paris
            zoom={12}
            style={{ height: "350px", width: "100%", borderRadius: "12px" }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="© OpenStreetMap contributors"
            />
            {itinerary.days.flatMap((day) =>
              day.stops
                .filter((stop) => stop.lat && stop.lon)
                .map((stop, idx) => (
                  <Marker key={idx} position={[stop.lat, stop.lon]} icon={markerIcon}>
                    <Popup>{stop.name}</Popup>
                  </Marker>
                ))
            )}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
