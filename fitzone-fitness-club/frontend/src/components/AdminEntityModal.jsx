import { useState, useEffect } from 'react';
import { X, AlertCircle, Save } from 'lucide-react';

export default function AdminEntityModal({ mode, entityType, initialData, trainers = [], onClose, onSave }) {
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (entityType === 'trainer') {
      setForm({
        name: initialData?.name || '',
        specialization: initialData?.specialization || '',
        experienceYears: initialData?.experienceYears ?? 5,
        certifications: initialData?.certifications || '',
        bio: initialData?.bio || '',
        email: initialData?.email || '',
        phone: initialData?.phone || '',
        imageUrl: initialData?.imageUrl || '/images/trainer_arjun.jpg',
        available: initialData?.available ?? true,
        featured: initialData?.featured ?? false,
      });
    } else if (entityType === 'program') {
      setForm({
        title: initialData?.title || '',
        slug: initialData?.slug || '',
        category: initialData?.category || '',
        description: initialData?.description || '',
        duration: initialData?.duration || '60 mins / session',
        difficultyLevel: initialData?.difficultyLevel || 'INTERMEDIATE',
        scheduleSummary: initialData?.scheduleSummary || '',
        caloriesBurn: initialData?.caloriesBurn || '',
        imageUrl: initialData?.imageUrl || '/images/program_strength.jpg',
        featured: initialData?.featured ?? false,
        active: initialData?.active ?? true,
      });
    } else if (entityType === 'plan') {
      setForm({
        name: initialData?.name || '',
        tierCode: initialData?.tierCode || '',
        tagline: initialData?.tagline || '',
        monthlyPrice: initialData?.monthlyPrice ?? '',
        quarterlyPrice: initialData?.quarterlyPrice ?? '',
        yearlyPrice: initialData?.yearlyPrice ?? '',
        featuresText: (initialData?.features || []).join('\n'),
        highlighted: initialData?.highlighted ?? false,
        active: initialData?.active ?? true,
        displayOrder: initialData?.displayOrder ?? 1,
      });
    } else if (entityType === 'booking') {
      setForm({
        bookingStatus: initialData?.status || 'PENDING',
        paymentStatus: initialData?.payment?.status || 'AWAITING_PROVIDER_CONFIRMATION',
        paymentProvider: initialData?.payment?.provider || 'OFFLINE',
        referenceNote: initialData?.payment?.providerPaymentId || '',
        trainerId: initialData?.trainerId || '',
        workoutPlanDetails: '',
        dietPlanDetails: '',
      });
    } else if (entityType === 'enquiry') {
      setForm({
        status: initialData?.status || 'NEW',
        adminNotes: initialData?.adminNotes || '',
      });
    }
  }, [entityType, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      let payload = { ...form };
      if (entityType === 'trainer') {
        payload.experienceYears = Number(form.experienceYears);
      } else if (entityType === 'plan') {
        payload = {
          name: form.name,
          tierCode: form.tierCode,
          tagline: form.tagline,
          monthlyPrice: Number(form.monthlyPrice),
          quarterlyPrice: Number(form.quarterlyPrice),
          yearlyPrice: Number(form.yearlyPrice),
          features: form.featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
          highlighted: Boolean(form.highlighted),
          active: Boolean(form.active),
          displayOrder: Number(form.displayOrder || 1),
        };
      } else if (entityType === 'booking') {
        payload.trainerId = form.trainerId ? Number(form.trainerId) : null;
      }
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const titleMap = {
    trainer: mode === 'create' ? 'Add Trainer' : 'Edit Trainer',
    program: mode === 'create' ? 'Add Workout Program' : 'Edit Workout Program',
    plan: mode === 'create' ? 'Add Membership Plan' : 'Edit Membership Plan',
    booking: `Manage Booking ${initialData?.bookingCode || ''}`,
    enquiry: `Update Enquiry #${initialData?.id || ''}`,
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 620 }}>
        <div className="modal-header">
          <div>
            <span className="eyebrow" style={{ marginBottom: 4 }}>Admin Editor</span>
            <h3>{titleMap[entityType]}</h3>
          </div>
          <button className="icon-close" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 16 }}>
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          {entityType === 'trainer' && (
            <>
              <div className="form-field">
                <label>Name</label>
                <input className="input" required value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Specialization</label>
                <input className="input" required value={form.specialization || ''} onChange={(e) => setForm({ ...form, specialization: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Experience (Years)</label>
                <input type="number" min="0" max="60" className="input tabular" required value={form.experienceYears ?? 0} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Image Path</label>
                <input className="input" value={form.imageUrl || ''} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
              </div>
              <div className="form-field full">
                <label>Certifications</label>
                <input className="input" required value={form.certifications || ''} onChange={(e) => setForm({ ...form, certifications: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Email</label>
                <input type="email" className="input" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Phone</label>
                <input className="input" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="form-field full">
                <label>Biography</label>
                <textarea className="textarea" required value={form.bio || ''} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              </div>
              <div className="form-field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <input type="checkbox" id="t-avail" checked={Boolean(form.available)} onChange={(e) => setForm({ ...form, available: e.target.checked })} />
                <label htmlFor="t-avail">Available for booking</label>
              </div>
              <div className="form-field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <input type="checkbox" id="t-feat" checked={Boolean(form.featured)} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
                <label htmlFor="t-feat">Featured on home page</label>
              </div>
            </>
          )}

          {entityType === 'program' && (
            <>
              <div className="form-field">
                <label>Program Title</label>
                <input className="input" required value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Category</label>
                <input className="input" required value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Duration</label>
                <input className="input" required value={form.duration || ''} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Difficulty</label>
                <select className="select" value={form.difficultyLevel || 'INTERMEDIATE'} onChange={(e) => setForm({ ...form, difficultyLevel: e.target.value })}>
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                  <option value="ALL_LEVELS">All Levels</option>
                </select>
              </div>
              <div className="form-field">
                <label>Calories Burn</label>
                <input className="input" value={form.caloriesBurn || ''} onChange={(e) => setForm({ ...form, caloriesBurn: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Image Path</label>
                <input className="input" value={form.imageUrl || ''} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
              </div>
              <div className="form-field full">
                <label>Schedule Summary</label>
                <input className="input" value={form.scheduleSummary || ''} onChange={(e) => setForm({ ...form, scheduleSummary: e.target.value })} />
              </div>
              <div className="form-field full">
                <label>Description</label>
                <textarea className="textarea" required value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <input type="checkbox" id="p-active" checked={Boolean(form.active)} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                <label htmlFor="p-active">Active</label>
              </div>
              <div className="form-field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <input type="checkbox" id="p-feat" checked={Boolean(form.featured)} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
                <label htmlFor="p-feat">Featured on home page</label>
              </div>
            </>
          )}

          {entityType === 'plan' && (
            <>
              <div className="form-field">
                <label>Plan Name</label>
                <input className="input" required value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Tier Code (e.g. BASIC)</label>
                <input className="input" required value={form.tierCode || ''} onChange={(e) => setForm({ ...form, tierCode: e.target.value.toUpperCase() })} />
              </div>
              <div className="form-field full">
                <label>Tagline</label>
                <input className="input" value={form.tagline || ''} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Monthly Price (INR)</label>
                <input type="number" step="0.01" min="1" className="input tabular" required value={form.monthlyPrice ?? ''} onChange={(e) => setForm({ ...form, monthlyPrice: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Quarterly Price (INR)</label>
                <input type="number" step="0.01" min="1" className="input tabular" required value={form.quarterlyPrice ?? ''} onChange={(e) => setForm({ ...form, quarterlyPrice: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Yearly Price (INR)</label>
                <input type="number" step="0.01" min="1" className="input tabular" required value={form.yearlyPrice ?? ''} onChange={(e) => setForm({ ...form, yearlyPrice: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Display Order</label>
                <input type="number" min="1" className="input tabular" value={form.displayOrder ?? 1} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} />
              </div>
              <div className="form-field full">
                <label>Features (one per line)</label>
                <textarea className="textarea" required value={form.featuresText || ''} onChange={(e) => setForm({ ...form, featuresText: e.target.value })} />
              </div>
              <div className="form-field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <input type="checkbox" id="pl-hi" checked={Boolean(form.highlighted)} onChange={(e) => setForm({ ...form, highlighted: e.target.checked })} />
                <label htmlFor="pl-hi">Highlight as Most Popular</label>
              </div>
              <div className="form-field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <input type="checkbox" id="pl-act" checked={Boolean(form.active)} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                <label htmlFor="pl-act">Active</label>
              </div>
            </>
          )}

          {entityType === 'booking' && (
            <>
              <div className="form-field full">
                <div className="alert alert-info">
                  <span>
                    Marking both <strong>Booking = CONFIRMED</strong> and <strong>Payment = PAID</strong> automatically activates the member’s plan. Only mark PAID after verifying Razorpay or front-desk receipt.
                  </span>
                </div>
              </div>
              <div className="form-field">
                <label>Booking Status</label>
                <select className="select" value={form.bookingStatus || 'PENDING'} onChange={(e) => setForm({ ...form, bookingStatus: e.target.value })}>
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <div className="form-field">
                <label>Payment Status</label>
                <select className="select" value={form.paymentStatus || 'AWAITING_PROVIDER_CONFIRMATION'} onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })}>
                  <option value="AWAITING_PROVIDER_CONFIRMATION">Awaiting Provider Confirmation</option>
                  <option value="PENDING">Pending</option>
                  <option value="PAID">Paid (Verified)</option>
                  <option value="FAILED">Failed</option>
                  <option value="REFUNDED">Refunded</option>
                </select>
              </div>
              <div className="form-field">
                <label>Payment Provider</label>
                <select className="select" value={form.paymentProvider || 'OFFLINE'} onChange={(e) => setForm({ ...form, paymentProvider: e.target.value })}>
                  <option value="OFFLINE">Offline / Reception Desk</option>
                  <option value="MANUAL">Manual Verification</option>
                  <option value="RAZORPAY">Razorpay</option>
                </select>
              </div>
              <div className="form-field">
                <label>Receipt / Provider Ref ID</label>
                <input className="input" value={form.referenceNote || ''} onChange={(e) => setForm({ ...form, referenceNote: e.target.value })} placeholder="e.g. DESK-REC-2041 or pay_..." />
              </div>
              <div className="form-field full">
                <label>Assigned Trainer</label>
                <select className="select" value={form.trainerId || ''} onChange={(e) => setForm({ ...form, trainerId: e.target.value })}>
                  <option value="">Unassigned</option>
                  {trainers.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.specialization})</option>
                  ))}
                </select>
              </div>
              <div className="form-field full">
                <label>Initial Workout Plan (optional override)</label>
                <textarea className="textarea" style={{ minHeight: 74 }} value={form.workoutPlanDetails || ''} onChange={(e) => setForm({ ...form, workoutPlanDetails: e.target.value })} placeholder="Leave blank to use default tier workout plan" />
              </div>
              <div className="form-field full">
                <label>Initial Diet Plan (optional override)</label>
                <textarea className="textarea" style={{ minHeight: 74 }} value={form.dietPlanDetails || ''} onChange={(e) => setForm({ ...form, dietPlanDetails: e.target.value })} placeholder="Leave blank to use default tier diet guidance" />
              </div>
            </>
          )}

          {entityType === 'enquiry' && (
            <>
              <div className="form-field full">
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  <strong>From:</strong> {initialData?.name} ({initialData?.email} · {initialData?.phone})<br />
                  <strong>Message:</strong> {initialData?.message}
                </p>
              </div>
              <div className="form-field full">
                <label>Status</label>
                <select className="select" value={form.status || 'NEW'} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="NEW">New</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>
              <div className="form-field full">
                <label>Admin Notes</label>
                <textarea className="textarea" value={form.adminNotes || ''} onChange={(e) => setForm({ ...form, adminNotes: e.target.value })} placeholder="Add follow-up notes..." />
              </div>
            </>
          )}

          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? <span className="spinner spinner-sm" /> : <Save size={15} />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
