import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ErrorAlert } from '../../components/UI';

export const AdminLoginPage = () => {
  const { adminLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await adminLogin(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl p-8 shadow-xl">
        <div className="text-center mb-6">
          <img
            src="/logo.jpg"
            alt="Career 360 AI Logo"
            className="w-20 h-20 rounded-2xl object-cover bg-white border border-slate-200 shadow-sm mx-auto mb-3"
          />
          <h1 className="text-2xl font-bold text-slate-900">Administrator Login</h1>
          <p className="text-xs text-slate-500 mt-1">Career 360 AI Platform Management</p>
        </div>

        <ErrorAlert message={error} />

        <form onSubmit={handleSubmit} className="space-y-4 mt-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Admin Email</label>
            <div className="relative">
              {!email && <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`input-field ${email ? 'pl-3.5' : 'pl-10'}`}
                placeholder="admin@career360.ai"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              {!password && <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />}
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`input-field ${password ? 'pl-3.5' : 'pl-10'}`}
                placeholder="••••••••"
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in...' : 'Sign In as Administrator'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 mt-6">
          <Link to="/login" className="text-blue-600 hover:underline">
            Return to Student Login
          </Link>
        </p>
      </div>
    </div>
  );
};
