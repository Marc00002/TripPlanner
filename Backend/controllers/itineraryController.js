import Itinerary from "../models/Itinerary.js";

/**
 * CREATE Itinerary
 * Saves a new itinerary for the logged-in user
 */
export const createItinerary = async (req, res) => {
  try {
    const { title, startDate, endDate, days } = req.body;

    // Validate required fields
    if (!title || !startDate || !endDate || !days) {
      return res.status(400).json({ message: "⚠️ Missing required fields" });
    }

    // Create and save itinerary
    const newItinerary = await Itinerary.create({
      user: req.user.id,   // user ID from AuthMiddleware (after JWT verification)
      title,
      startDate,
      endDate,
      days
    });

    res.status(201).json({
      message: "Itinerary created successfully",
      itinerary: newItinerary
    });
  } catch (error) {
    console.error("Error creating itinerary:", error);
    res.status(500).json({ message: "Server error" });
  }
};


/**
 * GET All Itineraries for the Logged-in User
 */
export const getUserItineraries = async (req, res) => {
  try {
    const itineraries = await Itinerary.find({ user: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json(itineraries);
  } catch (error) {
    console.error("Error fetching itineraries:", error);
    res.status(500).json({ message: "Server error" });
  }
};


/**
 *  GET Single Itinerary by ID
 */
export const getItineraryById = async (req, res) => {
  try {
    const itinerary = await Itinerary.findById(req.params.id);

    if (!itinerary) {
      return res.status(404).json({ message: "Itinerary not found" });
    }

    // Check ownership
    if (itinerary.user.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    res.status(200).json(itinerary);
  } catch (error) {
    console.error("Error fetching itinerary:", error);
    res.status(500).json({ message: "Server error" });
  }
};


/**
 * UPDATE Itinerary by ID
 */
export const updateItinerary = async (req, res) => {
  try {
    const itinerary = await Itinerary.findById(req.params.id);

    if (!itinerary) {
      return res.status(404).json({ message: "⚠️ Itinerary not found" });
    }

    // Check ownership
    if (itinerary.user.toString() !== req.user.id) {
      return res.status(401).json({ message: "🚫 Not authorized" });
    }

    // Update itinerary with new data
    const updatedItinerary = await Itinerary.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true } // returns updated document
    );

    res.status(200).json({
      message: "Itinerary updated successfully",
      itinerary: updatedItinerary
    });
  } catch (error) {
    console.error("Error updating itinerary:", error);
    res.status(500).json({ message: "Server error" });
  }
};


/**
 *  DELETE Itinerary by ID
 */
export const deleteItinerary = async (req, res) => {
  try {
    const itinerary = await Itinerary.findById(req.params.id);

    if (!itinerary) {
      return res.status(404).json({ message: "Itinerary not found" });
    }

    // Check ownership
    if (itinerary.user.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    await itinerary.deleteOne();

    res.status(200).json({ message: "Itinerary deleted successfully" });
  } catch (error) {
    console.error("Error deleting itinerary:", error);
    res.status(500).json({ message: "Server error" });
  }
};
