import { useEffect, useState } from 'react';
import { fitzoneApi } from '../api/client';
import TrainerCard from '../components/TrainerCard';
import TrainerBookingModal from '../components/TrainerBookingModal';
import LoadingState from '../components/LoadingState';

export default function TrainersPage() {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTrainer, setSelectedTrainer] = useState(null);

  useEffect(() => {
    fitzoneApi
      .trainers(false)
      .then(setTrainers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Expert Coaches</span>
          <h1>Meet The Team Behind Your Results</h1>
          <p>
            Work 1-on-1 with accredited strength coaches, fat-loss specialists, physique architects,
            and mobility practitioners.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {loading && <LoadingState label="Loading coaches..." />}
          {error && <div className="alert alert-error">{error}</div>}
          {!loading && !error && (
            <div className="grid-4">
              {trainers.map((trainer) => (
                <TrainerCard key={trainer.id} trainer={trainer} onBook={setSelectedTrainer} />
              ))}
            </div>
          )}
        </div>
      </section>

      <TrainerBookingModal trainer={selectedTrainer} onClose={() => setSelectedTrainer(null)} />
    </main>
  );
}
