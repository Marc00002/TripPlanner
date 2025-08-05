import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./HomePage";
import DestinationsPage from "./DestinationsPage";
import DestinationDetailsPage from "./DestinationDetailsPage"; 
import AuthPage from "./AuthPage";
import AttractionDetailsPage from "./AttractionDetailsPage";
import "leaflet/dist/leaflet.css";
import ItineraryBuilder from "./ItineraryBuilder";
import ItinerariesPage from "./ItinerariesPage";
// import ItineraryPageDetails from "./ItineraryPageDetails"; 
import ItineraryView from "./ItineraryView"; 
import DestinationNotFound from './DestinationNotFound';

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <Router>
    <Routes>
      <Route path="/" element={<AuthPage />} /> {/* Default: Auth Page */}
      <Route path="/home" element={<HomePage />} />
      <Route path="/destinations" element={<DestinationsPage />} />
      <Route path="/destinations/:name" element={<DestinationDetailsPage />} />
      <Route path="/attraction/:xid" element={<AttractionDetailsPage />} />
      {/* <Route path="/itineraries/new" element={<ItineraryBuilder />} /> */}
      <Route path="/itineraries" element={<ItinerariesPage />} />
      {/* <Route path="/itineraries/:id" element={<ItineraryPageDetails />} />  */}
      {/* <Route path="/itineraries/new" element={<ItineraryBuilder initialMode="edit" />} />
      <Route path="/itineraries/:id" element={<ItineraryBuilder initialMode="view" />} /> */}

      <Route path="/itineraries/new" element={<ItineraryBuilder mode="create" />} />
      {/* <Route path="/itineraries/:id" element={<ItineraryBuilder mode="view" />} /> */}

      <Route path="/itineraries/new" element={<ItineraryBuilder mode="create" />} />
      <Route path="/itineraries/:id/edit" element={<ItineraryBuilder mode="edit" />} />
      <Route path="/itineraries/:id" element={<ItineraryView />} />
      <Route path="/destinations-not-found/:destinationName" element={<DestinationNotFound />} />

      
    </Routes>
  </Router>
);





