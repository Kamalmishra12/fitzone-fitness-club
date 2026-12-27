import { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { fitzoneApi } from '../api/client';
import PricingSection from '../components/PricingSection';
import LoadingState from '../components/LoadingState';

export default function PlansPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fitzoneApi
      .plans()
      .then(setPlans)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Memberships</span>
          <h1>Choose Your Commitment</h1>
          <p>
            All pricing is dynamically managed from the club admin panel with monthly, quarterly, and
            yearly options designed for flexibility and value.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {loading && <LoadingState label="Loading membership plans..." />}
          {error && <div className="alert alert-error">{error}</div>}
          {!loading && !error && <PricingSection plans={plans} />}

          <div
            className="alert alert-info"
            style={{ marginTop: 44, maxWidth: 820, marginLeft: 'auto', marginRight: 'auto' }}
          >
            <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Transparent Payment Confirmation:</strong> Submitting a membership application saves
              your booking with status <em>Awaiting Provider Confirmation</em>. Online checkout is
              architected for Razorpay — memberships are never marked paid until verified by the payment
              provider or confirmed at our reception desk.
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
