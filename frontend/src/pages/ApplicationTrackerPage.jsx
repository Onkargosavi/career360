import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ExternalLink } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner, ErrorAlert, EmptyState, ConfirmDialog } from '../components/UI';

const STATUSES = ['Interested', 'Applied', 'Assessment', 'Interview', 'Selected', 'Rejected'];

export const ApplicationTrackerPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const loadApps = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/job-applications');
      setApplications(data.applications || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApps();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      const { data } = await api.patch(`/job-applications/${id}`, { status });
      setApplications((prev) => prev.map((a) => (a._id === id ? data.application : a)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/job-applications/${deleteId}`);
      setApplications((prev) => prev.filter((a) => a._id !== deleteId));
      setDeleteId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading application tracker..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Job Application Tracker</h1>
          <p className="text-sm text-slate-500">Track your external job applications from Interested to Selected.</p>
        </div>
        <Link to="/jobs" className="btn-primary">Browse Jobs</Link>
      </div>

      <ErrorAlert message={error} onRetry={loadApps} />

      {applications.length === 0 ? (
        <EmptyState
          title="No Tracked Applications Yet"
          description="Apply externally on any job listing and mark it as Applied to track your progress here."
          action={<Link to="/jobs" className="btn-primary">Explore Job Matches</Link>}
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
              <tr>
                <th className="p-4">Job Role</th>
                <th className="p-4">Company</th>
                <th className="p-4">Status</th>
                <th className="p-4">Applied Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => (
                <tr key={app._id}>
                  <td className="p-4 font-semibold text-slate-900">
                    <Link to={`/jobs/${app.job?._id}`} className="hover:text-blue-600">
                      {app.job?.title || 'Job'}
                    </Link>
                  </td>
                  <td className="p-4 text-slate-600">{app.job?.company}</td>
                  <td className="p-4">
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app._id, e.target.value)}
                      className="input-field py-1.5 w-36 text-xs"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-xs text-slate-500">{new Date(app.appliedAt).toLocaleDateString()}</td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {app.job?.applicationUrl && (
                        <a
                          href={app.job.applicationUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                          title="Open job link"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        onClick={() => setDeleteId(app._id)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Remove Tracked Application"
        message="Remove this job from your application tracker?"
        confirmLabel="Remove"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};
