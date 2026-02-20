import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Search, MapPin, Briefcase, Calendar, User as UserIcon, Shield, Settings } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { API_BASE_URL } from '@/lib/config';

const API_URL = API_BASE_URL;

const Alumni = () => {
  const { token, loading: authLoading, user } = useAuth();
  const navigate = useNavigate();

  const [alumni, setAlumni] = useState([]);
  const [filteredAlumni, setFilteredAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterYear, setFilterYear] = useState('');

  useEffect(() => {
    const loadAlumni = async () => {
      try {
        setLoading(true);
        const authToken = token || localStorage.getItem('auth_token');

        const res = await fetch(`${API_URL}/users`, {
          headers: authToken
            ? {
                Authorization: `Bearer ${authToken}`,
              }
            : undefined,
        });

        if (!res.ok) {
          const { message } = await res.json().catch(() => ({ message: 'Failed to load alumni' }));
          throw new Error(message);
        }

        const data = await res.json();

        // ✔ All users can view directory
        // ❌ Admins are NOT shown in grid
        const list = Array.isArray(data)
          ? data.filter((person) => person.role !== "admin")
          : (data.users || []).filter((person) => person.role !== "admin");

        setAlumni(list);
        setFilteredAlumni(list);

      } catch (error) {
        console.error('Error loading alumni:', error);
        toast.error(error.message || 'Unable to load alumni.');
        setAlumni([]);
        setFilteredAlumni([]);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading) {
      loadAlumni();
    }
  }, [token, authLoading, user]);

  useEffect(() => {
    let filtered = alumni;
    const term = searchTerm.toLowerCase();

    if (term) {
      filtered = filtered.filter(a =>
        a.full_name?.toLowerCase().includes(term) ||
        a.department?.toLowerCase().includes(term) ||
        a.company?.toLowerCase().includes(term)
      );
    }

    if (filterYear) {
      filtered = filtered.filter(a => a.batch_year?.toString() === filterYear);
    }

    setFilteredAlumni(filtered);
  }, [searchTerm, filterYear, alumni]);

  const getInitials = (name) =>
    name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
        <Navbar />
        <div className="pt-24 px-4 container mx-auto max-w-6xl">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <Navbar />
      <div className="pt-24 px-4 container mx-auto max-w-6xl pb-12">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-bold">Alumni Directory</h1>

                {user?.role === 'admin' && (
                  <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-primary/10 border border-primary/20">
                    <Shield className="w-4 h-4 text-primary" />
                    <span className="text-xs font-semibold text-primary">Admin</span>
                  </div>
                )}
              </div>
              <p className="text-muted-foreground">
                View and connect with {alumni.length}+ users
              </p>
            </div>

            {user?.role === 'admin' && (
              <Button onClick={() => navigate('/admin/users')} className="gap-2">
                <Settings className="w-4 h-4" />
                Manage Users
              </Button>
            )}
          </div>
        </div>

        <Card className="glass-card mb-8">
          <CardContent className="pt-6 flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, department, or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Input
              type="number"
              placeholder="Filter by year"
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="md:w-48"
            />

            {(searchTerm || filterYear) && (
              <Button variant="outline" onClick={() => {
                setSearchTerm('');
                setFilterYear('');
              }}>
                Clear
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Directory Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredAlumni.map((alumnus) => {
            const profileId = alumnus._id || alumnus.id;
            return (
              <Card
                key={profileId}
                className="glass-card hover-lift cursor-pointer group"
                onClick={() => navigate(`/profile/${profileId}`)}
              >
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center mb-4">
                    {alumnus.profile_photo_url ? (
                      <img
                        src={alumnus.profile_photo_url}
                        alt={alumnus.full_name}
                        className="w-20 h-20 rounded-full object-cover mb-4 ring-4 ring-primary/20"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-2xl font-bold mb-4">
                        {getInitials(alumnus.full_name)}
                      </div>
                    )}

                    <h3 className="font-semibold text-lg mb-1">{alumnus.full_name}</h3>

                    {alumnus.job_title && alumnus.company && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                        <Briefcase className="w-3 h-3" />
                        {alumnus.job_title} at {alumnus.company}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 text-sm text-muted-foreground">
                    {alumnus.department && (
                      <div className="flex items-center gap-2">
                        <UserIcon className="w-4 h-4" />
                        <span>{alumnus.department}</span>
                      </div>
                    )}

                    {alumnus.batch_year && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>Batch of {alumnus.batch_year}</span>
                      </div>
                    )}

                    {alumnus.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{alumnus.location}</span>
                      </div>
                    )}
                  </div>

                  {alumnus.bio && (
                    <p className="text-sm text-muted-foreground mt-4 line-clamp-2">
                      {alumnus.bio}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredAlumni.length === 0 && (
          <Card className="glass-card mt-8">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No users found</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Alumni;



