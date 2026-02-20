import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Calendar, Award, TrendingUp, User } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { API_BASE_URL } from '@/lib/config';

const API_URL = API_BASE_URL;
const TOKEN_KEY = 'auth_token';

const UserDashboard = () => {
  const { user, loading: authLoading, session } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    } else if (!authLoading && user && user.role === 'admin') {
      // Redirect admin users to admin dashboard
      navigate('/admin/dashboard');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user && user.role !== 'admin') {
      fetchDashboardData();
    }
  }, [user, session?.token]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = session?.token || localStorage.getItem(TOKEN_KEY);
      if (!token) {
        throw new Error('Authentication token missing. Please sign in again.');
      }

      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, eventsRes] = await Promise.all([
        fetch(`${API_URL}/dashboard/stats`, { headers }),
        fetch(`${API_URL}/events`, { headers })
      ]);

      if (!statsRes.ok) {
        const message = await extractError(statsRes);
        throw new Error(message || 'Unable to load dashboard stats');
      }

      if (!eventsRes.ok) {
        const message = await extractError(eventsRes);
        throw new Error(message || 'Unable to load events');
      }

      const statsData = await statsRes.json();
      const eventsData = await eventsRes.json();

      setStats(statsData);
      setEvents(Array.isArray(eventsData) ? eventsData : eventsData.events || []);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError(err.message || 'Something went wrong while loading the dashboard.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
        <Navbar />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
        <Navbar />
        <UserDashboardSkeleton />
      </div>
    );
  }

  if (!user || user.role === 'admin') {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <Navbar />

      <div className="pt-24 px-4 container mx-auto max-w-6xl pb-12">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, {user?.full_name?.split(' ')[0] || 'User'} 👋
          </h1>
          <p className="text-muted-foreground">
            Here's a snapshot of the ReConnectX community today
          </p>
        </div>

        {error && (
          <Card className="glass-card border-destructive/40 bg-destructive/5 mb-8">
            <CardContent className="py-4 flex items-center justify-between gap-4">
              <p className="text-destructive text-sm">{error}</p>
              <Button variant="outline" onClick={fetchDashboardData}>
                Try again
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <StatCard
            title="Total Alumni"
            value={stats?.alumni ?? 0}
            icon={<Users />}
            color="text-primary"
            note="Registered members"
          />
          <StatCard
            title="Students"
            value={stats?.students ?? 0}
            icon={<Award />}
            color="text-secondary"
            note="Current students"
          />
          <StatCard
            title="Events this month"
            value={stats?.events ?? 0}
            icon={<Calendar />}
            color="text-primary"
            note="Scheduled activities"
          />
        </div>

        <Card className="glass-card mb-8 animate-fade-in">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <ActionButton
                icon={<Users className="w-8 h-8 text-primary" />}
                label="Browse Alumni"
                sub="Find and connect"
                onClick={() => navigate('/alumni')}
              />
              <ActionButton
                icon={<Calendar className="w-8 h-8 text-secondary" />}
                label="View Events"
                sub="Join activities"
                onClick={() => navigate('/events')}
              />
              <ActionButton
                icon={<TrendingUp className="w-8 h-8 text-primary" />}
                label="Update Profile"
                sub="Share your story"
                onClick={() => navigate(`/edit-profile/${user?._id || user?.id}`)}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card animate-fade-in">
          <CardHeader>
            <CardTitle>Upcoming Events</CardTitle>
          </CardHeader>
          <CardContent>
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground">No events found yet. Check back soon!</p>
            ) : (
              <div className="space-y-4">
                {events.slice(0, 5).map((event) => (
                  <EventCard key={event._id || event.id} event={event} navigate={navigate} />
                ))}
                {events.length > 5 && (
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    onClick={() => navigate('/events')}
                  >
                    View All Events ({events.length})
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const extractError = async (response) => {
  try {
    const data = await response.json();
    return data?.message;
  } catch (err) {
    return null;
  }
};

const UserDashboardSkeleton = () => (
  <div className="pt-24 px-4 container mx-auto max-w-6xl">
    <div className="grid gap-6 md:grid-cols-3 mb-8">
      {[1, 2, 3].map((i) => (
        <Skeleton key={`stat-${i}`} className="h-32" />
      ))}
    </div>
    <Card className="glass-card">
      <CardHeader>
        <Skeleton className="h-6 w-40" />
      </CardHeader>
      <CardContent className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={`event-${i}`} className="h-20" />
        ))}
      </CardContent>
    </Card>
  </div>
);

const StatCard = ({ title, value, icon, color, note }) => (
  <Card className="glass-card hover-lift">
    <CardHeader className="flex flex-row items-center justify-between pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <div className={`w-5 h-5 ${color}`}>{icon}</div>
    </CardHeader>
    <CardContent>
      <div className="text-3xl font-bold gradient-text">{value}</div>
      <p className="text-xs text-muted-foreground mt-1">{note}</p>
    </CardContent>
  </Card>
);

const ActionButton = ({ icon, label, sub, onClick }) => (
  <Button variant="outline" className="h-auto py-6 flex-col gap-2 hover-lift" onClick={onClick}>
    {icon}
    <span className="font-semibold">{label}</span>
    <span className="text-xs text-muted-foreground">{sub}</span>
  </Button>
);

const EventCard = ({ event, navigate }) => (
  <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50 hover-lift">
    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0">
      <Calendar className="w-6 h-6 text-white" />
    </div>
    <div className="flex-1">
      <h3 className="font-semibold">{event.title}</h3>
      {event.description && (
        <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>
      )}
      <p className="text-xs text-muted-foreground mt-1">
        {event.event_date ? new Date(event.event_date).toLocaleString() : 'Date TBA'}
      </p>
      {event.location && (
        <p className="text-xs text-muted-foreground mt-1">📍 {event.location}</p>
      )}
      {typeof event.attendees === 'number' && (
        <p className="text-xs text-muted-foreground mt-1">
          👥 {event.attendees} {event.attendees === 1 ? 'attendee' : 'attendees'}
        </p>
      )}
    </div>
    <Button size="sm" variant="outline" onClick={() => navigate('/events')}>
      View
    </Button>
  </div>
);

export default UserDashboard;


