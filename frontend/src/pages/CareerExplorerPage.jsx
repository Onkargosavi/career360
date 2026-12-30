import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner, ErrorAlert, Badge, SuccessAlert } from '../components/UI';

export const CareerExplorerPage = () => {
  const { user, refreshUser } = useAuth();
  const [careers, setCareers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectingId, setSelectingId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [cRes, catRes] = await Promise.all([
        api.get('/careers', { params: { category: selectedCategory, search } }),
        api.get('/careers/categories'),
      ]);
      setCareers(cRes.data.careers);
      setCategories(['All', ...catRes.data.categories]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedCategory]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleSelectCareer = async (careerId) => {
    if (!user) return;
    setSelectingId(careerId);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.put('/users/select-career', { careerId });
      await refreshUser();
      setSuccess(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSelectingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Career Explorer</h1>
          <p className="text-sm text-slate-500">
            Explore career tracks, required technical skills, and example projects.
          </p>
        </div>
        {user && (
          <Link to="/career-questionnaire" className="btn-primary">
            <Sparkles className="w-4 h-4" />
            Take Career Finder Quiz
          </Link>
        )}
      </div>

      <ErrorAlert message={error} onRetry={loadData} />
      <SuccessAlert message={success} />

      <div className="card-surface p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search careers..."
              className="input-field pl-9 py-2 w-56"
            />
          </div>
          <button type="submit" className="btn-secondary py-2">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading careers..." />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {careers.map((career) => {
            const isSelected = user?.selectedCareer?._id === career._id || user?.selectedCareer === career._id;
            return (
              <div key={career._id} className="card-surface p-6 flex flex-col justify-between hover:shadow-md transition">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <Badge variant="purple">{career.category}</Badge>
                    <Badge variant={career.demandLevel === 'Very High' ? 'green' : 'blue'}>
                      {career.demandLevel} Demand
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{career.name}</h3>
                  <p className="text-sm text-slate-600 mt-2 line-clamp-3">{career.description}</p>

                  <div className="mt-4">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      Key Required Skills ({career.skills?.length || 0})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(career.skills || []).slice(0, 5).map((s) => (
                        <span key={s._id} className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                          {s.name}
                        </span>
                      ))}
                      {(career.skills || []).length > 5 && (
                        <span className="text-xs text-slate-400">+{career.skills.length - 5} more</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Link
                    to={`/careers/${career.slug}`}
                    className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                  >
                    View Details <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  {user && (
                    <button
                      onClick={() => handleSelectCareer(career._id)}
                      disabled={isSelected || selectingId === career._id}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                        isSelected
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Selected
                        </>
                      ) : selectingId === career._id ? (
                        'Selecting...'
                      ) : (
                        'Select Career'
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
