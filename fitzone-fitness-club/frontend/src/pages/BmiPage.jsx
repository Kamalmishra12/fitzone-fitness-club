import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, ArrowRight, AlertCircle } from 'lucide-react';
import { fitzoneApi } from '../api/client';

function getMarkerPosition(bmi) {
  const clamped = Math.max(14, Math.min(40, Number(bmi || 22)));
  return ((clamped - 14) / (40 - 14)) * 100;
}

function getCategoryBadge(code) {
  switch (code) {
    case 'UNDERWEIGHT': return 'badge-info';
    case 'NORMAL': return 'badge-success';
    case 'OVERWEIGHT': return 'badge-warn';
    case 'OBESITY': return 'badge-danger';
    default: return 'badge-neutral';
  }
}

export default function BmiPage() {
  const [heightCm, setHeightCm] = useState('175');
  const [weightKg, setWeightKg] = useState('72');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCalculate = async (e) => {
    e.preventDefault();
    setError('');
    const h = Number(heightCm);
    const w = Number(weightKg);
    if (!h || h < 80 || h > 260) {
      setError('Please enter a valid height between 80 cm and 260 cm.');
      return;
    }
    if (!w || w < 20 || w > 350) {
      setError('Please enter a valid weight between 20 kg and 350 kg.');
      return;
    }

    setLoading(true);
    try {
      const res = await fitzoneApi.calculateBmi({ heightCm: h, weightKg: w });
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Assessment Tool</span>
          <h1>BMI Calculator</h1>
          <p>
            Enter your height and weight to calculate your Body Mass Index, classification band, and a
            practical FITZONE training recommendation.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="surface-card">
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.8rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                Enter Your Metrics
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 24 }}>
                BMI is a helpful starting screening metric alongside body composition, strength, and lifestyle habits.
              </p>

              {error && (
                <div className="alert alert-error" style={{ marginBottom: 18 }}>
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleCalculate} className="form-grid">
                <div className="form-field">
                  <label htmlFor="bmi-height">Height (cm)</label>
                  <input
                    id="bmi-height"
                    type="number"
                    step="0.1"
                    min="80"
                    max="260"
                    className="input tabular"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    placeholder="e.g. 175"
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="bmi-weight">Weight (kg)</label>
                  <input
                    id="bmi-weight"
                    type="number"
                    step="0.1"
                    min="20"
                    max="350"
                    className="input tabular"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="e.g. 72"
                    required
                  />
                </div>
                <div className="form-field full">
                  <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
                    {loading ? <span className="spinner spinner-sm" /> : <Calculator size={18} />}
                    Calculate My BMI
                  </button>
                </div>
              </form>
            </div>

            <div className="bmi-result-card">
              {!result ? (
                <div style={{ padding: '16px 0' }}>
                  <span className="eyebrow">Reference Guide</span>
                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.8rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      marginBottom: 16,
                    }}
                  >
                    BMI Categories
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--border-subtle)' }}>
                      <span className="badge badge-info">Underweight</span>
                      <span className="tabular" style={{ color: 'var(--text-secondary)' }}>&lt; 18.5</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--border-subtle)' }}>
                      <span className="badge badge-success">Normal weight</span>
                      <span className="tabular" style={{ color: 'var(--text-secondary)' }}>18.5 – 24.9</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--border-subtle)' }}>
                      <span className="badge badge-warn">Overweight</span>
                      <span className="tabular" style={{ color: 'var(--text-secondary)' }}>25.0 – 29.9</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span className="badge badge-danger">Obesity</span>
                      <span className="tabular" style={{ color: 'var(--text-secondary)' }}>30.0 and above</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span className="eyebrow" style={{ marginBottom: 0 }}>Your Result</span>
                    <span className={`badge ${getCategoryBadge(result.statusCode)}`}>{result.category}</span>
                  </div>
                  <div className="bmi-score tabular">{result.bmi.toFixed(1)}</div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: 4 }}>
                    Body Mass Index (kg/m²)
                  </p>

                  <div className="bmi-scale" aria-hidden="true">
                    <div className="bmi-marker" style={{ left: `${getMarkerPosition(result.bmi)}%` }} />
                  </div>
                  <div className="bmi-legend">
                    <span>Underweight</span>
                    <span>Normal</span>
                    <span>Overweight</span>
                    <span style={{ textAlign: 'right' }}>Obesity</span>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: 18,
                      marginBottom: 20,
                    }}
                  >
                    <strong style={{ display: 'block', fontSize: '0.82rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
                      Fitness Recommendation
                    </strong>
                    <p style={{ fontSize: '0.92rem', color: '#d8dee8' }}>{result.recommendation}</p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      Recommended track: <strong style={{ color: 'var(--text-primary)' }}>{result.suggestedProgram}</strong>
                    </span>
                    <Link to="/programs" className="btn btn-secondary btn-sm">
                      Explore Track <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
