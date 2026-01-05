# Event Management App
# About the Project

This is a simple Event Management Application.
Users can add, view, edit, and delete events.
The app can also detect overlapping events and merge them to show busy time periods.

# Features

Add events with title, description, start time, and end time

View all events in a list

Edit existing events

Delete events

Automatically detect and merge overlapping event times

# Tech Stack
Backend

Node.js 

Express.js 

TypeScript 

MongoDB – Database


# Frontend

React 

TypeScript 

Vite 

Axios 

Tailwind CSS

How the Algorithm Works (Simple Explanation)

The app uses an overlapping time range merging algorithm.

Steps:

All events are sorted by start time

Events are checked one by one
If two events overlap: They are merged into one time range
If they do not overlap: A new time range is created


This helps to find conflicts and busy time periods easily

# API Endpoints

POST /api/events – Add event

GET /api/events – Get all events

PUT /api/events/:id – Update event

DELETE /api/events/:id – Delete event

GET /api/events/merged-ranges – Get merged event times