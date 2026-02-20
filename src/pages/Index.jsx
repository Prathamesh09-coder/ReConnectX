import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import  Navbar  from '@/components/Navbar';
import { ArrowRight, Users, Calendar, Briefcase, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import axios from 'axios';

const Index = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ JWT Token Validation (Backend Integration)
  useEffect(() => {
    const verifyToken = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setLoading(false);
          return;
        }

        // Replace with your backend API URL (from server.js)
        const response = await axios.get('http://localhost:5000/api/auth/verify', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data?.success) {
          setUser(response.data.user);
          navigate('/dashboard');
        } else {
          localStorage.removeItem('token');
        }
      } catch (err) {
        console.error('Token verification failed:', err);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, [navigate]);

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  // ✅ Original Frontend (Unchanged)
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="inline-block mb-6 px-4 py-2 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/20 animate-fade-in">
            <span className="text-sm font-medium text-primary">Welcome to ReConnectX</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight animate-scale-in">
            Connect, Network,{' '}
            <span className="gradient-text">Grow Together</span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-fade-in">
            Join our vibrant alumni community. Share experiences, find mentorship, 
            and build meaningful professional relationships.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in">
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white shadow-lg hover:shadow-xl transition-all group"
              onClick={() => navigate('/auth?mode=signup')}
            >
              Get Started
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={() => navigate('/alumni')}
            >
              Explore Alumni
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Users,
                title: 'Alumni Network',
                description: 'Connect with thousands of alumni from various batches and departments'
              },
              {
                icon: Calendar,
                title: 'Events & Meetups',
                description: 'Join exciting events, webinars, and networking sessions'
              },
              {
                icon: Briefcase,
                title: 'Career Growth',
                description: 'Find mentorship and career opportunities from experienced professionals'
              },
              {
                icon: TrendingUp,
                title: 'Share Success',
                description: 'Celebrate achievements and inspire the next generation'
              }
            ].map((feature, index) => (
              <div
                key={index}
                className="glass-card p-6 rounded-2xl hover-lift group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10">
        <div className="container mx-auto max-w-4xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '5000+', label: 'Alumni' },
              { value: '100+', label: 'Events' },
              { value: '50+', label: 'Companies' },
              { value: '20+', label: 'Years' }
            ].map((stat, index) => (
              <div key={index} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="text-4xl md:text-5xl font-bold gradient-text mb-2">{stat.value}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <div className="glass-card p-12 rounded-3xl">
            <h2 className="text-4xl font-bold mb-4">Ready to Reconnect?</h2>
            <p className="text-xl text-muted-foreground mb-8">
              Join thousands of alumni making meaningful connections
            </p>
            <Button 
              size="lg"
              className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white shadow-lg hover:shadow-xl"
              onClick={() => navigate('/auth?mode=signup')}
            >
              Join the Network
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
