import React, { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import './DestinationsPage.css';
import { useNavigate } from 'react-router-dom';
import Sidebar from "./SideBar";

export default function DestinationsPage() {
  const navigate = useNavigate();

const allDestinations = [
  {
    name: "Bali",
    type: "Beaches",
    img: "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcRfSkmpOar9NL9Pi43ipE-dgq06mzxXVMh7N0zMGNsxfi7VjsnHY_79ByEMW-8ghKuLUPGiENZh-fwzqO24ndLpnglVzS1lN1I7zx_6QQ",
    rating: 4.9,
    popularity: 5,
  },
  {
    name: "Paris",
    type: "Historic Sites",
    img: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34",
    rating: 4.8,
    popularity: 5,
  },
  {
    name: "Rome",
    type: "Historic Sites",
    img: "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcS-e0Obut6vAp7X30Z4nkSZaLuBhH3I9E7yVZ6lJGvC-UYfYVVACNL4i3hYMq-not_Wxjb3AVqhduGSryRNG_sreYzpXsWXrUZZppbD9g", // Colosseum
    rating: 4.7,
    popularity: 5,
  },
  {
    name: "Tokyo",
    type: "Food & Culture",
    img: "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcSwzQh8NjYKOMxTql3AZUh3YR5Vyq-BOPdup8xMXsOncKJRTx5Ks0VnkAOVOBHV1xn-Q9s2KBSWpTGwtt4P28IZbvdr7VhHEs1mP7RLWA",
    rating: 4.9,
    popularity: 5,
  },
  {
    name: "Cairo",
    type: "Historic Sites",
    img: "https://media.cntravellerme.com/photos/68345bc6555111a68229fc15/3:2/w_4998,h_3332,c_limit/1353691436", // Pyramids
    rating: 4.6,
    popularity: 4,
  },
  {
    name: "Moscow",
    type: "Historic Sites",
    img: "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcS0vp6wm9ByrcNUZzjwt0hVDvAqs7yfSa15jrbUNm9jtZHnQ2V2d0df9WZ_5ZV1QN6hD9t97dbe9EhW2xXVr1aqfGFFq7LgBcvr0qCj9Q", // Kremlin pool view
    rating: 4.7,
    popularity: 4,
  },
  {
    name: "Kyoto",
    type: "Food & Culture",
    img: "https://lh3.googleusercontent.com/gps-cs-s/AC9h4nqRuco8kODmGvgsO-3PoXIg-cOFf-9CU4QEuNKLeOHOvP-X-oCISN8LuH9-gyF8zyPQz2gczuGtiJquphbDORjZtmpxvgzzeSBqd6rnirKNQ5pwJegUcaYwh5udH4aGQuAHiPgW=w844-h488-n-k-no",
    rating: 4.7,
    popularity: 4,
  },
  {
    name: "New York City",
    type: "Modern Attractions",
    img: "https://lh3.googleusercontent.com/gps-cs-s/AC9h4npcBkJg0G94BUHrQgoru6ZoKs4LGZCOhvWVJ9r3OuRJCKFsc-SeNXABWsiEZyRE06BKtvertS17LbitAhcFyJpoJx1C2ih2BHT-YgzCDyaRmB_-fIKqw4kc_QKnxcGQtZsZ2DiJ=w842-h487-n-k-no", // Manhattan skyline
    rating: 4.8,
    popularity: 5,
  },
];




  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("Popularity");

  const filteredDestinations = allDestinations
    .filter(dest => 
      (filter === "All" || dest.type === filter) 
      // && dest.name.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => sort === "Popularity" ? b.popularity - a.popularity : b.rating - a.rating);

  return (
    <div className="destinations-page">
      <Sidebar />
      {/* Hero Section */}
      <div className="destinations-hero">
        <div className="hero-overlay">
          <h1>Top Destinations</h1>
          <p>Search, filter, and explore the world’s most amazing places!</p>
          <input
            type="text"
            placeholder=" Search destinations..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && search.trim()) {
                navigate(`/destinations/${search.trim().toLowerCase()}`);
              }
            }}
          />



        </div>
      </div>

      {/* Filter Bar */}
      <div className="destinations-controls">
        <div className="filter-buttons">
          {["All", "Beaches", "Mountains", "Historic Sites", "Food & Culture"].map(category => (
            <button
              key={category}
              className={`filter-btn ${filter === category ? "active" : ""}`}
              onClick={() => setFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <select className="sort-dropdown" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="Popularity">Sort by Popularity</option>
          <option value="Rating">Sort by Rating</option>
        </select>
      </div>

      {/* Destination Cards */}
      <div className="destinations-grid">
        {filteredDestinations.map((dest, index) => (
          <div
            className="destination-card"
            key={index}
            onClick={() => navigate(`/destinations/${dest.name.toLowerCase()}`)}
          >
            <div className="image-wrapper">
              <img src={dest.img} alt={dest.name} />
              <div className="image-overlay"></div>
              <h3 className="image-title">{dest.name}</h3>
            </div>
            <div className="card-info">
              <p>{dest.type}</p>
              <div className="card-meta">
                ⭐ {dest.rating} | 🔥 Popularity: {dest.popularity}/5
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
