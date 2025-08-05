const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/authRoutes.js");
const itineraryRoutes = require("./routes/itineraryRoutes.js");

dotenv.config();
const app = express();

//Middleware
app.use(cors({
  origin: "http://localhost:3000", // React frontend URL
  credentials: true               // Allow cookies
}));
app.use(express.json());
app.use(cookieParser()); // Enable reading cookies

//Routes
app.use("/api/auth", authRoutes);
app.use("/api/itineraries", itineraryRoutes);

//MongoDB Connection
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log(" MongoDB Connected"))
.catch((err) => console.log(" MongoDB Error:", err));

//Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(` Server running on port ${PORT}`));
