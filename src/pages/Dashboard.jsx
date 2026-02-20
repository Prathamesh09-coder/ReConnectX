import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import { Skeleton } from '@/components/ui/skeleton';

// This component routes users to the appropriate dashboard based on their role
const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/auth');
      } else if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/user/dashboard');
      }
    }
  }, [user, authLoading, navigate]);

  // Show loading state while determining route
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <Navbar />
      <div className="pt-24 px-4 container mx-auto max-w-6xl">
        <div className="flex items-center justify-center h-64">
          <Skeleton className="h-8 w-64" />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
