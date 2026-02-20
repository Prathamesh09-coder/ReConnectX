import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Users, LogOut, User, Shield, Settings } from "lucide-react";

const Navbar = () => {
  const { user, signOut } = useAuth();

  return (
    <nav className="fixed top-0 left-0 w-full z-50 glass-card border-b backdrop-blur-md bg-white/30 dark:bg-gray-900/30">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Brand */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <Users className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">ReConnectX</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link to="/dashboard">
                  <Button variant="ghost">Dashboard</Button>
                </Link>
                <Link to="/alumni">
                  <Button variant="ghost">Alumni</Button>
                </Link>
                <Link to="/events">
                  <Button variant="ghost">Events</Button>
                </Link>
                {(user?.role === 'admin' || user?.role === 'aso_admin') && (
                  <>
                    <Link to="/admin/dashboard">
                      <Button variant="ghost" className="flex items-center gap-2">
                        <Shield className="w-4 h-4" />
                        <span>Admin</span>
                      </Button>
                    </Link>
                  </>
                )}
                <Link to={`/profile/${user?._id || user?.id}`}> 
                  <Button variant="ghost" size="icon" title="Profile">
                    <User className="w-5 h-5" />
                  </Button>
                </Link>
                <Button
                  onClick={signOut}
                  variant="outline"
                  size="icon"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </Button>
              </>
            ) : (
              <>
                <Link to="/auth">
                  <Button variant="outline">Sign In</Button>
                </Link>
                <Link to="/auth?mode=signup">
                  <Button className="bg-gradient-to-r from-primary to-secondary text-white hover:opacity-90">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

