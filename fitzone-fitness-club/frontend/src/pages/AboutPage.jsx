import { Link } from 'react-router-dom';
import { ShieldCheck, Dumbbell, Award, Sparkles, ArrowRight } from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';

const PILLARS = [
  {
    icon: Dumbbell,
    title: 'Modern Equipment',
    text: 'Calibrated power racks, competition barbells, curved manual treadmills, sled turf lanes, and biomechanically tuned cable towers.',
  },
  {
    icon: Award,
    title: 'Certified Trainers',
    text: 'Every coach holds recognized credentials (NSCA, NASM, ISSA, RYT-500) and mentors members with evidence-based programming.',
  },
  {
    icon: Sparkles,
    title: 'Clean & Hygienic Space',
    text: 'Hospital-grade sanitization protocols run every two hours, HEPA-filtered ventilation, fresh towel service, and spotless locker suites.',
  },
  {
    icon: ShieldCheck,
    title: 'Results-First Culture',
    text: 'Zero ego, maximum accountability. We track body composition, strength benchmarks, and mobility so progress is never guesswork.',
  },
];

export default function AboutPage() {
  return (
    <main>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">About FITZONE</span>
          <h1>Engineered For Serious Transformation</h1>
          <p>
            Founded five years ago with a simple standard — combine industrial-grade training tools,
            elite coaching, and immaculate hospitality under one roof.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: 48 }}>
            <ScrollReveal>
              <span className="eyebrow">Our Story</span>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2rem, 3.6vw, 2.8rem)',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  lineHeight: 1.05,
                  marginBottom: 16,
                }}
              >
                More Than A Gym. A Performance Sanctuary.
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
                FITZONE FITNESS CLUB was built for people tired of overcrowded floors, broken machines,
                and generic workout sheets. Across 14,000 square feet in Indiranagar, every zone is
                purposefully separated — Olympic lifting platforms, hypertrophy bays, functional CrossFit rigs,
                endurance studio, and a serene mobility room.
              </p>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                Whether you are picking up your first dumbbell or peaking for a strength meet, our team
                designs a clear roadmap tailored to your schedule, metabolism, and long-term health.
              </p>
              <Link to="/plans" className="btn btn-primary">
                Explore Memberships <ArrowRight size={16} />
              </Link>
            </ScrollReveal>

            <ScrollReveal delay={80}>
              <div
                style={{
                  borderRadius: 'var(--radius-xl)',
                  overflow: 'hidden',
                  border: '1px solid var(--border-subtle)',
                  aspectRatio: '16 / 11',
                }}
              >
                <img
                  src="/images/about_gym_floor.jpg"
                  alt="FITZONE equipment floor with dumbbells and turf lane"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section className="section section-surface">
        <div className="container">
          <div className="grid-2">
            <ScrollReveal>
              <div className="surface-card" style={{ height: '100%' }}>
                <span className="eyebrow">Our Mission</span>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.9rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    marginBottom: 12,
                  }}
                >
                  Make Elite Coaching Accessible & Measurable
                </h3>
                <p style={{ color: 'var(--text-secondary)' }}>
                  To empower 1,000+ members with intelligent strength training, practical nutrition guidance,
                  and injury-free conditioning that elevates energy, confidence, and longevity outside the gym.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={80}>
              <div className="surface-card" style={{ height: '100%' }}>
                <span className="eyebrow">Our Vision</span>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.9rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    marginBottom: 12,
                  }}
                >
                  Set The Gold Standard For Modern Fitness Clubs
                </h3>
                <p style={{ color: 'var(--text-secondary)' }}>
                  To become India’s most trusted community-led performance club — recognized for architectural
                  design, clinical-level hygiene, and life-changing member outcomes.
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <ScrollReveal>
            <div className="section-head-center">
              <span className="eyebrow">Why Choose FITZONE</span>
              <h2>Built Around Quality</h2>
              <p>Every detail on our floor removes friction so you can focus purely on the work.</p>
            </div>
          </ScrollReveal>
          <div className="grid-4">
            {PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.title} delay={idx * 60}>
                  <div className="surface-card" style={{ height: '100%' }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 10,
                        backgroundColor: 'var(--accent-wash)',
                        display: 'grid',
                        placeItems: 'center',
                        marginBottom: 18,
                      }}
                    >
                      <Icon size={22} color="#a3ff12" />
                    </div>
                    <h3
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.45rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        marginBottom: 8,
                      }}
                    >
                      {item.title}
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{item.text}</p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-surface">
        <div className="container">
          <ScrollReveal>
            <div className="section-head-center">
              <span className="eyebrow">Gym Gallery</span>
              <h2>Inside The Club</h2>
              <p>A glimpse across our strength floor, functional rigs, conditioning zone, and yoga studio.</p>
            </div>
          </ScrollReveal>
          <div className="gallery-grid">
            <div className="gallery-item wide">
              <img src="/images/hero_gym.jpg" alt="Main barbell and squat rack zone" loading="lazy" />
            </div>
            <div className="gallery-item">
              <img src="/images/program_yoga.jpg" alt="Yoga and mobility studio" loading="lazy" />
            </div>
            <div className="gallery-item">
              <img src="/images/program_crossfit.jpg" alt="CrossFit functional bay" loading="lazy" />
            </div>
            <div className="gallery-item wide">
              <img src="/images/about_gym_floor.jpg" alt="Dumbbell gallery and sled turf lane" loading="lazy" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
