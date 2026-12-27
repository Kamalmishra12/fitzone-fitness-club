import { useState } from 'react';
import { X, AlertCircle, Send } from 'lucide-react';
import { fitzoneApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function TrainerBookingModal({ trainer, onClose }) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    message: `Hi ${trainer?.name?.split(' ')[0] || 'Coach'}, I would like to book a consultation / personal training session with you.`,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!trainer) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await fitzoneApi.submitEnquiry({
        ...form,
        subject: `Trainer Booking Request: ${trainer.name}`,
        enquiryType: 'TRAINER_BOOKING',
        trainerId: trainer.id,
      });
      showToast(`Your booking request for ${trainer.name} has been sent!`, 'success');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="book-trainer-title">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow" style={{ marginBottom: 4 }}>{trainer.specialization}</span>
            <h3 id="book-trainer-title">Book {trainer.name}</h3>
          </div>
          <button className="icon-close" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 18 }}>
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field full">
            <label htmlFor="tb-name">Full Name</label>
            <input
              id="tb-name"
              className="input"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
            />
          </div>
          <div className="form-field">
            <label htmlFor="tb-email">Email</label>
            <input
              id="tb-email"
              type="email"
              className="input"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </div>
          <div className="form-field">
            <label htmlFor="tb-phone">Phone Number</label>
            <input
              id="tb-phone"
              className="input"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
            />
          </div>
          <div className="form-field full">
            <label htmlFor="tb-msg">Preferred Time & Goals</label>
            <textarea
              id="tb-msg"
              className="textarea"
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </div>
          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <span className="spinner spinner-sm" /> : <Send size={15} />}
              Send Booking Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
