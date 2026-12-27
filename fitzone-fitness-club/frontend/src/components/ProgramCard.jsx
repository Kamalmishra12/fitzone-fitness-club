import { Clock, Flame, Signal } from 'lucide-react';
import { humanizeLabel } from '../utils/format';

export default function ProgramCard({ program }) {
  return (
    <article className="program-card">
      <div className="program-media">
        <img
          src={program.imageUrl || '/images/program_strength.jpg'}
          alt={program.title}
          loading="lazy"
        />
        <span className="program-category">{program.category}</span>
      </div>
      <div className="program-body">
        <h3>{program.title}</h3>
        <p>{program.description}</p>
        <div className="program-meta">
          <span>
            <Clock size={14} color="#a3ff12" />
            {program.duration}
          </span>
          <span>
            <Signal size={14} color="#a3ff12" />
            {humanizeLabel(program.difficultyLevel)}
          </span>
          {program.caloriesBurn && (
            <span>
              <Flame size={14} color="#a3ff12" />
              {program.caloriesBurn}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
