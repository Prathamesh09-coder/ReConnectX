import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import axios from "axios";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
    
    // Optional: Log the 404 to your backend (for analytics)
    axios.post("http://localhost:5000/api/logs/404", {
      path: location.pathname,
      timestamp: new Date().toISOString(),
    }).catch(() => {}); // Prevent console errors if server is offline

  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <div className="text-center p-8 rounded-2xl shadow-lg glass-card">
        <h1 className="mb-4 text-6xl font-bold text-primary">404</h1>
        <p className="mb-6 text-lg text-muted-foreground">Oops! Page not found</p>
        <a
          href="/"
          className="text-white px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-md hover:shadow-xl transition-all"
        >
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;

