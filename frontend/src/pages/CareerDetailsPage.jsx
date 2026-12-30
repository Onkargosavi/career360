import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ExternalLink, Layers, Briefcase } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner, ErrorAlert, SuccessAlert, Badge } from '../components/UI';

export const CareerDetailsPage = () => {
  const { idOrSlug } = useParams();
  const { user, refreshUser } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selecting, setSelecting] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/careers/${idOrSlug}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [idOrSlug]);

  const handleSelect = async () => {
    if (!data?.career) return;
    setSelecting(true);
    setError('');
    try {
      const res = await api.put('/users/select-career', { careerId: data.career._id });
      await refreshUser();
      setSuccess(res.data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSelecting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading career details..." />;
  if (error) return <ErrorAlert message={error} />;
  if (!data?.career) return null;

  const { career, skills, resources } = data;
  const isSelected = user?.selectedCareer?._id === career._id || user?.selectedCareer === career._id;

  const mustHave = skills.filter((s) => s.importance === 'must_have');
  const important = skills.filter((s) => s.importance === 'important');
  const additional = skills.filter((s) => s.importance === 'additional');

  return (
    <div className="space-y-6">
      <Link to="/careers" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600">
        <ArrowLeft className="w-4 h-4" /> Back to Career Explorer
      </Link>

      <SuccessAlert message={success} />

      <div className="card-surface p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex flex-wrap gap-2 mb-3">
            <Badge variant="purple">{career.category}</Badge>
            <Badge variant="green">{career.demandLevel} Demand</Badge>
            {career.averageSalaryRange && <Badge variant="blue">{career.averageSalaryRange}</Badge>}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{career.name}</h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">{career.description}</p>
          <p className="text-xs text-slate-500 mt-3">
            <strong>Suggested Background:</strong> {career.requiredEducation}
          </p>
        </div>

        {user && (
          <div className="shrink-0 flex flex-col gap-2">
            <button onClick={handleSelect} disabled={isSelected || selecting} className="btn-primary">
              {isSelected ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Currently Selected
                </>
              ) : selecting ? (
                'Selecting...'
              ) : (
                'Select This Career'
              )}
            </button>
            {isSelected && (
              <Link to="/skill-analysis" className="btn-secondary text-center">
                View Skill Gap Analysis
              </Link>
            )}
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-slate-900 mb-3">What Professionals Do</h2>
          <ul className="space-y-2 text-sm text-slate-600">
            {career.dailyResponsibilities?.map((r, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>{r}</span>
              </li>
            ))}
          </ul>

          <h3 className="text-sm font-bold text-slate-900 mt-6 mb-2">Tools & Technologies</h3>
          <div className="flex flex-wrap gap-2">
            {career.toolsAndTechnologies?.map((t) => (
              <Badge key={t} variant="slate">{t}</Badge>
            ))}
          </div>

          <h3 className="text-sm font-bold text-slate-900 mt-5 mb-2">Soft Skills</h3>
          <div className="flex flex-wrap gap-2">
            {career.softSkills?.map((s) => (
              <Badge key={s} variant="purple">{s}</Badge>
            ))}
          </div>
        </div>

        <div className="card-surface p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            Required Skills Breakdown
          </h2>

          {[
            { title: 'Must-Have Technical Skills', items: mustHave, variant: 'blue' },
            { title: 'Important Skills', items: important, variant: 'purple' },
            { title: 'Additional Skills', items: additional, variant: 'slate' },
          ].map(
            (group) =>
              group.items.length > 0 && (
                <div key={group.title}>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-2">{group.title}</p>
                  <div className="space-y-2">
                    {group.items.map((cs) => (
                      <div key={cs._id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{cs.skill?.name}</p>
                          <p className="text-xs text-slate-500">{cs.skill?.description}</p>
                        </div>
                        <Badge variant={group.variant}>{cs.requiredProficiency}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-violet-600" />
            Example Projects & Job Roles
          </h2>
          <div className="space-y-3">
            {career.exampleProjects?.map((p, idx) => (
              <div key={idx} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50">
                <div className="flex justify-between items-center">
                  <p className="text-sm font-semibold text-slate-900">{p.title}</p>
                  <Badge variant="amber">{p.difficulty}</Badge>
                </div>
                <p className="text-xs text-slate-600 mt-1">{p.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500 mb-2">Relevant Job Roles</p>
            <div className="flex flex-wrap gap-2">
              {career.relevantJobRoles?.map((role) => (
                <Badge key={role} variant="green">{role}</Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-slate-900 mb-3">Related Learning Resources</h2>
          {resources.length === 0 ? (
            <p className="text-sm text-slate-500">
              Browse the full <Link to="/resources" className="text-blue-600 underline">Learning Resources</Link> library for skill-specific docs.
            </p>
          ) : (
            <div className="space-y-2.5">
              {resources.map((r) => (
                <a
                  key={r._id}
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-blue-200 transition"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{r.title}</p>
                    <p className="text-xs text-slate-500">{r.resourceType} • {r.skill?.name}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-blue-600" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
