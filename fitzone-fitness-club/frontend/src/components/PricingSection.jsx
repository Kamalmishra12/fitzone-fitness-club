import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';
import { formatINR } from '../utils/format';
import { useAuth } from '../context/AuthContext';

const DURATIONS = [
  { key: 'MONTHLY', label: 'Monthly', suffix: '/ mo', months: 1 },
  { key: 'QUARTERLY', label: 'Quarterly', suffix: '/ qtr', months: 3 },
  { key: 'YEARLY', label: 'Yearly', suffix: '/ yr', months: 12 },
];

export default function PricingSection({ plans = [], onSelectPlan }) {
  const [duration, setDuration] = useState('MONTHLY');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const currentDur = DURATIONS.find((d) => d.key === duration) || DURATIONS[0];

  const getPrice = (plan) => {
    if (duration === 'QUARTERLY') return Number(plan.quarterlyPrice);
    if (duration === 'YEARLY') return Number(plan.yearlyPrice);
    return Number(plan.monthlyPrice);
  };

  const getSavings = (plan) => {
    const baseline = Number(plan.monthlyPrice) * currentDur.months;
    const actual = getPrice(plan);
    const diff = baseline - actual;
    return diff > 0 ? Math.round((diff / baseline) * 100) : 0;
  };

  const handleChoose = (plan) => {
    if (onSelectPlan) {
      onSelectPlan(plan, duration);
      return;
    }
    if (isAuthenticated) {
      navigate(`/dashboard?tab=book&planId=${plan.id}&duration=${duration}`);
    } else {
      navigate(`/register?planId=${plan.id}&duration=${duration}`);
    }
  };

  return (
    <div>
      <div className="billing-toggle-wrap">
        <div className="billing-toggle" role="tablist" aria-label="Billing cycle">
          {DURATIONS.map((d) => (
            <button
              key={d.key}
              type="button"
              role="tab"
              aria-selected={duration === d.key}
              className={`billing-btn ${duration === d.key ? 'active' : ''}`}
              onClick={() => setDuration(d.key)}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-3">
        {plans.map((plan) => {
          const savePct = getSavings(plan);
          return (
            <div key={plan.id} className={`pricing-card ${plan.highlighted ? 'featured' : ''}`}>
              {plan.highlighted && <span className="popular-tag">Most Popular</span>}
              <h3 className="pricing-tier">{plan.name}</h3>
              <p className="pricing-tagline">{plan.tagline}</p>

              <div className="pricing-amount tabular">
                <strong>{formatINR(getPrice(plan))}</strong>
                <span>{currentDur.suffix}</span>
              </div>
              <div className="pricing-save tabular">
                {savePct > 0 ? `Save ${savePct}% compared to monthly billing` : 'Flexible billing — cancel anytime'}
              </div>

              <ul className="feature-list">
                {(plan.features || []).map((feat) => (
                  <li key={feat}>
                    <Check size={17} strokeWidth={2.5} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className={`btn btn-block ${plan.highlighted ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handleChoose(plan)}
              >
                Choose {plan.name.replace(' Plan', '')}
                <ArrowRight size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
