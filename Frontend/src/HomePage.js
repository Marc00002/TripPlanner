import React from "react";
import { useNavigate } from "react-router-dom";
import 'bootstrap/dist/css/bootstrap.min.css';
import './HomePage.css';
import Sidebar from "./SideBar";

export default function HomePage() {
    const navigate = useNavigate();

  //  Go to Destinations (No auth needed)
  const goToDestinations = () => {
    navigate("/destinations");
  };

  //  Go to my itineraries (Auth check)
  const goToItinerary = () => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/itineraries");
    } else {
      alert(" You must log in first to plan your trip!");
      navigate("/"); // redirect to login page
    }
  };
  return (
    
    <div className="home-container">
      <Sidebar />

      {/* HERO SECTION */}
      <div className="hero-section">
        <div className="overlay">
          <h1>Discover Your Next Adventure</h1>
          <p>Find the best destinations, reviews, and experiences around the world.</p>
          <div className="home-search">
            <input 
              type="text" 
              placeholder="Where do you want to go?" 
              className="search-input"
            />
            <button className="search-btn">Search</button>
          </div>
        </div>
      </div>

      {/* FEATURE CARDS */}
      <section className="home-sections">
        <div className="card feature-card" onClick={goToDestinations}>
          <img src="https://media.timeout.com/images/106251733/image.jpg" alt="Destinations" />
          <h3>Top Destinations</h3>
          <p>Explore trending spots worldwide.</p>
        </div>

        <div className="card feature-card" onClick={goToItinerary}>
          <img src="https://a.storyblok.com/f/112937/568x463/d0553a9a38/want_to_travel_next_summer_parent_web.jpg/m/620x0/filters:quality(70)/" alt="Plan Your Trip" />
          <h3>Plan Your Trip</h3>
          <p>Organize your itinerary and save your favorite places.</p>
        </div>

        <div className="card feature-card">
          <img src="https://cdn.outsideonline.com/wp-content/uploads/2023/05/starred-travel-reviews-phone_h-1024x576.jpg?width=730" alt="Reviews" />
          <h3>Reviews</h3>
          <p>Read and share experiences with other travelers.</p>
        </div>
      </section>
    </div>
  );
}
