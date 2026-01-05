import { Event, EventModel } from "../models/eventModel";
import mongoose from "mongoose";

// Validation
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export function validateEvent(event: any): Partial<Event> {
  if (
    !event.title ||
    typeof event.title !== "string" ||
    event.title.trim() === ""
  ) {
    throw new ValidationError(
      "Title is required and must be a non-empty string"
    );
  }

  if (!event.start_time || isNaN(Date.parse(event.start_time))) {
    throw new ValidationError(
      "start_time is required and must be a valid date"
    );
  }

  if (!event.end_time || isNaN(Date.parse(event.end_time))) {
    throw new ValidationError("end_time is required and must be a valid date");
  }

  const startTime = new Date(event.start_time);
  const endTime = new Date(event.end_time);

  if (startTime >= endTime) {
    throw new ValidationError("start_time must be before end_time");
  }

  return {
    title: event.title.trim(),
    description: event.description ? event.description.trim() : undefined,
    start_time: startTime,
    end_time: endTime,
  };
}

// Algorithm: Merge overlapping time ranges
export interface TimeRange {
  start: Date;
  end: Date;
  eventCount: number;
  eventIds: string[];
}

export function mergeOverlappingTimeRanges(events: Event[]): TimeRange[] {
  if (events.length === 0) {
    return [];
  }

  // Sort events by start time
  const sorted = [...events].sort(
    (a, b) =>
      new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
  );

  const merged: TimeRange[] = [];
  let current: TimeRange = {
    start: new Date(sorted[0].start_time),
    end: new Date(sorted[0].end_time),
    eventCount: 1,
    eventIds: [sorted[0]._id.toString()],
  };

  for (let i = 1; i < sorted.length; i++) {
    const event = sorted[i];
    const eventStart = new Date(event.start_time);
    const eventEnd = new Date(event.end_time);

    // If current event overlaps with the merged range
    if (eventStart <= current.end) {
      // Merge: extend end time if necessary
      if (eventEnd > current.end) {
        current.end = eventEnd;
      }
      current.eventCount++;
      current.eventIds.push(event._id.toString());
    } else {
      // No overlap: save current range and start a new one
      merged.push(current);
      current = {
        start: eventStart,
        end: eventEnd,
        eventCount: 1,
        eventIds: [event._id.toString()],
      };
    }
  }

  // Add the last range
  merged.push(current);

  return merged;
}

// CRUD operations
export async function createEvent(eventData: any): Promise<Event> {
  const validatedData = validateEvent(eventData);
  const event = new EventModel(validatedData);
  return await event.save();
}

export async function getEventById(id: string): Promise<Event | null> {
  const event = await EventModel.findById(id);
  if (!event) {
    throw new Error(`Event with id ${id} not found`);
  }
  return event;
}

export async function getAllEvents(): Promise<Event[]> {
  return await EventModel.find().sort({ start_time: 1 });
}

export async function updateEvent(id: string, eventData: any): Promise<Event> {
  const existingEvent = await EventModel.findById(id);
  if (!existingEvent) {
    throw new Error(`Event with id ${id} not found`);
  }

  // Merge existing event with new data for validation
  const mergedData = {
    title: eventData.title || existingEvent.title,
    description:
      eventData.description !== undefined
        ? eventData.description
        : existingEvent.description,
    start_time: eventData.start_time || existingEvent.start_time,
    end_time: eventData.end_time || existingEvent.end_time,
  };

  const validatedData = validateEvent(mergedData);

  const updatedEvent = await EventModel.findByIdAndUpdate(id, validatedData, {
    new: true,
    runValidators: true,
  });

  if (!updatedEvent) {
    throw new Error(`Failed to update event with id ${id}`);
  }

  return updatedEvent;
}

export async function deleteEvent(id: string): Promise<boolean> {
  const event = await EventModel.findById(id);
  if (!event) {
    throw new Error(`Event with id ${id} not found`);
  }

  const result = await EventModel.findByIdAndDelete(id);
  return result !== null;
}

export async function getMergedTimeRanges(): Promise<TimeRange[]> {
  const events = await getAllEvents();
  return mergeOverlappingTimeRanges(events);
}
