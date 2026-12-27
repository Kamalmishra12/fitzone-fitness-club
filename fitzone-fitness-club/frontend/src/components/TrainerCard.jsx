import { Award, CalendarPlus } from 'lucide-react';

export default function TrainerCard({ trainer, onBook }) {
  return (
    <article className="trainer-card">
      <div className="trainer-photo">
        <img
          src={trainer.imageUrl || '/images/trainer_arjun.jpg'}
          alt={trainer.name}
        />
      </div>
      <div className="trainer-body">
        <span className="trainer-spec">{trainer.specialization}</span>
        <h3>{trainer.name}</h3>
        <p className="trainer-exp">{trainer.experienceYears}+ Years Coaching Experience</p>
        <p className="trainer-certs" style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
          <Award size={14} color="#a3ff12" style={{ flexShrink: 0, marginTop: 3 }} />
          <span>{trainer.certifications}</span>
        </p>
        <p className="trainer-bio">{trainer.bio}</p>
        <button
          type="button"
          className="btn btn-secondary btn-block btn-sm"
          onClick={() => onBook(trainer)}
        >
          <CalendarPlus size={15} />
          Contact / Book Trainer
        </button>
      </div>
    </article>
  );
}
