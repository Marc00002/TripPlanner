import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "./api/axios";
import Sidebar from "./SideBar";
import "./ItinerariesPage.css";

export default function ItinerariesPage() {
  const [itineraries, setItineraries] = useState([]);
  const [filteredItineraries, setFilteredItineraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState("newest");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchItineraries = async () => {
      try {
        const res = await axios.get("/itineraries");
        setItineraries(res.data);
        setFilteredItineraries(res.data);
      } catch (err) {
        console.error(" Error fetching itineraries:", err);
        alert(" Failed to load itineraries. Please log in again.");
      } finally {
        setLoading(false);
      }
    };
    fetchItineraries();
  }, []);

  //  Filter by search
  useEffect(() => {
    let filtered = itineraries.filter((it) =>
      it.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    //  Sorting
    if (sortOption === "newest") {
      filtered = filtered.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
    } else if (sortOption === "oldest") {
      filtered = filtered.sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );
    } else if (sortOption === "a-z") {
      filtered = filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortOption === "z-a") {
      filtered = filtered.sort((a, b) => b.title.localeCompare(a.title));
    }

    setFilteredItineraries(filtered);
  }, [searchQuery, sortOption, itineraries]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this itinerary?")) return;
    try {
      await axios.delete(`/itineraries/${id}`);
      const updated = itineraries.filter((item) => item._id !== id);
      setItineraries(updated);
      setFilteredItineraries(updated);
    } catch (err) {
      console.error(err);
      alert(" Failed to delete itinerary.");
    }
  };

  return (
    <div className="itineraries-page">
      <Sidebar />
      <div className="itineraries-container">
        <h1 className="page-title"> Your Travel Itineraries</h1>
        <p className="page-subtitle">
          Plan, edit, and revisit your trips – all in one place.
        </p>

        

        {/*  Filter & Sort Controls */}
        <div className="controls-bar">

          <button
            className="create-btn"
            onClick={() => navigate("/itineraries/new")}
          >
            ➕ New Itinerary
          </button>

          <input
            type="text"
            placeholder="🔍 Search itineraries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />

          <select
            className="sort-select"
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
          >
            <option value="newest"> Newest First</option>
            <option value="oldest"> Oldest First</option>
            <option value="a-z"> A → Z</option>
            <option value="z-a"> Z → A</option>
          </select>
          
        </div>

        {loading ? (
          <div className="loading-state">Loading your adventures...</div>
        ) : filteredItineraries.length === 0 ? (
          <div className="empty-state">
            <img
              src="https://cdn-icons-png.flaticon.com/512/854/854894.png"
              alt="No Itineraries"
              className="empty-illustration"
            />
            <h2>No Itineraries Found</h2>
            <p>Try adjusting your search or create a new itinerary.</p>
            <button
              className="create-btn"
              onClick={() => navigate("/itineraries/new")}
            >
              ➕ Create New Itinerary
            </button>
          </div>
        ) : (
          <div className="itineraries-grid">
            {filteredItineraries.map((itinerary) => (
<div className="itinerary-card" key={itinerary._id}>
  <div className="card-banner">
    🗺 {itinerary.title}
  </div>
  <div className="card-body">
    <p className="date-range">
      📅 {new Date(itinerary.startDate).toLocaleDateString()} –{" "}
      {new Date(itinerary.endDate).toLocaleDateString()}
    </p>
    {itinerary.days.slice(0, 2).map((day) => (
      <p key={day._id} className="card-preview">
        <strong>Day {day.day}:</strong>{" "}
        {day.stops.slice(0, 2).map((stop) => stop.name).join(", ") || "No stops added"}
      </p>
    ))}
  </div>
  <div className="card-actions">
    <button className="view-btn" onClick={() => navigate(`/itineraries/${itinerary._id}`)}>
      🔍 View
    </button>
    <button className="delete-btn" onClick={() => handleDelete(itinerary._id)}>
      🗑 Delete
    </button>
  </div>
</div>

            ))}
          </div>
        )}
      </div>
    </div>
  );
}
