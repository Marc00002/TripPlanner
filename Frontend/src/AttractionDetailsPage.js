import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./AttractionDetailsPage.css";
import Sidebar from "./SideBar";

// ✅ Custom map marker icon
const markerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [35, 35]
});

export default function AttractionDetailsPage() {
  const { xid } = useParams();
  const navigate = useNavigate();

  const [details, setDetails] = useState(null);
  const [nearby, setNearby] = useState([]);
  const [loading, setLoading] = useState(true);

  const location = useLocation();
  const previousCity = location.state?.cityName || "";

  const API_KEY = "5ae2e3f221c38a28845f05b6923348261be0980f516a82b833df854f";

  useEffect(() => {
    async function fetchAttractionDetails() {
      try {
        // ✅ Fetch main attraction details
        const res = await axios.get(
          `https://api.opentripmap.com/0.1/en/places/xid/${xid}?apikey=${API_KEY}`
        );
        setDetails(res.data);

        // ✅ Fetch nearby attractions (20km radius now)
        if (res.data.point) {
          const nearbyRes = await axios.get(
            `https://api.opentripmap.com/0.1/en/places/radius`,
            {
              params: {
                radius: 20000, // 🔥 Increased to 20km
                lon: res.data.point.lon,
                lat: res.data.point.lat,
                limit: 50, // Get up to 50 results
                apikey: API_KEY
              }
            }
          );

          // ✅ Get details for each nearby attraction
          const detailedNearby = await Promise.all(
            nearbyRes.data.features.map(async (place) => {
              try {
                const detailRes = await axios.get(
                  `https://api.opentripmap.com/0.1/en/places/xid/${place.properties.xid}?apikey=${API_KEY}`
                );

                // ✅ Only include attractions WITH images
                if (!detailRes.data.preview?.source) return null;

                return {
                  xid: place.properties.xid,
                  name: place.properties.name || "Unnamed Place",
                  kinds: place.properties.kinds || "",
                  img: detailRes.data.preview.source
                };
              } catch (err) {
                return null;
              }
            })
          );

          // ✅ Filter out:
          // 1) No image
          // 2) The same attraction we are currently on
          const filteredNearby = detailedNearby.filter(
            (place) => place && place.xid !== xid
          );

          setNearby(filteredNearby);
        }
      } catch (err) {
        console.error("❌ Error fetching attraction details:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchAttractionDetails();
  }, [xid]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Fetching attraction details...</p>
      </div>
    );
  }

  if (!details) {
    return <p style={{ textAlign: "center" }}>❌ No details found.</p>;
  }

  return (
    <div className="details2-container">
      <Sidebar />
      <div className="back-btn-container">
      {/* 🔙 Back Button */}
<button
  className="back-destination-attraction-btn"
  onClick={() => {
    if (previousCity) {
      navigate(`/destinations/${previousCity}`);
    } else {
      navigate(-1); // fallback if city is not in state
    }
  }}
>
  ← {previousCity ? `Back to ${previousCity.charAt(0).toUpperCase() + previousCity.slice(1)} Attractions` : "Back"}
</button>

      </div>

      {/* 🏛 Title */}
      <h1 className="attraction-title">{details.name || "Unnamed Attraction"}</h1>
      <div className="title-underline"></div>

      {/* 🔄 Two-Column Layout */}
      <div className="top-section">
        {/* 🖼 Left Side: Images + Description */}
        <div className="left-side">
          {details.images && details.images.length > 0 ? (
            <div className="image-gallery">
              {details.images.slice(0, 3).map((img, i) => (
                <img key={i} src={img.preview} alt={`Gallery ${i}`} className="gallery-img" />
              ))}
            </div>
          ) : details.preview?.source ? (
            <img src={details.preview.source} alt={details.name} className="main-image" />
          ) : (
            <p>No images available.</p>
          )}

          <p className="attraction-description">
            {details.wikipedia_extracts?.text || "No description available."}
          </p>

          {/* 🌍 External Links */}
          <div className="links-row">
            {/* {details.otm && (
              <a
                href={details.otm}
                target="_blank"
                rel="noopener noreferrer"
                className="attraction-link"
              >
                🌍 View on OpenTripMap
              </a>
            )} */}
            {details.wikipedia && (
              <a
                href={details.wikipedia}
                target="_blank"
                rel="noopener noreferrer"
                className="attraction-link secondary"
              >
                📖 Read More on Wikipedia
              </a>
            )}
          </div>
        </div>

        {/* 🗺 Right Side: Map */}
        <div className="right-side">
          {details.point && (
            <div className="map-container">
              <MapContainer
                center={[details.point.lat, details.point.lon]}
                zoom={15}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution="© OpenStreetMap contributors"
                />
                <Marker position={[details.point.lat, details.point.lon]} icon={markerIcon}>
                  <Popup>{details.name}</Popup>
                </Marker>
              </MapContainer>
            </div>
          )}
        </div>
      </div>

      {/* 📍 Nearby Attractions Grid */}
      {nearby.length > 0 && (
        <div className="nearby-section">
          <h2>📍 Nearby Attractions</h2>
          <div className="nearby-grid">
            {nearby.map((place) => (
              <div key={place.xid} className="nearby-card">
                <img
                  src={place.img}
                  alt={place.name}
                  className="nearby-img"
                  onClick={() => navigate(`/attraction/${place.xid}`)}
                  style={{ cursor: "pointer" }}
                />
                <h3 className="nearby-card-title">{place.name}</h3>

                {/* 🔖 Tags */}
                <div className="nearby-tags">
                  {place.kinds
                    ?.split(",")
                    .slice(0, 3)
                    .map((tag, i) => (
                      <span key={i} className="nearby-tag">
                        {tag.replace(/_/g, " ")}
                      </span>
                    ))}
                </div>

                <button
                  className="nearby-learn-btn"
                  onClick={() => navigate(`/attraction/${place.xid}`)}
                >
                  Learn More
                </button>
              </div>
            ))}

            {/* ➕ Add fillers so the grid always looks like 5 cards */}
            {Array.from({ length: (5 - (nearby.length % 5 || 5)) % 5 }).map((_, i) => (
              <div key={`filler-${i}`} className="nearby-card filler"></div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
