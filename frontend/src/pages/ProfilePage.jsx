import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner, ErrorAlert, SuccessAlert } from '../components/UI';

export const ProfilePage = () => {
  const { refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: '',
    bio: '',
    phone: '',
    location: '',
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    education: { degree: '', fieldOfStudy: '', institution: '', graduationYear: '', currentStatus: 'college_student' },
    learningPreferences: { style: 'mixed', hoursPerWeek: 10 },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api
      .get('/users/profile')
      .then(({ data }) => {
        const u = data.user;
        setForm({
          name: u.name || '',
          bio: u.bio || '',
          phone: u.phone || '',
          location: u.location || '',
          linkedinUrl: u.linkedinUrl || '',
          githubUrl: u.githubUrl || '',
          portfolioUrl: u.portfolioUrl || '',
          education: {
            degree: u.education?.degree || '',
            fieldOfStudy: u.education?.fieldOfStudy || '',
            institution: u.education?.institution || '',
            graduationYear: u.education?.graduationYear || '',
            currentStatus: u.education?.currentStatus || 'college_student',
          },
          learningPreferences: {
            style: u.learningPreferences?.style || 'mixed',
            hoursPerWeek: u.learningPreferences?.hoursPerWeek || 10,
          },
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await api.put('/users/profile', {
        ...form,
        education: {
          ...form.education,
          graduationYear: form.education.graduationYear ? Number(form.education.graduationYear) : null,
        },
        learningPreferences: {
          ...form.learningPreferences,
          hoursPerWeek: Number(form.learningPreferences.hoursPerWeek) || 10,
        },
      });
      await refreshUser();
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading profile..." />;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Student Profile</h1>
        <p className="text-sm text-slate-500">Keep your academic and learning preferences up to date.</p>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <form onSubmit={handleSubmit} className="card-surface p-6 space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="input-field"
              placeholder="City, Country"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Current Status</label>
            <select
              value={form.education.currentStatus}
              onChange={(e) => setForm({ ...form, education: { ...form.education, currentStatus: e.target.value } })}
              className="input-field"
            >
              <option value="college_student">College Student</option>
              <option value="graduate">Graduate</option>
              <option value="fresher">Fresher</option>
              <option value="working_professional">Working Professional</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="input-field"
            placeholder="Brief summary of your background and career interests..."
          />
        </div>

        <div className="border-t border-slate-100 pt-5">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Education</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Degree (e.g. B.Tech)"
              value={form.education.degree}
              onChange={(e) => setForm({ ...form, education: { ...form.education, degree: e.target.value } })}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Field of Study (e.g. Computer Science)"
              value={form.education.fieldOfStudy}
              onChange={(e) => setForm({ ...form, education: { ...form.education, fieldOfStudy: e.target.value } })}
              className="input-field"
            />
            <input
              type="text"
              placeholder="College / University"
              value={form.education.institution}
              onChange={(e) => setForm({ ...form, education: { ...form.education, institution: e.target.value } })}
              className="input-field"
            />
            <input
              type="number"
              placeholder="Graduation Year (e.g. 2027)"
              value={form.education.graduationYear}
              onChange={(e) => setForm({ ...form, education: { ...form.education, graduationYear: e.target.value } })}
              className="input-field"
            />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Links & Learning Preferences</h2>
          <div className="grid sm:grid-cols-3 gap-4 mb-4">
            <input
              type="url"
              placeholder="GitHub URL"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className="input-field"
            />
            <input
              type="url"
              placeholder="LinkedIn URL"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              className="input-field"
            />
            <input
              type="url"
              placeholder="Portfolio URL"
              value={form.portfolioUrl}
              onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Learning Style</label>
              <select
                value={form.learningPreferences.style}
                onChange={(e) =>
                  setForm({ ...form, learningPreferences: { ...form.learningPreferences, style: e.target.value } })
                }
                className="input-field"
              >
                <option value="mixed">Mixed (Videos + Docs + Projects)</option>
                <option value="hands_on">Hands-on Projects First</option>
                <option value="video">Video Tutorials</option>
                <option value="reading">Official Docs & Articles</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Study Hours / Week</label>
              <input
                type="number"
                min={1}
                max={80}
                value={form.learningPreferences.hoursPerWeek}
                onChange={(e) =>
                  setForm({
                    ...form,
                    learningPreferences: { ...form.learningPreferences, hoursPerWeek: e.target.value },
                  })
                }
                className="input-field"
              />
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
};
