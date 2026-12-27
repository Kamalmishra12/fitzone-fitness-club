import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, Mail, Star, Calculator } from 'lucide-react';
import { fitzoneApi } from '../api/client';
import ScrollReveal from '../components/ScrollReveal';
import ProgramCard from '../components/ProgramCard';
import TrainerCard from '../components/TrainerCard';
import TrainerBookingModal from '../components/TrainerBookingModal';
import PricingSection from '../components/PricingSection';
import LoadingState from '../components/LoadingState';

const TESTIMONIALS = [
  {
    name: 'Karthik Reddy',
    role: 'Member · 14 months',
    quote:
      'Dropped 11 kg in five months while adding 40 kg to my deadlift. The programming clarity and coaching on the floor are unlike any commercial gym in Bengaluru.',
  },
  {
    name: 'Neha Kapoor',
    role: 'Premium Member · 10 months',
    quote:
      'The equipment is spotless, the lighting keeps me locked in at 6 AM, and Priya’s metabolic sessions completely rebuilt my stamina and confidence.',
  },
  {
    name: 'Aditya Joshi',
    role: 'Elite Member · 18 months',
    quote:
      'Having a structured workout split and customized Indian nutrition plan in one place removed all guesswork. Best investment I have made in my health.',
  },
];

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTrainer, setSelectedTrainer] = useState(null);

  useEffect(() => {
    fitzoneApi
      .home()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {
    happyMembers: '1000+',
    expertTrainers: '15+',
    fitnessPrograms: '20+',
    yearsExperience: '5+',
  };

  return (
    <main>
      {/* Hero */}
      <section className="hero">
        <img
          src="/images/hero_gym.jpg"
          alt="FITZONE FITNESS CLUB dark luxury strength floor"
          className="hero-bg"
        />
        <div className="hero-scrim" />
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              <span>BUILD YOUR BODY.</span>
              <span className="accent-word">TRANSFORM YOUR LIFE.</span>
            </h1>
            <p className="hero-subtitle">
              Train inside a precision-built performance club with calibrated strength equipment,
              certified coaches, science-backed nutrition, and a community obsessed with measurable progress.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-primary btn-lg">
                Join Now <ArrowRight size={18} />
              </Link>
              <Link to="/programs" className="btn btn-secondary btn-lg">
                Explore Programs
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="stats-strip" aria-label="Club statistics">
        <div className="container">
          <div className="stats-grid tabular">
            <div className="stat-item">
              <div className="stat-value">{stats.happyMembers}</div>
              <div className="stat-label">Happy Members</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.expertTrainers}</div>
              <div className="stat-label">Expert Trainers</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.fitnessPrograms}</div>
              <div className="stat-label">Fitness Programs</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.yearsExperience}</div>
              <div className="stat-label">Years Experience</div>
            </div>
          </div>
        </div>
      </section>

      {loading && <LoadingState label="Loading FITZONE experience..." />}
      {error && (
        <div className="container" style={{ padding: '32px 24px' }}>
          <div className="alert alert-error">{error}</div>
        </div>
      )}

      {!loading && data && (
        <>
          {/* Popular Workout Programs */}
          <section className="section">
            <div className="container">
              <ScrollReveal>
                <div className="section-head">
                  <div>
                    <span className="eyebrow">Signature Training</span>
                    <h2>Popular Workout Programs</h2>
                    <p>Purpose-built tracks for fat loss, hypertrophy, strength, endurance, and recovery.</p>
                  </div>
                  <Link to="/programs" className="btn btn-secondary">
                    All Programs <ArrowRight size={16} />
                  </Link>
                </div>
              </ScrollReveal>
              <div className="grid-4">
                {data.featuredPrograms.slice(0, 4).map((prog, idx) => (
                  <ScrollReveal key={prog.id} delay={idx * 60}>
                    <ProgramCard program={prog} />
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* Featured Trainers */}
          <section className="section section-surface">
            <div className="container">
              <ScrollReveal>
                <div className="section-head">
                  <div>
                    <span className="eyebrow">Coaching Team</span>
                    <h2>Featured Trainers</h2>
                    <p>Internationally certified specialists dedicated to form mastery and sustainable results.</p>
                  </div>
                  <Link to="/trainers" className="btn btn-secondary">
                    Meet All Coaches <ArrowRight size={16} />
                  </Link>
                </div>
              </ScrollReveal>
              <div className="grid-4">
                {data.featuredTrainers.slice(0, 4).map((trainer, idx) => (
                  <ScrollReveal key={trainer.id} delay={idx * 60}>
                    <TrainerCard trainer={trainer} onBook={setSelectedTrainer} />
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* Membership Plans */}
          <section className="section">
            <div className="container">
              <ScrollReveal>
                <div className="section-head-center">
                  <span className="eyebrow">Memberships</span>
                  <h2>Flexible Pricing Plans</h2>
                  <p>Transparent monthly, quarterly, and yearly options with zero hidden initiation fees.</p>
                </div>
              </ScrollReveal>
              <ScrollReveal delay={80}>
                <PricingSection plans={data.plans} />
              </ScrollReveal>
            </div>
          </section>

          {/* BMI Banner */}
          <section className="section section-surface" style={{ padding: '72px 0' }}>
            <div className="container">
              <ScrollReveal>
                <div
                  className="surface-card"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 24,
                    background:
                      'linear-gradient(120deg, rgba(163,255,18,0.08) 0%, var(--bg-elevated) 55%)',
                    borderColor: 'rgba(163,255,18,0.22)',
                  }}
                >
                  <div style={{ maxWidth: 580 }}>
                    <span className="eyebrow">Free Assessment Tool</span>
                    <h2
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 'clamp(1.9rem, 3.2vw, 2.7rem)',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        lineHeight: 1.05,
                        marginBottom: 10,
                      }}
                    >
                      Know Your Baseline With Our BMI Calculator
                    </h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                      Get an instant Body Mass Index score, classification, and tailored FITZONE program recommendation.
                    </p>
                  </div>
                  <Link to="/bmi" className="btn btn-primary btn-lg">
                    <Calculator size={18} /> Launch BMI Calculator
                  </Link>
                </div>
              </ScrollReveal>
            </div>
          </section>

          {/* Testimonials */}
          <section className="section">
            <div className="container">
              <ScrollReveal>
                <div className="section-head-center">
                  <span className="eyebrow">Member Stories</span>
                  <h2>Real Transformations</h2>
                  <p>Verified results from athletes and everyday professionals training at FITZONE.</p>
                </div>
              </ScrollReveal>
              <div className="grid-3">
                {TESTIMONIALS.map((item, idx) => (
                  <ScrollReveal key={item.name} delay={idx * 70}>
                    <div className="testimonial-card" style={{ height: '100%' }}>
                      <div className="stars" aria-label="5 out of 5 stars">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={15} fill="#a3ff12" strokeWidth={1.5} />
                        ))}
                      </div>
                      <p className="testimonial-quote">"{item.quote}"</p>
                      <div className="testimonial-author">
                        <strong>{item.name}</strong>
                        <span>{item.role}</span>
                      </div>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* Contact & Location Strip */}
          <section className="section section-surface">
            <div className="container">
              <div className="grid-2" style={{ alignItems: 'center' }}>
                <ScrollReveal>
                  <span className="eyebrow">Contact & Location</span>
                  <h2
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'clamp(2rem, 3.8vw, 3rem)',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      lineHeight: 1.03,
                      marginBottom: 14,
                    }}
                  >
                    Step Onto The Floor Today
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: 26 }}>
                    Book a complimentary walkthrough, meet a coach, or ask about corporate and family memberships.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 28 }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <MapPin size={18} color="#a3ff12" />
                      <span>42, 100 Feet Road, Indiranagar, Bengaluru 560038</span>
                    </div>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <Phone size={18} color="#a3ff12" />
                      <span>+91 80 4567 8900</span>
                    </div>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <Mail size={18} color="#a3ff12" />
                      <span>hello@fitzoneclub.in</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <Link to="/contact" className="btn btn-primary">
                      Send an Enquiry <ArrowRight size={16} />
                    </Link>
                    <Link to="/about" className="btn btn-secondary">
                      Tour Our Facility
                    </Link>
                  </div>
                </ScrollReveal>

                <ScrollReveal delay={80}>
                  <div
                    style={{
                      borderRadius: 'var(--radius-xl)',
                      overflow: 'hidden',
                      border: '1px solid var(--border-subtle)',
                      aspectRatio: '16 / 10',
                    }}
                  >
                    <img
                      src="/images/about_gym_floor.jpg"
                      alt="FITZONE FITNESS CLUB main training floor"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                </ScrollReveal>
              </div>
            </div>
          </section>
        </>
      )}

      <TrainerBookingModal trainer={selectedTrainer} onClose={() => setSelectedTrainer(null)} />
    </main>
  );
}
