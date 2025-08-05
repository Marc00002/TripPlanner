import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL, // backend url set dynamically from .env
  withCredentials: true                 // Allow cookies (for auth & authorization) )
});

export default API;
