// src/pages/DestinationNotFound.jsx
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import './DestinationNotFound.css';

export default function DestinationNotFound() {
  const { destinationName } = useParams();

  return (
    <div className="not-found-container">
      <h1>Destination Not Found</h1>
      <p>We couldn't find any information for <strong>{destinationName}</strong>.</p>
      <p>Please try another destination or return to the homepage.</p>
      <Link to="/destinations" className="btn btn-primary mt-3">Back to Destinations</Link>
    </div>
  );
}
