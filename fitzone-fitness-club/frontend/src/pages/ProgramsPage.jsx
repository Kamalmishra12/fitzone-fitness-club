import { useEffect, useState, useCallback } from 'react';
import { Search } from 'lucide-react';
import { fitzoneApi } from '../api/client';
import ProgramCard from '../components/ProgramCard';
import LoadingState from '../components/LoadingState';

const DIFFICULTIES = ['', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'ALL_LEVELS'];
const DIFFICULTY_LABELS = {
  '': 'All Levels',
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
  ALL_LEVELS: 'Open / All',
};

export default function ProgramsPage() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [search, setSearch] = useState('');

  const loadPrograms = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (difficulty) params.difficulty = difficulty;
      if (search.trim()) params.search = search.trim();
      const data = await fitzoneApi.programs(params);
      setPrograms(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [difficulty, search]);

  useEffect(() => {
    const timer = setTimeout(loadPrograms, 180);
    return () => clearTimeout(timer);
  }, [loadPrograms]);

  return (
    <main>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Workout Programs</span>
          <h1>Train With Purpose</h1>
          <p>
            From rapid fat-loss conditioning to heavy barbell strength and restorative yoga — pick the
            track engineered for your goal.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="filter-bar">
            <div className="chip-row" role="group" aria-label="Filter by difficulty">
              {DIFFICULTIES.map((level) => (
                <button
                  key={level || 'all'}
                  type="button"
                  className={`chip ${difficulty === level ? 'active' : ''}`}
                  onClick={() => setDifficulty(level)}
                >
                  {DIFFICULTY_LABELS[level]}
                </button>
              ))}
            </div>

            <div style={{ position: 'relative', minWidth: 260 }}>
              <Search
                size={16}
                color="#6e7787"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="search"
                className="input"
                style={{ paddingLeft: 38 }}
                placeholder="Search programs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search workout programs"
              />
            </div>
          </div>

          {error && <div className="alert alert-error" style={{ marginBottom: 24 }}>{error}</div>}
          {loading ? (
            <LoadingState label="Loading workout programs..." />
          ) : programs.length === 0 ? (
            <div className="surface-card" style={{ textAlign: 'center', padding: 48 }}>
              <p style={{ color: 'var(--text-secondary)' }}>No programs matched your current filter.</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 16 }}
                onClick={() => {
                  setDifficulty('');
                  setSearch('');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid-3">
              {programs.map((program) => (
                <ProgramCard key={program.id} program={program} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
