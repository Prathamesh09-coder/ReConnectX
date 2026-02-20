import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, MapPin, Users as UsersIcon, RefreshCcw, Settings, Shield } from "lucide-react";
import { toast } from "sonner";
import { API_BASE_URL } from "@/lib/config";

const API_URL = API_BASE_URL;

const Events = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal state
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const openModal = (event) => {
    setSelectedEvent(event);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedEvent(null);
    setShowModal(false);
  };

  useEffect(() => {
    fetchEvents();
  }, [token]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);

      const authToken = token || localStorage.getItem("auth_token");
      const res = await fetch(`${API_URL}/events`, {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });

      if (!res.ok) {
        const { message } = await res.json().catch(() => ({ message: "Failed to load events" }));
        throw new Error(message);
      }

      const data = await res.json();
      setEvents(Array.isArray(data) ? data : data.events || []);
    } catch (err) {
      console.error("Events fetch error:", err);
      setError(err.message || "Unable to load events.");
      toast.error(err.message || "Unable to load events");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  // ⭐ UPDATED: Register + Auto SMS
  const handleRegister = async (eventId) => {
    try {
      const authToken = token || localStorage.getItem("auth_token");

      // Step 1: Register for event
      const res = await fetch(`${API_URL}/events/${eventId}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");

      toast.success("🎉 Successfully registered!");

      // ⭐ Step 2: Send SMS to the user
      const smsRes = await fetch(`${API_URL}/events/${eventId}/send-sms`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      });

      const smsData = await smsRes.json();
      if (!smsRes.ok) throw new Error(smsData.message || "SMS sending failed");

      toast.success("📩 SMS sent to your registered mobile number!");

      fetchEvents();
    } catch (err) {
      toast.error(err.message || "Registration or SMS failed");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <Navbar />
      <div className="pt-24 px-4 container mx-auto max-w-6xl pb-12">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-4xl font-bold">Events & Meetups</h1>

              {(user?.role === "admin" || user?.role === "aso_admin") && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-primary/10 border border-primary/20">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="text-xs font-semibold text-primary">
                    {user?.role === "admin" ? "Admin" : "ASO Admin"}
                  </span>
                </div>
              )}
            </div>

            <p className="text-muted-foreground">
              {user?.role === "admin" || user?.role === "aso_admin"
                ? "Manage and view all events in the system"
                : "Discover upcoming opportunities to reconnect with the community"}
            </p>
          </div>

          <div className="flex gap-2">
            {(user?.role === "admin" || user?.role === "aso_admin") && (
              <Button onClick={() => navigate("/admin/events")} className="gap-2">
                <Settings className="w-4 h-4" />
                Manage Events
              </Button>
            )}

            <Button variant="outline" onClick={fetchEvents} disabled={loading} className="gap-2">
              <RefreshCcw className={loading ? "animate-spin" : ""} size={16} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[...Array(6)].map((_, idx) => (
              <Skeleton key={idx} className="h-64" />
            ))}
          </div>
        ) : error ? (
          <Card className="glass-card border-destructive/40 bg-destructive/5">
            <CardContent className="py-6 text-destructive text-sm">{error}</CardContent>
          </Card>
        ) : events.length === 0 ? (
          <Card className="glass-card">
            <CardContent className="py-12 text-center text-muted-foreground">
              No events available right now. Check back soon!
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => (
              <Card key={event._id} className="glass-card hover-lift h-full">
                <CardHeader>
                  <CardTitle className="text-xl font-semibold line-clamp-2">
                    {event.title}
                  </CardTitle>

                  {event.organizer?.full_name && (
                    <p className="text-xs text-muted-foreground flex items-center gap-2">
                      <UsersIcon size={14} />
                      Hosted by {event.organizer.full_name}
                    </p>
                  )}
                </CardHeader>

                <CardContent className="space-y-4">

                  {event.description && (
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {event.description}
                    </p>
                  )}

                  <div className="space-y-2 text-sm text-muted-foreground">
                    {event.event_date && (
                      <p className="flex items-center gap-2">
                        <Calendar size={16} />
                        {new Date(event.event_date).toLocaleString()}
                      </p>
                    )}

                    {event.location && (
                      <p className="flex items-center gap-2">
                        <MapPin size={16} /> {event.location}
                      </p>
                    )}

                    {event.status && (
                      <p className="text-xs uppercase tracking-wide">
                        Status: <span className="font-medium">{event.status}</span>
                      </p>
                    )}
                  </div>

                  {/* Buttons */}
                  <div className="grid grid-cols-2 gap-2">

                    <Button variant="outline" onClick={() => openModal(event)}>
                      View Details
                    </Button>

                    {user?.role === "user" && (
                      <Button
                        className="bg-primary text-white"
                        onClick={() => handleRegister(event._id)}
                      >
                        Register
                      </Button>
                    )}

                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && selectedEvent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl p-6 w-full max-w-lg animate-in fade-in zoom-in">

            <h2 className="text-2xl font-bold mb-4">{selectedEvent.title}</h2>

            <div className="space-y-3 text-muted-foreground text-sm">

              {selectedEvent.description && (
                <p><strong>Description:</strong> {selectedEvent.description}</p>
              )}

              {selectedEvent.event_date && (
                <p>
                  <strong>Date:</strong>{" "}
                  {new Date(selectedEvent.event_date).toLocaleString()}
                </p>
              )}

              {selectedEvent.location && (
                <p><strong>Location:</strong> {selectedEvent.location}</p>
              )}

              {selectedEvent.status && (
                <p><strong>Status:</strong> {selectedEvent.status}</p>
              )}

              {selectedEvent.organizer?.full_name && (
                <p>
                  <strong>Organizer:</strong> {selectedEvent.organizer.full_name}
                </p>
              )}

            </div>

            <div className="flex justify-end mt-6">
              <Button onClick={closeModal} className="px-6">Close</Button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Events;




