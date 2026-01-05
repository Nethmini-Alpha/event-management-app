import mongoose, { Schema, Document, Query } from "mongoose";

export interface Event extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  start_time: Date;
  end_time: Date;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<Event>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    start_time: {
      type: Date,
      required: [true, "Start time is required"],
    },
    end_time: {
      type: Date,
      required: [true, "End time is required"],
    },
  },
  { timestamps: true }
);

// Validation: end_time must be after start_time
eventSchema.pre("save", function () {
  if (this.end_time <= this.start_time) {
    throw new Error("start_time must be before end_time");
  }
});

export const EventModel = mongoose.model<Event>("Event", eventSchema);
