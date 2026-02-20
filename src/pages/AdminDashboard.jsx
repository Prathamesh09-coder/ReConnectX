import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Calendar, Shield, TrendingUp, UserCog, Settings, BarChart3, Activity } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { API_BASE_URL } from '@/lib/config';
import { toast } from 'sonner';

const API_URL = API_BASE_URL;
const TOKEN_KEY = 'auth_token';

const AdminDashboard = () => {
  const { user, loading: authLoading, session } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    } else if (!authLoading && user && user.role !== 'admin') {
      // Redirect non-admin users to user dashboard
      navigate('/dashboard');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user && user.role === 'admin') {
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

      const statsRes = await fetch(`${API_URL}/dashboard/stats`, { headers });

      if (!statsRes.ok) {
        const message = await extractError(statsRes);
        throw new Error(message || 'Unable to load dashboard stats');
      }

      const statsData = await statsRes.json();
      setStats(statsData);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError(err.message || 'Something went wrong while loading the dashboard.');
      toast.error(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
        <Navbar />
        <AdminDashboardSkeleton />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <Navbar />

      <div className="pt-24 px-4 container mx-auto max-w-7xl pb-12">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-bold">Admin Dashboard</h1>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 border border-primary/20">
                  <Shield className="w-5 h-5 text-primary" />
                  <span className="text-sm font-semibold text-primary">Administrator</span>
                </div>
              </div>
              <p className="text-muted-foreground">
                Manage events, users, and community analytics
              </p>
            </div>
          </div>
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

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard
            title="Total Users"
            value={stats?.alumni ?? 0}
            icon={<Users />}
            color="text-blue-500"
            note="All registered members"
            trend={stats?.totalUsers ? `${stats.totalUsers} regular users` : ''}
          />
          <StatCard
            title="Total Events"
            value={stats?.totalEvents ?? 0}
            icon={<Calendar />}
            color="text-green-500"
            note="All time events"
            trend={stats?.upcomingEvents ? `${stats.upcomingEvents} upcoming` : ''}
          />
          <StatCard
            title="Active Members"
            value={stats?.activeMembers ?? 0}
            icon={<Activity />}
            color="text-purple-500"
            note="Last 30 days"
          />
          <StatCard
            title="Administrators"
            value={stats?.totalAdmins ?? 0}
            icon={<Shield />}
            color="text-orange-500"
            note="Admin accounts"
          />
        </div>

        {/* Additional Stats Row */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <StatCard
            title="Students"
            value={stats?.students ?? 0}
            icon={<Users />}
            color="text-secondary"
            note="Current students"
          />
          <StatCard
            title="Upcoming Events"
            value={stats?.upcomingEvents ?? 0}
            icon={<Calendar />}
            color="text-primary"
            note="Scheduled activities"
          />
          <StatCard
            title="Completed Events"
            value={stats?.completedEvents ?? 0}
            icon={<BarChart3 />}
            color="text-muted-foreground"
            note="Past events"
          />
        </div>

        {/* Quick Actions */}
        <Card className="glass-card mb-8 animate-fade-in">
          <CardHeader>
            <CardTitle>Admin Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <ActionButton
                icon={<Calendar className="w-8 h-8 text-primary" />}
                label="Manage Events"
                sub="Create, edit & delete"
                onClick={() => navigate('/admin/events')}
                variant="outline"
              />
              <ActionButton
                icon={<UserCog className="w-8 h-8 text-secondary" />}
                label="Manage Users"
                sub="View all users"
                onClick={() => navigate('/admin/users')}
                variant="outline"
              />
              <ActionButton
                icon={<Settings className="w-8 h-8 text-primary" />}
                label="System Settings"
                sub="Configure system"
                onClick={() => navigate('/admin/settings')}
                variant="outline"
              />
              <ActionButton
                icon={<BarChart3 className="w-8 h-8 text-secondary" />}
                label="Analytics"
                sub="View reports"
                onClick={() => navigate('/admin/analytics')}
                variant="outline"
              />
            </div>
          </CardContent>
        </Card>

        {/* Admin Info Card */}
        <Card className="glass-card animate-fade-in border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Admin Privileges
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Event Management</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Create new events</li>
                  <li>• Edit existing events</li>
                  <li>• Delete events</li>
                  <li>• View all event attendees</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">User Management</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• View all registered users</li>
                  <li>• Promote/demote user roles</li>
                  <li>• Remove fake or duplicate accounts</li>
                  <li>• Access user analytics</li>
                </ul>
              </div>
            </div>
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

const AdminDashboardSkeleton = () => (
  <div className="pt-24 px-4 container mx-auto max-w-7xl">
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
      {[1, 2, 3, 4].map((i) => (
        <Skeleton key={`stat-${i}`} className="h-32" />
      ))}
    </div>
    <Card className="glass-card">
      <CardHeader>
        <Skeleton className="h-6 w-40" />
      </CardHeader>
      <CardContent className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={`action-${i}`} className="h-20" />
        ))}
      </CardContent>
    </Card>
  </div>
);

const StatCard = ({ title, value, icon, color, note, trend }) => (
  <Card className="glass-card hover-lift">
    <CardHeader className="flex flex-row items-center justify-between pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <div className={`w-5 h-5 ${color}`}>{icon}</div>
    </CardHeader>
    <CardContent>
      <div className="text-3xl font-bold gradient-text">{value}</div>
      <p className="text-xs text-muted-foreground mt-1">{note}</p>
      {trend && (
        <p className="text-xs text-primary mt-1 font-medium">{trend}</p>
      )}
    </CardContent>
  </Card>
);

const ActionButton = ({ icon, label, sub, onClick, variant = "outline" }) => (
  <Button 
    variant={variant} 
    className="h-auto py-6 flex-col gap-2 hover-lift" 
    onClick={onClick}
  >
    {icon}
    <span className="font-semibold">{label}</span>
    <span className="text-xs text-muted-foreground">{sub}</span>
  </Button>
);

export default AdminDashboard;


