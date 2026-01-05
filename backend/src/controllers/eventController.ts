import { Request, Response } from "express";
import * as eventService from "../services/eventService";

// CRUD endpoints
export async function createEvent(req: Request, res: Response) {
  try {
    const event = await eventService.createEvent(req.body);
    res.status(201).json(event);
  } catch (err: any) {
    if (err.name === "ValidationError") {
      res.status(400).json({ error: err.message });
    } else {
      res.status(500).json({ error: err.message });
    }
  }
}

export async function getEvents(req: Request, res: Response) {
  try {
    const events = await eventService.getAllEvents();
    res.json(events);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function getEvent(req: Request, res: Response) {
  try {
    const eventId = req.params.id;
    const event = await eventService.getEventById(eventId);
    res.json(event);
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
}

export async function updateEvent(req: Request, res: Response) {
  try {
    const eventId = req.params.id;
    const event = await eventService.updateEvent(eventId, req.body);
    res.json(event);
  } catch (err: any) {
    if (err.message.includes("not found")) {
      res.status(404).json({ error: err.message });
    } else if (err.name === "ValidationError") {
      res.status(400).json({ error: err.message });
    } else {
      res.status(500).json({ error: err.message });
    }
  }
}

export async function deleteEvent(req: Request, res: Response) {
  try {
    const eventId = req.params.id;
    await eventService.deleteEvent(eventId);
    res.status(204).send();
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
}

// Algorithm endpoint: Get merged time ranges from overlapping events
export async function getMergedTimeRanges(req: Request, res: Response) {
  try {
    const mergedRanges = await eventService.getMergedTimeRanges();
    res.json(mergedRanges);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}
