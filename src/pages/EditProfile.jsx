import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { API_BASE_URL } from '@/lib/config';

const API_URL = API_BASE_URL;

const EditProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token, refreshUser } = useAuth();

  const [form, setForm] = useState({
    full_name: '',
    batch_year: '',
    department: '',
    job_title: '',
    company: '',
    location: '',
    profile_photo_url: '',
    linkedin_url: '',
    github_url: '',
    portfolio_url: '',
    bio: '',
    achievements: '',
    phone_number: '', // ⭐ ADDED
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const profileId = id || user?._id || user?.id;

  useEffect(() => {
    if (!profileId) return;
    loadProfile(profileId);
  }, [profileId, token]);

  const loadProfile = async (profileId) => {
    try {
      setLoading(true);
      const authToken = token || localStorage.getItem('auth_token');
      const res = await fetch(`${API_URL}/users/${profileId}`, {
        headers: authToken
          ? { Authorization: `Bearer ${authToken}` }
          : undefined,
      });

      if (!res.ok) {
        const { message } = await res.json().catch(() => ({ message: 'Failed to load profile' }));
        throw new Error(message);
      }

      const data = await res.json();
      const profile = data.user || data;

      setForm({
        full_name: profile.full_name || '',
        batch_year: profile.batch_year ? String(profile.batch_year) : '',
        department: profile.department || '',
        job_title: profile.job_title || '',
        company: profile.company || '',
        location: profile.location || '',
        profile_photo_url: profile.profile_photo_url || '',
        linkedin_url: profile.linkedin_url || '',
        github_url: profile.github_url || '',
        portfolio_url: profile.portfolio_url || '',
        bio: profile.bio || '',
        achievements: profile.achievements || '',
        phone_number: profile.phone_number || '', // ⭐ ADDED
      });
    } catch (err) {
      console.error('Profile load error:', err);
      toast.error(err.message || 'Unable to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!profileId) return;

    try {
      setSaving(true);
      const authToken = token || localStorage.getItem('auth_token');
      if (!authToken) {
        throw new Error('Authentication required. Please sign in again.');
      }

      const payload = {
        ...form,
        batch_year: form.batch_year ? Number(form.batch_year) : undefined,
      };

      const res = await fetch(`${API_URL}/users/${profileId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const { message } = await res.json().catch(() => ({ message: 'Update failed' }));
        throw new Error(message);
      }

      toast.success('Profile updated successfully!');
      refreshUser();
      navigate(`/profile/${profileId}`);
    } catch (err) {
      console.error('Profile update error:', err);
      toast.error(err.message || 'Unable to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
        <Navbar />
        <div className="pt-24 px-4 container mx-auto max-w-3xl">
          <Skeleton className="h-[500px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <Navbar />
      <div className="pt-24 px-4 container mx-auto max-w-3xl pb-12">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Edit Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-6" onSubmit={handleSubmit}>
              
              {/* ⭐ PERSONAL INFO SECTION WITH PHONE NUMBER */}
              <section className="grid gap-4 md:grid-cols-2">
                <InputField label="Full Name" value={form.full_name} onChange={handleChange('full_name')} required />

                <InputField label="Batch Year" type="number" value={form.batch_year} onChange={handleChange('batch_year')} />

                <InputField label="Department" value={form.department} onChange={handleChange('department')} />

                <InputField label="Job Title" value={form.job_title} onChange={handleChange('job_title')} />

                <InputField label="Company" value={form.company} onChange={handleChange('company')} />

                <InputField label="Location" value={form.location} onChange={handleChange('location')} />

                {/* ⭐ ADDED PHONE NUMBER FIELD */}
                <InputField
                  label="Phone Number"
                  value={form.phone_number}
                  onChange={handleChange('phone_number')}
                  placeholder="+91XXXXXXXXXX"
                />
              </section>

              {/* LINKS */}
              <section className="grid gap-4 md:grid-cols-2">
                <InputField label="Profile Photo URL" value={form.profile_photo_url} onChange={handleChange('profile_photo_url')} />
                <InputField label="LinkedIn URL" value={form.linkedin_url} onChange={handleChange('linkedin_url')} />
                <InputField label="GitHub URL" value={form.github_url} onChange={handleChange('github_url')} />
                <InputField label="Portfolio URL" value={form.portfolio_url} onChange={handleChange('portfolio_url')} />
              </section>

              {/* BIO + ACHIEVEMENTS */}
              <section className="space-y-4">
                <TextareaField label="Bio" value={form.bio} onChange={handleChange('bio')} />
                <TextareaField label="Achievements" value={form.achievements} onChange={handleChange('achievements')} />
              </section>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => navigate(-1)} disabled={saving}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving…' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const InputField = ({ label, value, onChange, type = 'text', required = false, placeholder }) => (
  <div className="space-y-2">
    <label className="text-sm font-medium text-muted-foreground">{label}</label>
    <Input type={type} value={value} onChange={onChange} required={required} placeholder={placeholder} />
  </div>
);

const TextareaField = ({ label, value, onChange, placeholder }) => (
  <div className="space-y-2">
    <label className="text-sm font-medium text-muted-foreground">{label}</label>
    <Textarea rows={4} value={value} onChange={onChange} placeholder={placeholder} />
  </div>
);

export default EditProfile;


