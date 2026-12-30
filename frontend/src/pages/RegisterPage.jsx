import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, GraduationCap, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ErrorAlert } from '../components/UI';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    degree: '',
    fieldOfStudy: '',
    currentStatus: 'college_student',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        education: {
          degree: form.degree,
          fieldOfStudy: form.fieldOfStudy,
          currentStatus: form.currentStatus,
        },
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full card-surface p-8">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center justify-center mb-3">
            <img
              src="/logo.jpg"
              alt="Career 360 AI Logo"
              className="w-20 h-20 rounded-2xl object-cover bg-white border border-slate-200 shadow-sm"
            />
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Create Student Account</h1>
          <p className="text-sm text-slate-500 mt-1">Start tracking your career readiness with AI</p>
        </div>

        <ErrorAlert message={error} />

        <form onSubmit={handleSubmit} className="space-y-4 mt-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
            <div className="relative">
              {!form.name && <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />}
              <input
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={`input-field ${form.name ? 'pl-3.5' : 'pl-10'}`}
                placeholder="Aarav Sharma"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
            <div className="relative">
              {!form.email && <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />}
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={`input-field ${form.email ? 'pl-3.5' : 'pl-10'}`}
                placeholder="aarav@college.edu"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password (min 6 chars)</label>
            <div className="relative">
              {!form.password && <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />}
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className={`input-field ${form.password ? 'pl-3.5' : 'pl-10'}`}
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Status</label>
              <select
                value={form.currentStatus}
                onChange={(e) => setForm({ ...form, currentStatus: e.target.value })}
                className="input-field"
              >
                <option value="college_student">College Student</option>
                <option value="graduate">Graduate</option>
                <option value="fresher">Fresher</option>
                <option value="working_professional">Working Pro</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Degree / Major</label>
              <div className="relative">
                {!form.degree && <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />}
                <input
                  type="text"
                  value={form.degree}
                  onChange={(e) => setForm({ ...form, degree: e.target.value })}
                  className={`input-field ${form.degree ? 'pl-3.5' : 'pl-9'}`}
                  placeholder="B.Tech CS"
                />
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating Account...' : 'Create Account'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blue-600 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
