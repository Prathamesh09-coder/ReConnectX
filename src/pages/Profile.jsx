import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Briefcase, Calendar, Linkedin, Github, Globe, Edit } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { API_BASE_URL } from "@/lib/config";

const API_URL = API_BASE_URL;

const Profile = () => {
  const { id } = useParams();
  const { user, token, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if the logged-in user is viewing their own profile
  const isOwnProfile = user && (user._id === id || user.id === id);

  useEffect(() => {
    if (!id && user?.id) {
      navigate(`/profile/${user._id}`);
      return;
    }
    if (id) fetchProfile();
  }, [id, user]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const authToken = token || localStorage.getItem("auth_token");
      const response = await fetch(`${API_URL}/users/${id}`, {
        headers: authToken
          ? {
              Authorization: `Bearer ${authToken}`,
            }
          : undefined,
      });

      if (!response.ok) {
        throw new Error("Unable to load profile.");
      }

      const data = await response.json();
      setProfile(data.user || data);
    } catch (err) {
      console.error("❌ Error loading profile:", err);
      toast.error(err.message || "Failed to load profile");
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) =>
    name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "U";

  // === Loading State ===
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
        <Navbar />
        <div className="pt-24 px-4 container mx-auto max-w-4xl">
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  // === No Profile Found ===
  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
        <Navbar />
        <div className="pt-24 px-4 container mx-auto max-w-4xl text-center">
          <p className="text-lg text-muted-foreground">Profile not found</p>
        </div>
      </div>
    );
  }

  // === Profile View ===
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <Navbar />
      <div className="pt-24 px-4 container mx-auto max-w-4xl pb-12">
        <Card className="glass-card animate-fade-in">
          <div className="h-32 bg-gradient-to-r from-primary to-secondary rounded-t-2xl" />
          <CardContent className="relative pt-0 pb-8">
            <div className="flex flex-col md:flex-row gap-6 -mt-16 px-6">
              {/* === Profile Avatar === */}
              <div className="flex-shrink-0">
                {profile.profile_photo_url ? (
                  <img
                    src={profile.profile_photo_url}
                    alt={profile.full_name}
                    className="w-32 h-32 rounded-2xl object-cover ring-4 ring-background"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-4xl font-bold ring-4 ring-background">
                    {getInitials(profile.full_name)}
                  </div>
                )}
              </div>

              {/* === Profile Info === */}
              <div className="flex-1 mt-16 md:mt-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-3xl font-bold mb-1">{profile.full_name}</h1>
                    {profile.job_title && (
                      <p className="text-muted-foreground flex items-center gap-2">
                        <Briefcase className="w-4 h-4" />
                        {profile.job_title}
                        {profile.company ? ` at ${profile.company}` : ""}
                      </p>
                    )}
                  </div>

                  {isOwnProfile && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/edit-profile/${profile._id || profile.id}`)}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Profile
                    </Button>
                  )}
                </div>

                {/* === Basic Info === */}
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-4">
                  {profile.department && (
                    <span className="flex items-center gap-1">🏫 {profile.department}</span>
                  )}
                  {profile.batch_year && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Batch {profile.batch_year}
                    </span>
                  )}
                  {profile.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {profile.location}
                    </span>
                  )}
                </div>

                {/* === Social Links === */}
                {(profile.linkedin_url || profile.github_url || profile.portfolio_url) && (
                  <div className="flex gap-3 mt-4">
                    {profile.linkedin_url && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => window.open(profile.linkedin_url, "_blank")}
                      >
                        <Linkedin className="w-4 h-4" />
                      </Button>
                    )}
                    {profile.github_url && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => window.open(profile.github_url, "_blank")}
                      >
                        <Github className="w-4 h-4" />
                      </Button>
                    )}
                    {profile.portfolio_url && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => window.open(profile.portfolio_url, "_blank")}
                      >
                        <Globe className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* === About / Bio === */}
            {profile.bio && (
              <div className="mt-8 px-6">
                <h2 className="text-xl font-semibold mb-2">About</h2>
                <p className="text-muted-foreground whitespace-pre-line">{profile.bio}</p>
              </div>
            )}

            {/* === Achievements === */}
            {profile.achievements && (
              <div className="mt-6 px-6">
                <h2 className="text-xl font-semibold mb-2">Achievements</h2>
                <p className="text-muted-foreground whitespace-pre-line">
                  {profile.achievements}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;

