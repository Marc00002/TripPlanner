import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./SideBar.css";
import { 
  FaChevronLeft, FaChevronRight, FaUser, FaHeart, FaSignOutAlt, FaPlus, FaHome, 
  FaSignInAlt, FaSuitcase, FaEdit 
} from "react-icons/fa";

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();

  // Check login status
  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = JSON.parse(localStorage.getItem("user"));

    if (token && storedUser) {
      setIsLoggedIn(true);
      setUserName(storedUser.name);
    } else {
      setIsLoggedIn(false);
    }
  }, []);

  //  Toggle sidebar
  const toggleSidebar = () => setIsCollapsed(!isCollapsed);

  //  Handle logout
  const handleLogout = async () => {
    try {
      await fetch(`${process.env.REACT_APP_API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setIsLoggedIn(false);
      navigate("/");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <div className={`sidebar ${isCollapsed ? "collapsed" : ""}`}>
      {/* Toggle Button */}
      {/* <button className="toggle-btn" onClick={toggleSidebar}>
        {isCollapsed ? <FaChevronRight /> : <FaChevronLeft />}
      </button> */}

      {/* Profile Section */}
      {!isCollapsed && (
        <div className="profile-section">
          <div className="avatar">{userName.charAt(0).toUpperCase()}</div>
          <h3 className="sidebar-title">{isLoggedIn ? userName : "Traveler"}</h3>
        </div>
      )}

      {/* Menu Items */}
      <div className="sidebar-content">
        {isLoggedIn ? (
          <ul className="sidebar-menu">
            <li onClick={() => navigate("/")}>
              <FaHome /> {!isCollapsed && "Home"}
            </li>
            <li onClick={() => navigate("/itineraries/new")}>
              <FaPlus /> {!isCollapsed && "New Itinerary"}
            </li>
            {/* <li onClick={() => navigate("/itineraries")}>
              <FaSuitcase /> {!isCollapsed && "My Itineraries"}
            </li> */}
            <li onClick={() => navigate("/favourites")}>
              <FaHeart /> {!isCollapsed && "Favourites"}
            </li>
            <li onClick={() => navigate("/profile")}>
              <FaEdit /> {!isCollapsed && "Edit Profile"}
            </li>
            <li onClick={handleLogout} className="logout-btn">
              <FaSignOutAlt /> {!isCollapsed && "Logout"}
            </li>
          </ul>
        ) : (
          <ul className="sidebar-menu">
            <li onClick={() => navigate("/")}>
              <FaSignInAlt /> {!isCollapsed && "Sign In / Sign Up"}
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}
