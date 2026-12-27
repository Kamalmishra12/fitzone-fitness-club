import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  User,
  CreditCard,
  History,
  PlusCircle,
  Dumbbell,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  Save,
  XCircle,
} from 'lucide-react';
import { fitzoneApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatINR, humanizeLabel, statusBadgeClass } from '../utils/format';
import LoadingState from '../components/LoadingState';

export default function MemberDashboardPage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') || 'overview';
  const [tab, setTab] = useState(initialTab);
  const [loading, setLoading] = useState(true);
  const [memberships, setMemberships] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [razorpayInfo, setRazorpayInfo] = useState({ configured: false, message: '' });
  const [paymentNotice, setPaymentNotice] = useState('');
  const [error, setError] = useState('');

  const [bookingForm, setBookingForm] = useState({
    planId: searchParams.get('planId') || '',
    durationType: searchParams.get('duration') || 'MONTHLY',
    trainerId: '',
    preferredStartDate: new Date().toISOString().split('T')[0],
    notes: '',
  });
  const [bookingBusy, setBookingBusy] = useState(false);

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    gender: '',
    age: '',
    heightCm: '',
    weightKg: '',
    fitnessGoal: '',
  });
  const [profileBusy, setProfileBusy] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [profile, ms, bks, pls, trs, rzp] = await Promise.all([
        fitzoneApi.getProfile(),
        fitzoneApi.getMyMemberships(),
        fitzoneApi.getMyBookings(),
        fitzoneApi.plans(),
        fitzoneApi.trainers(false),
        fitzoneApi.razorpayStatus().catch(() => ({ configured: false, message: '' })),
      ]);
      setUser(profile);
      setProfileForm({
        fullName: profile.fullName || '',
        phone: profile.phone || '',
        gender: profile.gender || '',
        age: profile.age ?? '',
        heightCm: profile.heightCm ?? '',
        weightKg: profile.weightKg ?? '',
        fitnessGoal: profile.fitnessGoal || '',
      });
      setMemberships(ms);
      setBookings(bks);
      setPlans(pls);
      setTrainers(trs);
      setRazorpayInfo(rzp);
      setBookingForm((prev) => ({
        ...prev,
        planId: prev.planId || (pls[1]?.id || pls[0]?.id || ''),
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const changeTab = (next) => {
    setTab(next);
    setSearchParams({ tab: next });
  };

  const activeMembership = memberships.find((m) => m.status === 'ACTIVE');

  const selectedPlanObj = plans.find((p) => String(p.id) === String(bookingForm.planId));
  const computedAmount = selectedPlanObj
    ? bookingForm.durationType === 'YEARLY'
      ? selectedPlanObj.yearlyPrice
      : bookingForm.durationType === 'QUARTERLY'
      ? selectedPlanObj.quarterlyPrice
      : selectedPlanObj.monthlyPrice
    : 0;

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setBookingBusy(true);
    setError('');
    setPaymentNotice('');
    try {
      const created = await fitzoneApi.createBooking({
        planId: Number(bookingForm.planId),
        durationType: bookingForm.durationType,
        trainerId: bookingForm.trainerId ? Number(bookingForm.trainerId) : null,
        preferredStartDate: bookingForm.preferredStartDate,
        notes: bookingForm.notes,
      });
      showToast(`Application ${created.bookingCode} submitted! Payment is awaiting confirmation.`, 'success');
      setPaymentNotice(
        `Application ${created.bookingCode} created for ${created.planName} (${formatINR(created.amount)}). Status is PENDING / AWAITING_PROVIDER_CONFIRMATION until confirmed by Razorpay or FITZONE reception.`
      );
      await loadAll();
      changeTab('bookings');
    } catch (err) {
      setError(err.message);
    } finally {
      setBookingBusy(false);
    }
  };

  const handleInitiatePayment = async (bookingId) => {
    setPaymentNotice('');
    setError('');
    try {
      const res = await fitzoneApi.createRazorpayOrder(bookingId);
      setPaymentNotice(res.message);
      if (res.gatewayConfigured) {
        showToast('Razorpay order created. Ready for checkout verification.', 'info');
      } else {
        showToast('Payment gateway not configured yet — payment remains unconfirmed.', 'info');
      }
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Cancel this pending membership application?')) return;
    try {
      await fitzoneApi.cancelBooking(bookingId);
      showToast('Pending booking cancelled.', 'info');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileBusy(true);
    setError('');
    try {
      const updated = await fitzoneApi.updateProfile({
        fullName: profileForm.fullName,
        phone: profileForm.phone,
        gender: profileForm.gender || null,
        age: profileForm.age ? Number(profileForm.age) : null,
        heightCm: profileForm.heightCm ? Number(profileForm.heightCm) : null,
        weightKg: profileForm.weightKg ? Number(profileForm.weightKg) : null,
        fitnessGoal: profileForm.fitnessGoal || null,
      });
      setUser(updated);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setProfileBusy(false);
    }
  };

  const memberBmi =
    profileForm.heightCm && profileForm.weightKg
      ? (Number(profileForm.weightKg) / Math.pow(Number(profileForm.heightCm) / 100, 2)).toFixed(1)
      : null;

  return (
    <main className="dashboard-shell">
      <div className="container">
        <div className="dashboard-top">
          <div>
            <span className="eyebrow">Member Portal</span>
            <h1>Welcome, {user?.fullName || 'Athlete'}</h1>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => changeTab('book')}>
            <PlusCircle size={17} /> Apply for Membership
          </button>
        </div>

        <div className="tab-bar" role="tablist">
          <button className={`tab-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => changeTab('overview')}>
            <Dumbbell size={16} /> Overview & Workout Plan
          </button>
          <button className={`tab-btn ${tab === 'book' ? 'active' : ''}`} onClick={() => changeTab('book')}>
            <PlusCircle size={16} /> Book Membership
          </button>
          <button className={`tab-btn ${tab === 'bookings' ? 'active' : ''}`} onClick={() => changeTab('bookings')}>
            <CreditCard size={16} /> Bookings & Payments ({bookings.length})
          </button>
          <button className={`tab-btn ${tab === 'history' ? 'active' : ''}`} onClick={() => changeTab('history')}>
            <History size={16} /> Membership History
          </button>
          <button className={`tab-btn ${tab === 'profile' ? 'active' : ''}`} onClick={() => changeTab('profile')}>
            <User size={16} /> My Profile
          </button>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 20 }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        {paymentNotice && (
          <div className="alert alert-warn" style={{ marginBottom: 20 }}>
            <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{paymentNotice}</span>
          </div>
        )}

        {loading ? (
          <LoadingState label="Loading your member portal..." />
        ) : (
          <>
            {tab === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div className="kpi-grid">
                  <div className="kpi-card">
                    <div className="kpi-label">Membership Status</div>
                    <div style={{ marginTop: 6 }}>
                      <span className={`badge ${statusBadgeClass(activeMembership?.status || 'NONE')}`}>
                        {activeMembership ? activeMembership.status : 'No Active Plan'}
                      </span>
                    </div>
                    <div className="kpi-sub">
                      {activeMembership ? activeMembership.planName : 'Apply to start training'}
                    </div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Valid Until</div>
                    <div className="kpi-value tabular" style={{ fontSize: '1.65rem' }}>
                      {activeMembership ? formatDate(activeMembership.endDate) : '—'}
                    </div>
                    <div className="kpi-sub">
                      {activeMembership ? humanizeLabel(activeMembership.durationType) : 'No expiry date'}
                    </div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Assigned Coach</div>
                    <div className="kpi-value" style={{ fontSize: '1.65rem' }}>
                      {activeMembership?.trainerName || 'Unassigned'}
                    </div>
                    <div className="kpi-sub">Book a coach anytime</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Current BMI</div>
                    <div className="kpi-value tabular">{memberBmi || '—'}</div>
                    <div className="kpi-sub">Update metrics in Profile</div>
                  </div>
                </div>

                {activeMembership ? (
                  <div className="grid-2">
                    <div className="surface-card">
                      <span className="eyebrow">Active Workout Plan</span>
                      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', textTransform: 'uppercase', marginBottom: 10 }}>
                        {activeMembership.planName} Split
                      </h2>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', whiteSpace: 'pre-line' }}>
                        {activeMembership.workoutPlanDetails || 'Your coach is finalizing your tailored workout split.'}
                      </p>
                    </div>
                    <div className="surface-card">
                      <span className="eyebrow">Nutrition & Diet Guidance</span>
                      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', textTransform: 'uppercase', marginBottom: 10 }}>
                        Daily Fuel Target
                      </h2>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', whiteSpace: 'pre-line' }}>
                        {activeMembership.dietPlanDetails || 'Nutrition recommendations will appear here once assigned.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="surface-card" style={{ textAlign: 'center', padding: '44px 28px' }}>
                    <CheckCircle2 size={32} color="#a3ff12" style={{ margin: '0 auto 12px' }} />
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', textTransform: 'uppercase', marginBottom: 8 }}>
                      No Active Membership Yet
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: 460, margin: '0 auto 22px' }}>
                      Pick a Basic, Premium, or Elite plan and submit your application to unlock structured training and diet plans.
                    </p>
                    <button type="button" className="btn btn-primary" onClick={() => changeTab('book')}>
                      Choose a Membership Plan
                    </button>
                  </div>
                )}
              </div>
            )}

            {tab === 'book' && (
              <div className="grid-2" style={{ alignItems: 'start' }}>
                <form onSubmit={handleBookSubmit} className="surface-card form-grid">
                  <div className="form-field full">
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', textTransform: 'uppercase' }}>
                      Membership Application
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      Select your plan and billing cycle. Payment stays unconfirmed until verified by Razorpay or our reception desk.
                    </p>
                  </div>
                  <div className="form-field full">
                    <label htmlFor="bk-plan">Membership Plan</label>
                    <select
                      id="bk-plan"
                      className="select"
                      required
                      value={bookingForm.planId}
                      onChange={(e) => setBookingForm({ ...bookingForm, planId: e.target.value })}
                    >
                      <option value="">Select a plan</option>
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {formatINR(p.monthlyPrice)}/mo
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="bk-dur">Duration</label>
                    <select
                      id="bk-dur"
                      className="select"
                      value={bookingForm.durationType}
                      onChange={(e) => setBookingForm({ ...bookingForm, durationType: e.target.value })}
                    >
                      <option value="MONTHLY">Monthly (1 Month)</option>
                      <option value="QUARTERLY">Quarterly (3 Months)</option>
                      <option value="YEARLY">Yearly (12 Months)</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="bk-date">Preferred Start Date</label>
                    <input
                      id="bk-date"
                      type="date"
                      className="input"
                      min={new Date().toISOString().split('T')[0]}
                      value={bookingForm.preferredStartDate}
                      onChange={(e) => setBookingForm({ ...bookingForm, preferredStartDate: e.target.value })}
                    />
                  </div>
                  <div className="form-field full">
                    <label htmlFor="bk-trainer">Preferred Trainer (Optional)</label>
                    <select
                      id="bk-trainer"
                      className="select"
                      value={bookingForm.trainerId}
                      onChange={(e) => setBookingForm({ ...bookingForm, trainerId: e.target.value })}
                    >
                      <option value="">Assign best available coach</option>
                      {trainers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} — {t.specialization}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field full">
                    <label htmlFor="bk-notes">Goals / Preferred Slot Notes</label>
                    <textarea
                      id="bk-notes"
                      className="textarea"
                      value={bookingForm.notes}
                      onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                      placeholder="e.g., Morning 6:30 AM slot, targeting fat loss and core strength"
                    />
                  </div>
                  <div className="form-field full">
                    <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={bookingBusy || !bookingForm.planId}>
                      {bookingBusy ? <span className="spinner spinner-sm" /> : <PlusCircle size={17} />}
                      Submit Membership Application
                    </button>
                  </div>
                </form>

                <div className="surface-card">
                  <span className="eyebrow">Application Summary</span>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', textTransform: 'uppercase', marginBottom: 16 }}>
                    {selectedPlanObj?.name || 'Select a Plan'}
                  </h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Billing Duration</span>
                    <strong>{humanizeLabel(bookingForm.durationType)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Total Payable</span>
                    <strong className="tabular" style={{ color: 'var(--accent)', fontSize: '1.3rem' }}>
                      {formatINR(computedAmount)}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', marginBottom: 18 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Payment Gateway</span>
                    <span className={`badge ${razorpayInfo.configured ? 'badge-success' : 'badge-warn'}`}>
                      {razorpayInfo.configured ? 'Razorpay Ready' : 'Awaiting Key Setup'}
                    </span>
                  </div>
                  <div className="alert alert-info">
                    <ShieldAlert size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>
                      {razorpayInfo.configured
                        ? 'After submitting, click Initiate Razorpay Payment inside Bookings & Payments to verify and activate immediately.'
                        : 'Your application will be saved as PENDING with payment status AWAITING_PROVIDER_CONFIRMATION. Never marked paid without provider or admin confirmation.'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {tab === 'bookings' && (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Booking Code</th>
                      <th>Plan / Duration</th>
                      <th>Amount</th>
                      <th>Booking Status</th>
                      <th>Payment Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 36 }}>
                          No bookings yet. Apply for a membership plan to get started.
                        </td>
                      </tr>
                    ) : (
                      bookings.map((b) => (
                        <tr key={b.id}>
                          <td className="tabular"><strong>{b.bookingCode}</strong><br /><span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{formatDate(b.createdAt)}</span></td>
                          <td>{b.planName}<br /><span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{humanizeLabel(b.durationType)}</span></td>
                          <td className="tabular">{formatINR(b.amount)}</td>
                          <td><span className={`badge ${statusBadgeClass(b.status)}`}>{humanizeLabel(b.status)}</span></td>
                          <td>
                            <span className={`badge ${statusBadgeClass(b.payment?.status)}`}>
                              {humanizeLabel(b.payment?.status)}
                            </span>
                            {b.payment?.providerPaymentId && (
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
                                Ref: {b.payment.providerPaymentId}
                              </div>
                            )}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              {b.status === 'PENDING' && b.payment?.status !== 'PAID' && (
                                <>
                                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handleInitiatePayment(b.id)}>
                                    Pay via Razorpay
                                  </button>
                                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleCancelBooking(b.id)}>
                                    <XCircle size={14} /> Cancel
                                  </button>
                                </>
                              )}
                              {b.status !== 'PENDING' && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>—</span>}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'history' && (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Plan</th>
                      <th>Duration</th>
                      <th>Coach</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberships.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 36 }}>
                          No membership history yet.
                        </td>
                      </tr>
                    ) : (
                      memberships.map((m) => (
                        <tr key={m.id}>
                          <td><strong>{m.planName}</strong></td>
                          <td>{humanizeLabel(m.durationType)}</td>
                          <td>{m.trainerName || 'Club Floor Coach'}</td>
                          <td className="tabular">{formatDate(m.startDate)}</td>
                          <td className="tabular">{formatDate(m.endDate)}</td>
                          <td><span className={`badge ${statusBadgeClass(m.status)}`}>{m.status}</span></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'profile' && (
              <form onSubmit={handleProfileSave} className="surface-card form-grid" style={{ maxWidth: 760 }}>
                <div className="form-field full">
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', textTransform: 'uppercase' }}>
                    Profile & Body Metrics
                  </h2>
                </div>
                <div className="form-field">
                  <label htmlFor="pr-name">Full Name</label>
                  <input id="pr-name" className="input" required value={profileForm.fullName} onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })} />
                </div>
                <div className="form-field">
                  <label htmlFor="pr-phone">Phone Number</label>
                  <input id="pr-phone" className="input" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
                </div>
                <div className="form-field">
                  <label htmlFor="pr-gender">Gender</label>
                  <select id="pr-gender" className="select" value={profileForm.gender} onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}>
                    <option value="">Prefer not to say</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="pr-age">Age</label>
                  <input id="pr-age" type="number" min="12" max="100" className="input tabular" value={profileForm.age} onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })} />
                </div>
                <div className="form-field">
                  <label htmlFor="pr-height">Height (cm)</label>
                  <input id="pr-height" type="number" step="0.1" min="80" max="260" className="input tabular" value={profileForm.heightCm} onChange={(e) => setProfileForm({ ...profileForm, heightCm: e.target.value })} />
                </div>
                <div className="form-field">
                  <label htmlFor="pr-weight">Weight (kg)</label>
                  <input id="pr-weight" type="number" step="0.1" min="25" max="350" className="input tabular" value={profileForm.weightKg} onChange={(e) => setProfileForm({ ...profileForm, weightKg: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label htmlFor="pr-goal">Primary Fitness Goal</label>
                  <input id="pr-goal" className="input" value={profileForm.fitnessGoal} onChange={(e) => setProfileForm({ ...profileForm, fitnessGoal: e.target.value })} placeholder="e.g., Lose 8 kg, build lean strength, run 10K" />
                </div>
                <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                    Calculated BMI: <strong className="tabular" style={{ color: 'var(--accent)' }}>{memberBmi || 'Enter height & weight'}</strong>
                  </span>
                  <button type="submit" className="btn btn-primary" disabled={profileBusy}>
                    {profileBusy ? <span className="spinner spinner-sm" /> : <Save size={16} />}
                    Save Profile
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </main>
  );
}
