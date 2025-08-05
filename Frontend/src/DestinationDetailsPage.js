  import React, { useEffect, useState } from "react";
  import { useParams, useNavigate } from "react-router-dom";
  import axios from "axios";
  import "./DestinationDetailsPage.css";
  import Sidebar from "./SideBar";

  export default function DestinationDetailsPage() {
    const { name } = useParams();
    const navigate = useNavigate();

    const [cityInfo, setCityInfo] = useState(null);
    const [places, setPlaces] = useState([]);
    const [loading, setLoading] = useState(true);

    const [destination, setDestination] = useState(null);
    const [notFound, setNotFound] = useState(false);

    const API_KEY = "5ae2e3f221c38a28845f05b6923348261be0980f516a82b833df854f";

    useEffect(() => {
      async function fetchDestinationDetails() {
        try {
          // 1) Get city coordinates
          const geoRes = await axios.get(`https://api.opentripmap.com/0.1/en/places/geoname`, {
            params: { name, apikey: API_KEY }
          });

          setCityInfo(geoRes.data);
          // Check if the city is valid and has coordinates
          if (!geoRes.data || !geoRes.data.lat || !geoRes.data.lon || !geoRes.data.name) {
            setNotFound(true);
            setLoading(false);
            return;
          }


          if (geoRes.data.lat && geoRes.data.lon) {
            // 2) Get places near city
            const placesRes = await axios.get(`https://api.opentripmap.com/0.1/en/places/radius`, {
              params: {
                radius: 50000,
                lon: geoRes.data.lon,
                lat: geoRes.data.lat,
                limit: 10,
                rate: 2, // only interesting places
                format: "json",
                apikey: API_KEY
              }
            });

            // 3) Fetch details for each place (to get image)
            const detailedPlaces = await Promise.all(
              placesRes.data.map(async (place) => {
                try {
                  const detailRes = await axios.get(
                    `https://api.opentripmap.com/0.1/en/places/xid/${place.xid}?apikey=${API_KEY}`
                  );

                  const name = place.name?.trim();
                  const img = detailRes.data.preview?.source;

                  // Filter out unnamed or imageless places
                  if (!name || !img) return null;

                  return {
                    name,
                    kinds: place.kinds,
                    xid: place.xid,
                    img,
                    url: detailRes.data.otm,
                  };
                } catch (err) {
                  return null; // skip on error too
                }
              })
            );

            //  Filter out nulls
            setPlaces(detailedPlaces.filter(Boolean));

          }
      } catch (error) {
        console.error(" Error fetching destination details:", error);

        //  Handle 404 or missing data
        if (error.response && error.response.status === 404) {
          setNotFound(true);
        } else {
          setNotFound(true); // treat all errors as not found
        }


        } finally {
          setLoading(false);
        }
      }

      fetchDestinationDetails();
    }, [name]);

      if (loading) {
      return (
          <div className="loading-container">
          <div className="spinner"></div>
          <p className="loading-text">Fetching amazing places...</p>
          </div>
      );
      }
      if (notFound) {
        return (
          <div className="page-layout">
            <Sidebar />
            <div className="details2-container">
              <div className="back-btn-container">
                <button
                  className="back-destination-attraction-btn"
                  onClick={() => navigate("/destinations")}
                >
                  ← Destinations
                </button>
              </div>

              <div className="not-found-message-container">
                <h1 className="not-found-title">Destination Not Found</h1>
                <p className="not-found-subtitle">
                  We couldn't find the destination "<strong>{name}</strong>". <br />
                  Please try searching for a different city.
                </p>
              </div>
            </div>
          </div>
        );
      }



    return (
      <div className="page-layout">
            <Sidebar />

      <div className="details2-container">
        
  <div className="back-btn-container">
    <button className="back-destination-attraction-btn" onClick={() => navigate("/destinations")}>
      ← Destinations
    </button>
  </div>
          {/*  Hero Header Section */}
          <div className="destination-banner">
          <div className="destination-header">
              <h1 className="destination-title">{name.charAt(0).toUpperCase() + name.slice(1)}</h1>
              {cityInfo && (
              <p className="destination-meta">
                  🌍 Country: {cityInfo.country} | Population: {cityInfo.population?.toLocaleString()}
              </p>
              )}
          </div>
          </div>


          {/*  Section Title for Top Attractions */}
          <div className="attractions-header">
          <h2> Top Attractions in {name.charAt(0).toUpperCase() + name.slice(1)}</h2>
          <p className="attractions-subtitle"> Handpicked must-see spots for travelers</p>
          </div>

        <div className="places-grid">
          {places.map((place, idx) => (
  <div key={idx} className="place-card">
    <div className="place-card-content">
      {/*  Top section */}
      <div className="place-info">
        <img src={place.img} alt={place.name} className="place-image" />
        <h3 className="place-title">{place.name}</h3>

        {/*  Tags section */}
        <div className="place-tags">
          {place.kinds
            ?.split(",")
            .slice(0, 3)
            .map((tag, i) => (
              <span key={i} className="place-tag">
                {tag.replace(/_/g, " ")}
              </span>
          ))}
        </div>
      </div>

      {/*  Button pinned to bottom */}
      {place.url && (
      <button
          className="details-btn"
          onClick={() => navigate(`/attraction/${place.xid}`, { state: { cityName: name } })}
      >
          Learn More
      </button>
      )}

    </div>
  </div>

          ))}
        </div>
      </div>
    </div>
    );
  }
