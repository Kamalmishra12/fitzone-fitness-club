import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, AlertCircle, CheckCircle2, Instagram, Youtube, Facebook } from 'lucide-react';
import { fitzoneApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ContactPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSent(false);
    setSubmitting(true);
    try {
      await fitzoneApi.submitEnquiry({ ...form, enquiryType: 'GENERAL' });
      setSent(true);
      setForm({ name: user?.fullName || '', email: user?.email || '', phone: user?.phone || '', subject: '', message: '' });
      showToast('Enquiry received! Our team will contact you shortly.', 'success');
    } catch (err) {
      setError(err.message);
      if (err.fieldErrors) setFieldErrors(err.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Contact Us</span>
          <h1>Let’s Start Your Journey</h1>
          <p>
            Have questions about memberships, personal coaching, corporate packages, or scheduling a
            tour? Reach out and our concierge will respond promptly.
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
                  fontSize: '1.9rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                Send A Message
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 24 }}>
                All enquiries go directly to our club management dashboard for rapid follow-up.
              </p>

              {sent && (
                <div className="alert alert-success" style={{ marginBottom: 18 }}>
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>Thank you! Your message has been submitted successfully.</span>
                </div>
              )}

              {error && (
                <div className="alert alert-error" style={{ marginBottom: 18 }}>
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="form-grid">
                <div className="form-field full">
                  <label htmlFor="c-name">Full Name</label>
                  <input
                    id="c-name"
                    className="input"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter your name"
                  />
                  {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
                </div>
                <div className="form-field">
                  <label htmlFor="c-email">Email</label>
                  <input
                    id="c-email"
                    type="email"
                    className="input"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                  {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
                </div>
                <div className="form-field">
                  <label htmlFor="c-phone">Phone Number</label>
                  <input
                    id="c-phone"
                    className="input"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                  />
                  {fieldErrors.phone && <span className="field-error">{fieldErrors.phone}</span>}
                </div>
                <div className="form-field full">
                  <label htmlFor="c-subject">Subject (Optional)</label>
                  <input
                    id="c-subject"
                    className="input"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Membership tour, personal training, corporate plan..."
                  />
                </div>
                <div className="form-field full">
                  <label htmlFor="c-msg">Message</label>
                  <textarea
                    id="c-msg"
                    className="textarea"
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your goals or question..."
                  />
                  {fieldErrors.message && <span className="field-error">{fieldErrors.message}</span>}
                </div>
                <div className="form-field full">
                  <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
                    {submitting ? <span className="spinner spinner-sm" /> : <Send size={17} />}
                    Send Enquiry
                  </button>
                </div>
              </form>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div className="surface-card">
                <span className="eyebrow">Club Details</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 8 }}>
                  <div style={{ display: 'flex', gap: 14 }}>
                    <MapPin size={20} color="#a3ff12" style={{ flexShrink: 0, marginTop: 3 }} />
                    <div>
                      <strong style={{ display: 'block', marginBottom: 2 }}>Address</strong>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                        42, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 14 }}>
                    <Phone size={20} color="#a3ff12" style={{ flexShrink: 0, marginTop: 3 }} />
                    <div>
                      <strong style={{ display: 'block', marginBottom: 2 }}>Phone</strong>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>+91 80 4567 8900</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 14 }}>
                    <Mail size={20} color="#a3ff12" style={{ flexShrink: 0, marginTop: 3 }} />
                    <div>
                      <strong style={{ display: 'block', marginBottom: 2 }}>Email</strong>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>hello@fitzoneclub.in</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 14 }}>
                    <Clock size={20} color="#a3ff12" style={{ flexShrink: 0, marginTop: 3 }} />
                    <div>
                      <strong style={{ display: 'block', marginBottom: 2 }}>Opening Hours</strong>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                        Mon–Fri: 5:30 AM – 10:30 PM · Sat: 6 AM – 9:30 PM · Sun: 7 AM – 7 PM
                      </span>
                    </div>
                  </div>
                </div>

                <div className="social-row">
                  <a href="https://instagram.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="Instagram">
                    <Instagram size={17} />
                  </a>
                  <a href="https://youtube.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="YouTube">
                    <Youtube size={17} />
                  </a>
                  <a href="https://facebook.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="Facebook">
                    <Facebook size={17} />
                  </a>
                </div>
              </div>

              {/* Google Maps integration placeholder */}
              <div
                className="surface-card"
                style={{
                  minHeight: 240,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  textAlign: 'center',
                  background:
                    'radial-gradient(circle at center, rgba(163,255,18,0.09), transparent 65%), var(--bg-elevated)',
                }}
              >
                <MapPin size={30} color="#a3ff12" style={{ marginBottom: 12 }} />
                <strong style={{ fontSize: '1.05rem', marginBottom: 6 }}>Google Maps Embed Placeholder</strong>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', maxWidth: 340, marginBottom: 16 }}>
                  Connect your Google Maps Embed API key to display the live interactive map for Indiranagar, Bengaluru.
                </p>
                <a
                  href="https://maps.google.com/?q=100+Feet+Road+Indiranagar+Bengaluru"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
