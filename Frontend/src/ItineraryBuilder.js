import React, { useState, useEffect } from "react";
import { useNavigate,useParams } from "react-router-dom";
// import axios from "axios";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./ItineraryBuilder.css";
import Sidebar from "./SideBar";
import axios from "./api/axios"; //import axios instance that has credentials
import axiosBase from 'axios';   // axios without credentials



// Custom map icon
const markerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
});

export default function ItineraryBuilder({ mode: initialMode }) {
  const { id } = useParams();
  const navigate = useNavigate();

  //  Mode state (create/view/edit)
  const [mode, setMode] = useState(initialMode || "create");

    // 🗂 Itinerary state for edit/view
  useEffect(() => {
    if (id) {
      //  Fetch itinerary if we're in view or edit mode
      axios.get(`/itineraries/${id}`).then(res => {
        const data = res.data;
        setTitle(data.title);
        setStartDate(data.startDate.split("T")[0]);
        setEndDate(data.endDate.split("T")[0]);

        //  Load stops into selectedStops format
        const loadedStops = {};
        data.days.forEach((day) => {
          loadedStops[`Day ${day.day}`] = day.stops.map(stop => ({
            xid: stop._id || `${Math.random()}`,  // assign xid or random fallback
            name: stop.name,
            img: stop.image,
            lat: stop.lat,
            lon: stop.lon,
            note: stop.note
          }));
        });
        setSelectedStops(loadedStops);
      });
    }
  }, [id]);

  // API keys
  const OPENTRIP_API_KEY = "5ae2e3f221c38a28845f05b6923348261be0980f516a82b833df854f";
  const WEATHER_API_KEY = "02a5b45eed3899a620ce3b713b921e67";

  // States
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [city, setCity] = useState("Paris");
  const [searchInput, setSearchInput] = useState("Paris");
  const [selectedStops, setSelectedStops] = useState({});
  const [attractions, setAttractions] = useState([]);
  const [selectedDayForAttraction, setSelectedDayForAttraction] = useState({});
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [cityCoords, setCityCoords] = useState(null);



  // Generate trip days dynamically based on start & end date
  const getTripDays = () => {
    if (!startDate || !endDate) return [];
    const days = [];
    let current = new Date(startDate);
    const last = new Date(endDate);

    while (current <= last) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return days;
  };

  // Fetch attractions for the selected city
  const fetchAttractions = async (cityName) => {
    try {
      const geoRes = await axiosBase.get(
        `https://api.opentripmap.com/0.1/en/places/geoname?name=${cityName}&apikey=${OPENTRIP_API_KEY}`
      );

      if (geoRes.data.lat && geoRes.data.lon) {
        setCityCoords({ lat: geoRes.data.lat, lon: geoRes.data.lon });

        // Get weather for city
        fetchWeather(geoRes.data.lat, geoRes.data.lon);

        // Fetch nearby attractions
        const placesRes = await axiosBase.get(
          `https://api.opentripmap.com/0.1/en/places/radius`,
          {
            params: {
              radius: 5000,
              lon: geoRes.data.lon,
              lat: geoRes.data.lat,
              limit: 8,
              rate: 2,
              format: "json",
              apikey: OPENTRIP_API_KEY,
            },
          }
        );

        // Add image for each attraction
        const detailedPlaces = await Promise.all(
          placesRes.data.map(async (place) => {
            try {
              const detailRes = await axiosBase.get(
                `https://api.opentripmap.com/0.1/en/places/xid/${place.xid}?apikey=${OPENTRIP_API_KEY}`
              );
              return {
                xid: place.xid,
                name: place.name || "Unnamed",
                img: detailRes.data.preview?.source || "https://via.placeholder.com/250",
                lat: place.point?.lat,
                lon: place.point?.lon,
                note: "",
              };
            } catch {
              return {
                xid: place.xid,
                name: place.name || "Unnamed",
                img: "https://via.placeholder.com/250",
                lat: place.point?.lat,
                lon: place.point?.lon,
                note: "",
              };
            }
          })
        );
        const filteredPlaces = detailedPlaces.filter(
          (place) =>
            place.name && place.name.toLowerCase() !== "unnamed" &&
            place.img && !place.img.includes("placeholder.com")
        );

        setAttractions(filteredPlaces);

        //setAttractions(detailedPlaces);
      }
    } catch (error) {
      console.error(" Error fetching attractions", error);
    }
  };

  //  Fetch weather and forecast
  const fetchWeather = async (lat, lon, selectedDate = null) => {
    try {
      //  Current weather
      const res = await axiosBase.get(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${WEATHER_API_KEY}`
      );
      setWeather(res.data);

      // Forecast (3-day default or selected)
      const forecastRes = await axiosBase.get(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${WEATHER_API_KEY}`
      );

      let filteredForecast;
      if (selectedDate) {
        filteredForecast = forecastRes.data.list.filter(
          (item) => item.dt_txt.startsWith(selectedDate) && item.dt_txt.includes("12:00:00")
        );
      } else {
        const middayForecasts = forecastRes.data.list.filter((item) =>
          item.dt_txt.includes("12:00:00")
        );
        filteredForecast = middayForecasts.slice(0, 3);
      }

      setForecast(filteredForecast);
    } catch (err) {
      console.error("❌ Error fetching weather", err);
    }
  };

  // Load attractions when city changes
  useEffect(() => {
    fetchAttractions(city);
  }, [city]);

  // Re-fetch weather when trip starts
  useEffect(() => {
    if (cityCoords) {
      fetchWeather(cityCoords.lat, cityCoords.lon, startDate || null);
    }
  }, [startDate, cityCoords]);

  // Add attraction to a specific day
  const addStop = (attraction, dayLabel) => {
    if (!dayLabel) return alert("Please select a day first!");

    setSelectedStops((prev) => ({
      ...prev,
      [dayLabel]: [...(prev[dayLabel] || []), attraction],
    }));
  };

  // Remove a stop from a specific day
  const removeStop = (day, xid) => {
    setSelectedStops((prev) => ({
      ...prev,
      [day]: prev[day].filter((stop) => stop.xid !== xid),
    }));
  };

  // Update note for a stop
  const updateNote = (day, xid, newNote) => {
    setSelectedStops((prev) => ({
      ...prev,
      [day]: prev[day].map((stop) =>
        stop.xid === xid ? { ...stop, note: newNote } : stop
      ),
    }));
  };

  // Drag and drop between days
  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination } = result;
    const sourceDay = source.droppableId;
    const destDay = destination.droppableId;

    const movedStop = selectedStops[sourceDay][source.index];

    const newSourceStops = Array.from(selectedStops[sourceDay]);
    newSourceStops.splice(source.index, 1);

    const newDestStops = Array.from(selectedStops[destDay] || []);
    newDestStops.splice(destination.index, 0, movedStop);

    setSelectedStops((prev) => ({
      ...prev,
      [sourceDay]: newSourceStops,
      [destDay]: newDestStops,
    }));
  };

  // Save itinerary (later connect to backend)
