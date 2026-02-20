import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Settings, Database, Key, Bell, Globe } from 'lucide-react';
import { toast } from 'sonner';

const AdminSettings = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    } else if (!authLoading && user && user.role !== 'admin') {
      navigate('/dashboard');
    }
  }, [user, authLoading, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
        <Navbar />
        <div className="pt-24 px-4 container mx-auto max-w-7xl">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <Navbar />

      <div className="pt-24 px-4 container mx-auto max-w-4xl pb-12">
        <div className="flex items-center gap-3 mb-8">
          <h1 className="text-4xl font-bold">System Settings</h1>
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 border border-primary/20">
            <Shield className="w-5 h-5 text-primary" />
            <span className="text-sm font-semibold text-primary">Admin</span>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Database className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Database Management</CardTitle>
                  <CardDescription>Manage database connections and backups</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Database Status</p>
                  <p className="text-sm text-muted-foreground">MongoDB connection active</p>
                </div>
                <Badge variant="default" className="bg-green-500">Connected</Badge>
              </div>
              <Button variant="outline" onClick={() => toast.info('Backup feature coming soon')}>
                Create Backup
              </Button>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Key className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Security Settings</CardTitle>
                  <CardDescription>Configure authentication and security options</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="font-medium">JWT Token Expiry</p>
                <p className="text-sm text-muted-foreground">Current: 7 days</p>
              </div>
              <div className="space-y-2">
                <p className="font-medium">Password Requirements</p>
                <p className="text-sm text-muted-foreground">Minimum 6 characters</p>
              </div>
              <Button variant="outline" onClick={() => toast.info('Security settings update coming soon')}>
                Update Settings
              </Button>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Notifications</CardTitle>
                  <CardDescription>Configure system notifications</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Email Notifications</p>
                  <p className="text-sm text-muted-foreground">Send email alerts for important events</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => toast.info('Notification settings coming soon')}>
                  Configure
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>General Settings</CardTitle>
                  <CardDescription>Application-wide configuration</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="font-medium">Application Name</p>
                <p className="text-sm text-muted-foreground">ReConnectX Alumni Network</p>
              </div>
              <div className="space-y-2">
                <p className="font-medium">Version</p>
                <p className="text-sm text-muted-foreground">1.0.0</p>
              </div>
              <Button variant="outline" onClick={() => toast.info('General settings update coming soon')}>
                Update Settings
              </Button>
            </CardContent>
          </Card>

          <Card className="glass-card border-primary/20">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Button variant="outline" onClick={() => navigate('/admin/events')}>
                  <Settings className="w-4 h-4 mr-2" />
                  Manage Events
                </Button>
                <Button variant="outline" onClick={() => navigate('/admin/users')}>
                  <Settings className="w-4 h-4 mr-2" />
                  Manage Users
                </Button>
                <Button variant="outline" onClick={() => navigate('/admin/analytics')}>
                  <Settings className="w-4 h-4 mr-2" />
                  View Analytics
                </Button>
                <Button variant="outline" onClick={() => navigate('/admin/dashboard')}>
                  <Settings className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;

