import express from "express";
import {
  createItinerary,
  getUserItineraries,
  getItineraryById,
  updateItinerary,
  deleteItinerary
} from "../controllers/itineraryController.js";
import { protect } from "../middleware/AuthMiddleware.js"; // JWT middleware

const router = express.Router();

/**
 * @route   POST /api/itineraries
 * @desc    Create a new itinerary
 * @access  Private
 */
router.post("/", protect, createItinerary);

/**
 * @route   GET /api/itineraries
 * @desc    Get all itineraries for the logged-in user
 * @access  Private
 */
router.get("/", protect, getUserItineraries);

/**
 * @route   GET /api/itineraries/:id
 * @desc    Get a single itinerary by ID
 * @access  Private
 */
router.get("/:id", protect, getItineraryById);

/**
 * @route   PUT /api/itineraries/:id
 * @desc    Update an itinerary
 * @access  Private
 */
router.put("/:id", protect, updateItinerary);

/**
 * @route   DELETE /api/itineraries/:id
 * @desc    Delete an itinerary
 * @access  Private
 */
router.delete("/:id", protect, deleteItinerary);

export default router;