const handleSubmit = async (e) => {
  e.preventDefault();

  const daysArray = getTripDays().map((day, index) => ({
    day: index + 1,
    date: day,
    stops: (selectedStops[`Day ${index + 1}`] || []).map(stop => ({
      name: stop.name,
      image: stop.img,
      note: stop.note || "",
      date: day,
      lat: stop.lat,         
      lon: stop.lon          
    }))

  }));

  try {
    if (mode === "create") {
      await axios.post("/itineraries", { title, startDate, endDate, days: daysArray });
      alert(" Itinerary created!");
    } else if (mode === "edit") {
      await axios.put(`/itineraries/${id}`, { title, startDate, endDate, days: daysArray });
      alert(" Itinerary updated!");
    }

    navigate("/itineraries");
  } catch (err) {
    console.error(err);
    alert(" Failed to save itinerary");
  }
};



return (
  <div className={`itinerary-builder-container ${mode}-mode`}>
    <Sidebar />
    
    {/*  HEADER */}
    <h1 className="builder-title">
      {mode === "create" && " Create Your Multi-Day Itinerary"}
      {mode === "edit" && " Edit Your Itinerary"}
      {mode === "view" && " View Your Itinerary"}
    </h1>
    <p className="builder-subtitle">
      {mode === "create" && "Plan your trip by selecting dates, adding attractions, and organizing stops by day."}
      {mode === "edit" && "Update your trip and refine your plans."}
      {mode === "view" && "Here’s your saved itinerary."}
    </p>

    {/*  Search Bar (HIDE in VIEW mode) */}
    {mode !== "view" && (
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search for a city (e.g. Rome)"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button className="search-btn" onClick={() => setCity(searchInput)}>
           Search
        </button>
      </div>
    )}

    <div className="builder-layout">
      {/*  LEFT PANEL – Form + Stops + MAP */}
      <div className="builder-left">
        <form onSubmit={handleSubmit} className="itinerary-form">
          <label>Trip Title:</label>
          <input
            type="text"
            placeholder="e.g. Summer in Rome"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            readOnly={mode === "view"}
          />

          <label>Start Date:</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
            readOnly={mode === "view"}
          />

          <label>End Date:</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
            readOnly={mode === "view"}
          />

          <h3>📍 Selected Stops:</h3>

          <DragDropContext onDragEnd={mode !== "view" ? handleDragEnd : () => {}}>
            {getTripDays().map((day, index) => {
              const dayLabel = `Day ${index + 1}`;
              return (
                <div key={dayLabel} className="day-section">
                  <h4>{dayLabel} – {day.toDateString()}</h4>
                  <Droppable droppableId={dayLabel}>
                    {(provided) => (
                      <ul
                        className="selected-stops"
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                      >
                        {(selectedStops[dayLabel] || []).map((stop, i) => (
                          <Draggable
                            key={stop.xid}
                            draggableId={stop.xid}
                            index={i}
                            isDragDisabled={mode === "view"}
                          >
                            {(provided) => (
                              <li
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                              >
                                <img src={stop.img} alt={stop.name} className="stop-thumb" />
                                <div className="stop-info">
                                  <strong>{stop.name}</strong>
                                  <textarea
                                    className="note-input"
                                    placeholder="Add a note..."
                                    value={stop.note}
                                    onChange={(e) =>
                                      updateNote(dayLabel, stop.xid, e.target.value)
                                    }
                                    readOnly={mode === "view"}
                                  />
                                </div>
                                {mode !== "view" && (
                                  <button
                                    type="button"
                                    className="remove-stop-btn"
                                    onClick={() => removeStop(dayLabel, stop.xid)}
                                  >
                                    ✖
                                  </button>
                                )}
                              </li>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </ul>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </DragDropContext>

          {/* BUTTONS */}
          {mode !== "view" && (
            <button type="submit" className="save-btn">
               {mode === "create" ? "Save Itinerary" : "Update Itinerary"}
            </button>
          )}

          {mode === "view" && (
            <div style={{ marginTop: "15px", display: "flex", gap: "10px" }}>
              <button
                type="button"
                className="edit-btn"
                onClick={() => setMode("edit")}
              >
                 Edit
              </button>
              <button
                type="button"
                className="done-btn"
                onClick={() => navigate("/itineraries")}
              >
                 Done
              </button>
            </div>
          )}
        </form>

        {/* 🗺 MAP SECTION */}
        {cityCoords && (
          <div className="map-section">
            <h4 className="map-title">🗺 Map of Attractions</h4>
            <MapContainer
              center={[cityCoords.lat, cityCoords.lon]}
              zoom={13}
              style={{ height: "350px", width: "100%", borderRadius: "12px", marginTop: "10px" }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="© OpenStreetMap contributors"
              />
              {Object.values(selectedStops).flat().map((stop, idx) => (
                stop.lat && stop.lon && (
                  <Marker key={idx} position={[stop.lat, stop.lon]} icon={markerIcon}>
                    <Popup>{stop.name}</Popup>
                  </Marker>
                )
              ))}
            </MapContainer>
          </div>
        )}
      </div>

      {/*  RIGHT PANEL – HIDE IN VIEW MODE */}
      {mode !== "view" && (
        <div className="builder-right">
          {/* 🌤 Weather Widget */}
          {weather && (
            <div className="weather-card">
              <div className="weather-header">
                <img
                  src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                  alt="Weather icon"
                  className="weather-icon"
                />
                <div>
                  <h3>{weather.name}</h3>
                  <p className="weather-condition">{weather.weather[0].description}</p>
                </div>
              </div>
              <div className="weather-details">
                <p><strong>🌡 Temp:</strong> {Math.round(weather.main.temp)}°C</p>
                <p><strong>⬆ Max:</strong> {Math.round(weather.main.temp_max)}°C | 
                  <strong> ⬇ Min:</strong> {Math.round(weather.main.temp_min)}°C</p>
                <p><strong>💧 Humidity:</strong> {weather.main.humidity}%</p>
                <p><strong>💨 Wind:</strong> {weather.wind.speed} m/s, {weather.wind.deg}°</p>
              </div>
            </div>
          )}

          {/*  Attractions Grid */}
          <h3> Attractions in {city}:</h3>
          <div className="attractions-grid">
            {attractions.map((attraction) => (
              <div key={attraction.xid} className="attraction-card">
                <img
                  src={attraction.img}
                  alt={attraction.name}
                  className="attraction-img"
                  onClick={() => navigate(`/attraction/${attraction.xid}`)}
                  style={{ cursor: "pointer" }}
                />
                <h4
                  onClick={() => navigate(`/attraction/${attraction.xid}`)}
                  style={{ cursor: "pointer", color: "#2c8f7b" }}
                >
                  {attraction.name}
                </h4>

                {getTripDays().length > 0 && (
                  <select
                    className="day-select"
                    value={selectedDayForAttraction[attraction.xid] || ""}
                    onChange={(e) =>
                      setSelectedDayForAttraction({
                        ...selectedDayForAttraction,
                        [attraction.xid]: e.target.value,
                      })
                    }
                  >
                    <option value="">Select Day</option>
                    {getTripDays().map((day, index) => (
                      <option key={index} value={`Day ${index + 1}`}>
                        Day {index + 1} – {day.toDateString()}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  className="add-btn"
                  onClick={() => addStop(attraction, selectedDayForAttraction[attraction.xid])}
                >
                  ➕ Add to Itinerary
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  </div>
);
}
