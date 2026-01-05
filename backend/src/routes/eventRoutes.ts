import express from "express";
import {
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  deleteEvent,
  getMergedTimeRanges,
} from "../controllers/eventController";

const router = express.Router();

// CRUD routes
router.post("/events", createEvent);
router.get("/events", getEvents);
router.get("/events/:id", getEvent);
router.put("/events/:id", updateEvent);
router.delete("/events/:id", deleteEvent);

// Algorithm route: Get merged time ranges
router.get("/events-merged-ranges", getMergedTimeRanges);

export default router;
