import mongoose from "mongoose";

const StopSchema = new mongoose.Schema({
  name: { type: String, required: true },      // Attraction name
  image: { type: String },                     // Image URL
  note: { type: String },                      // User-added note
  date: { type: Date, required: true },       // The exact day for this stop
  lat: { type: Number },                      // Latitude of the attraction (for the map)
  lon: { type: Number }                      // Longitude of the attraction  (for the map)
});

const DaySchema = new mongoose.Schema({
  day: { type: Number, required: true },       // Day 1, Day 2, etc.
  date: { type: Date, required: true },        // Actual calendar date
  stops: [StopSchema]                          // Stops for this day
});

const ItinerarySchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  title: { type: String, required: true },      // Trip title
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  days: [DaySchema],                            // Array of days with stops
}, { timestamps: true });

export default mongoose.model("Itinerary", ItinerarySchema);
