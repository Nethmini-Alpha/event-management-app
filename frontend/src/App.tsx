import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

interface Event {
  id: number;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  created_at?: string;
  updated_at?: string;
}

interface TimeRange {
  start: string;
  end: string;
  eventCount: number;
  eventIds: number[];
}

const API_URL = "http://localhost:5000/api";

function App() {
  const [events, setEvents] = useState<Event[]>([]);
  const [mergedRanges, setMergedRanges] = useState<TimeRange[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form state
  const [form, setForm] = useState({
    title: "",
    description: "",
    start_time: "",
    end_time: "",
  });

  // Fetch events
  useEffect(() => {
    fetchEvents();
    fetchMergedRanges();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/events`);
      setEvents(response.data);
      setError("");
    } catch (err) {
      setError("Failed to fetch events");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMergedRanges = async () => {
    try {
      const response = await axios.get(`${API_URL}/events-merged-ranges`);
      setMergedRanges(response.data);
    } catch (err) {
      console.error("Failed to fetch merged ranges:", err);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title || !form.start_time || !form.end_time) {
      setError("Title, start time, and end time are required");
      return;
    }

    try {
      setLoading(true);
      if (editingId) {
        await axios.put(`${API_URL}/events/${editingId}`, form);
        setEditingId(null);
      } else {
        await axios.post(`${API_URL}/events`, form);
      }


      setForm({ title: "", description: "", start_time: "", end_time: "" });
      setError("");

      await fetchEvents();
      await fetchMergedRanges();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to save event");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (event: Event) => {
    setEditingId(event.id);
    setForm({
      title: event.title,
      description: event.description || "",
      start_time: event.start_time.slice(0, 16),
      end_time: event.end_time.slice(0, 16),
    });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      setLoading(true);
      await axios.delete(`${API_URL}/events/${id}`);
      setError("");
      await fetchEvents();
      await fetchMergedRanges();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to delete event");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm({ title: "", description: "", start_time: "", end_time: "" });
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Event Management</h1>
        <p>Create, manage, and analyze your events</p>
      </header>

      <main className="app-main">
        {error && <div className="error-banner">{error}</div>}

        <div className="container">
          {/* Form Section */}
          <section className="form-section">
            <h2>{editingId ? "Edit Event" : "Create New Event"}</h2>
            <form onSubmit={handleSubmit} className="event-form">
              <div className="form-group">
                <label htmlFor="title">Event Title *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Team Meeting"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleInputChange}
                  placeholder="Optional event details"
                  rows={3}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="start_time">Start Time *</label>
                  <input
                    type="datetime-local"
                    id="start_time"
                    name="start_time"
                    value={form.start_time}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="end_time">End Time *</label>
                  <input
                    type="datetime-local"
                    id="end_time"
                    name="end_time"
                    value={form.end_time}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary"
                >
                  {loading
                    ? "Saving..."
                    : editingId
                    ? "Update Event"
                    : "Create Event"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <div className="content-row">
            {/* Events List Section */}
            <section className="events-section">
              <h2>Events ({events.length})</h2>
              {loading && !events.length ? (
                <p className="loading">Loading events...</p>
              ) : events.length === 0 ? (
                <p className="empty-state">
                  No events yet. Create one to get started!
                </p>
              ) : (
                <div className="events-list">
                  {events.map((event) => (
                    <div key={event.id} className="event-card">
                      <div className="event-header">
                        <h3>{event.title}</h3>
                        <div className="event-actions">
                          <button
                            onClick={() => handleEdit(event)}
                            className="btn btn-small btn-edit"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(event.id)}
                            className="btn btn-small btn-delete"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {event.description && (
                        <p className="event-description">{event.description}</p>
                      )}

                      <div className="event-times">
                        <p>
                          <strong>Start:</strong>{" "}
                          {new Date(event.start_time).toLocaleString()}
                        </p>
                        <p>
                          <strong>End:</strong>{" "}
                          {new Date(event.end_time).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

        
            <section className="algorithm-section">
              <h2>Merged Time Ranges</h2>
              <p className="section-description">
                Overlapping events grouped by time ranges
              </p>

              {mergedRanges.length === 0 ? (
                <p className="empty-state">No overlapping events</p>
              ) : (
                <div className="ranges-list">
                  {mergedRanges.map((range, idx) => (
                    <div key={idx} className="range-card">
                      <div className="range-header">
                        <h4>Range {idx + 1}</h4>
                        <span className="event-count">
                          {range.eventCount} event
                          {range.eventCount !== 1 ? "s" : ""}
                        </span>
                      </div>

                      <div className="range-times">
                        <p>
                          <strong>Start:</strong>{" "}
                          {new Date(range.start).toLocaleString()}
                        </p>
                        <p>
                          <strong>End:</strong>{" "}
                          {new Date(range.end).toLocaleString()}
                        </p>
                      </div>

                      <div className="event-ids">
                        <strong>Event IDs:</strong> {range.eventIds.join(", ")}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
