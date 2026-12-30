import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ErrorAlert, SuccessAlert } from '../components/UI';
import api from '../services/api';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('login'); // 'login' | 'forgot' | 'reset'
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setSuccessMsg(
        data.resetToken
          ? `${data.message} Dev reset token: ${data.resetToken}`
          : data.message
      );
      if (data.resetToken) setResetToken(data.resetToken);
      setMode('reset');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token: resetToken, password: newPassword });
      setSuccessMsg('Password reset! You can now sign in with your new password.');
      setMode('login');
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
          <h1 className="text-2xl font-bold text-slate-900">
            {mode === 'login' ? 'Welcome Back' : mode === 'forgot' ? 'Forgot Password' : 'Reset Password'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {mode === 'login'
              ? 'Sign in to continue your Career 360 AI journey'
              : 'Recover access to your student account'}
          </p>
        </div>

        <div className="space-y-4">
          <ErrorAlert message={error} />
          <SuccessAlert message={successMsg} />
        </div>

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4 mt-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                {!email && <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />}
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`input-field ${email ? 'pl-3.5' : 'pl-10'}`}
                  placeholder="student@university.edu"
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setError(''); }}
                  className="text-xs font-medium text-blue-600 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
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
              {loading ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-4 mt-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Registered Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="student@university.edu"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Sending...' : 'Request Reset Token'}
            </button>
            <button type="button" onClick={() => setMode('login')} className="btn-secondary w-full">
              Back to Sign In
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4 mt-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Reset Token</label>
              <input
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                className="input-field"
                placeholder="Paste reset token"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">New Password (min 6 chars)</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input-field"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-slate-500 mt-6">
          New to Career 360 AI?{' '}
          <Link to="/register" className="font-semibold text-blue-600 hover:underline">
            Create Student Account
          </Link>
        </p>
      </div>
    </div>
  );
};
