import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "./api/axios";
import Sidebar from "./SideBar";
import "./ItineraryPageDetails.css";

export default function ItineraryDetailsPage() {
  const { id } = useParams();
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchItinerary = async () => {
      try {
        const res = await axios.get(`/itineraries/${id}`);
        setItinerary(res.data);
      } catch (err) {
        console.error(" Error fetching itinerary details:", err);
        alert(" Failed to load itinerary. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchItinerary();
  }, [id]);

  if (loading) return <div className="loading-state">Loading itinerary...</div>;

  if (!itinerary)
    return (
      <div className="empty-state">
        <h2>Itinerary Not Found</h2>
        <button className="back-btn" onClick={() => navigate("/itineraries")}>
          ⬅ Back to Itineraries
        </button>
      </div>
    );

  return (
    <div className="itinerary-details-page">
      <Sidebar />

      <div className="details-container">
        {/* 🏷 HEADER */}
        <div className="details-header">
          <h1>🗺 {itinerary.title}</h1>
          <p className="date-range">
            📅 {new Date(itinerary.startDate).toLocaleDateString()} –{" "}
            {new Date(itinerary.endDate).toLocaleDateString()}
          </p>
          <button className="back-btn" onClick={() => navigate("/itineraries")}>
            ⬅ Back
          </button>
        </div>

        {/* 📆 Days & Stops */}
        <div className="days-list">
          {itinerary.days.map((day) => (
            <div key={day._id} className="day-card">
              <h2>📍 Day {day.day} – {new Date(day.date).toLocaleDateString()}</h2>
              {day.stops.length > 0 ? (
                <ul className="stops-list">
                  {day.stops.map((stop, idx) => (
                    <li key={idx} className="stop-item">
                      <img
                        src={stop.image || "https://via.placeholder.com/100"}
                        alt={stop.name}
                        className="stop-img"
                      />
                      <div className="stop-info">
                        <h3>{stop.name}</h3>
                        {stop.note && <p className="note">📝 {stop.note}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="no-stops">No stops added for this day.</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
