import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner, ErrorAlert, Badge } from '../../components/UI';

export const AdminUsersPage = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStudents = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/students', { params: { search } });
      setStudents(data.students || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const toggleActive = async (id) => {
    try {
      const { data } = await api.patch(`/admin/students/${id}/toggle-active`);
      setStudents((prev) => prev.map((s) => (s._id === id ? { ...s, isActive: data.student.isActive } : s)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Student Management</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadStudents();
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              className="input-field pl-9 py-2"
            />
          </div>
          <button type="submit" className="btn-secondary py-2">Search</button>
        </form>
      </div>

      <ErrorAlert message={error} />

      {loading ? (
        <LoadingSpinner label="Loading students..." />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Selected Career</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s) => (
                <tr key={s._id}>
                  <td className="p-4 font-semibold text-slate-900">{s.name}</td>
                  <td className="p-4 text-slate-600">{s.email}</td>
                  <td className="p-4 text-slate-600">{s.selectedCareer?.name || 'Not selected'}</td>
                  <td className="p-4">
                    <Badge variant={s.isActive ? 'green' : 'red'}>{s.isActive ? 'Active' : 'Deactivated'}</Badge>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => toggleActive(s._id)} className="btn-secondary py-1 px-3 text-xs">
                      {s.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
