import { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  Users,
  Dumbbell,
  Award,
  CreditCard,
  Layers,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import { fitzoneApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatDate, formatINR, humanizeLabel, statusBadgeClass } from '../utils/format';
import LoadingState from '../components/LoadingState';
import AdminEntityModal from '../components/AdminEntityModal';

const TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'bookings', label: 'Bookings & Payments', icon: CreditCard },
  { key: 'plans', label: 'Membership Plans', icon: Layers },
  { key: 'trainers', label: 'Trainers', icon: Award },
  { key: 'programs', label: 'Programs', icon: Dumbbell },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'enquiries', label: 'Enquiries', icon: MessageSquare },
];

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [plans, setPlans] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [enquiries, setEnquiries] = useState([]);

  const [modal, setModal] = useState(null); // { mode, entityType, data }

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [d, u, t, p, pl, bk, enq] = await Promise.all([
        fitzoneApi.adminDashboard(),
        fitzoneApi.adminUsers(),
        fitzoneApi.adminTrainers(),
        fitzoneApi.adminPrograms(),
        fitzoneApi.adminPlans(),
        fitzoneApi.adminBookings(),
        fitzoneApi.adminEnquiries(),
      ]);
      setDashboard(d);
      setUsers(u);
      setTrainers(t);
      setPrograms(p);
      setPlans(pl);
      setBookings(bk);
      setEnquiries(enq);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleModalSave = async (payload) => {
    const { entityType, mode, data } = modal;
    if (entityType === 'trainer') {
      if (mode === 'create') await fitzoneApi.adminCreateTrainer(payload);
      else await fitzoneApi.adminUpdateTrainer(data.id, payload);
      showToast(`Trainer ${mode === 'create' ? 'added' : 'updated'}.`, 'success');
    } else if (entityType === 'program') {
      if (mode === 'create') await fitzoneApi.adminCreateProgram(payload);
      else await fitzoneApi.adminUpdateProgram(data.id, payload);
      showToast(`Program ${mode === 'create' ? 'created' : 'updated'}.`, 'success');
    } else if (entityType === 'plan') {
      if (mode === 'create') await fitzoneApi.adminCreatePlan(payload);
      else await fitzoneApi.adminUpdatePlan(data.id, payload);
      showToast(`Membership plan ${mode === 'create' ? 'created' : 'updated'}.`, 'success');
    } else if (entityType === 'booking') {
      await fitzoneApi.adminUpdateBookingStatus(data.id, payload);
      showToast('Booking and payment status updated.', 'success');
    } else if (entityType === 'enquiry') {
      await fitzoneApi.adminUpdateEnquiry(data.id, payload);
      showToast('Enquiry updated.', 'success');
    }
    await loadAll();
  };

  const handleDelete = async (type, id, name) => {
    if (!window.confirm(`Delete "${name}"? This action cannot be undone.`)) return;
    try {
      if (type === 'user') await fitzoneApi.adminDeleteUser(id);
      if (type === 'trainer') await fitzoneApi.adminDeleteTrainer(id);
      if (type === 'program') await fitzoneApi.adminDeleteProgram(id);
      if (type === 'plan') await fitzoneApi.adminDeletePlan(id);
      showToast(`Deleted "${name}".`, 'info');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleUser = async (user) => {
    try {
      await fitzoneApi.adminToggleUser(user.id, !user.enabled);
      showToast(`${user.fullName} is now ${!user.enabled ? 'enabled' : 'disabled'}.`, 'success');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const maxRev = Math.max(
    1,
    ...((dashboard?.revenueOverview || []).map((pt) => Number(pt.revenue || 0)))
  );

  return (
    <main className="dashboard-shell">
      <div className="container">
        <div className="dashboard-top">
          <div>
            <span className="eyebrow">Admin Control Center</span>
            <h1>Club Management</h1>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <span className={`badge ${dashboard?.razorpayConfigured ? 'badge-success' : 'badge-warn'}`}>
              {dashboard?.razorpayConfigured ? 'Razorpay Live' : 'Razorpay Pending Config'}
            </span>
          </div>
        </div>

        <div className="tab-bar" role="tablist">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                className={`tab-btn ${tab === t.key ? 'active' : ''}`}
                onClick={() => setTab(t.key)}
              >
                <Icon size={16} />
                {t.label}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 20 }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <LoadingState label="Loading admin console..." />
        ) : (
          <>
            {tab === 'overview' && dashboard && (
              <div>
                <div className="kpi-grid">
                  <div className="kpi-card">
                    <div className="kpi-label">Registered Members <Users size={16} color="#a3ff12" /></div>
                    <div className="kpi-value tabular">{dashboard.totalMembers}</div>
                    <div className="kpi-sub">Total member & admin accounts</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Active Memberships <CreditCard size={16} color="#34d399" /></div>
                    <div className="kpi-value tabular">{dashboard.activeMemberships}</div>
                    <div className="kpi-sub">{dashboard.expiredMemberships} expired memberships</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Total Trainers <Award size={16} color="#a3ff12" /></div>
                    <div className="kpi-value tabular">{dashboard.totalTrainers}</div>
                    <div className="kpi-sub">{dashboard.totalPrograms} workout programs</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Confirmed Revenue <TrendingUp size={16} color="#34d399" /></div>
                    <div className="kpi-value tabular" style={{ color: 'var(--accent)' }}>
                      {formatINR(dashboard.confirmedRevenue)}
                    </div>
                    <div className="kpi-sub">
                      {formatINR(dashboard.pendingPaymentVolume)} awaiting confirmation
                    </div>
                  </div>
                </div>

                <div className="grid-2" style={{ alignItems: 'start' }}>
                  <div className="surface-card">
                    <span className="eyebrow">Revenue Overview</span>
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', textTransform: 'uppercase' }}>
                      Confirmed Revenue (Last 6 Months)
                    </h2>
                    <div className="bar-chart">
                      {dashboard.revenueOverview.map((pt) => {
                        const pct = Math.round((Number(pt.revenue || 0) / maxRev) * 100);
                        return (
                          <div key={pt.label} className="bar-col">
                            <span className="bar-val tabular">{formatINR(pt.revenue)}</span>
                            <div className="bar-track">
                              <div className="bar-fill" style={{ height: `${Math.max(4, pct)}%` }} />
                            </div>
                            <span className="bar-label">{pt.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="surface-card">
                    <span className="eyebrow">Action Queue</span>
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', textTransform: 'uppercase', marginBottom: 18 }}>
                      Attention Needed
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 14, borderBottom: '1px solid var(--border-subtle)' }}>
                        <div>
                          <strong>Pending Membership Applications</strong>
                          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Awaiting payment or desk confirmation</div>
                        </div>
                        <button className="btn btn-secondary btn-sm tabular" onClick={() => setTab('bookings')}>
                          {dashboard.pendingBookings} Review
                        </button>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <strong>New Contact Enquiries</strong>
                          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>General questions & trainer booking requests</div>
                        </div>
                        <button className="btn btn-secondary btn-sm tabular" onClick={() => setTab('enquiries')}>
                          {dashboard.newEnquiries} Open
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'bookings' && (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Member</th>
                      <th>Plan / Duration</th>
                      <th>Amount</th>
                      <th>Booking</th>
                      <th>Payment</th>
                      <th>Manage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="tabular"><strong>{b.bookingCode}</strong><br /><span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{formatDate(b.createdAt)}</span></td>
                        <td>{b.userName}<br /><span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{b.userEmail}</span></td>
                        <td>{b.planName}<br /><span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{humanizeLabel(b.durationType)}</span></td>
                        <td className="tabular">{formatINR(b.amount)}</td>
                        <td><span className={`badge ${statusBadgeClass(b.status)}`}>{b.status}</span></td>
                        <td><span className={`badge ${statusBadgeClass(b.payment?.status)}`}>{humanizeLabel(b.payment?.status)}</span></td>
                        <td>
                          <button className="btn btn-secondary btn-sm" onClick={() => setModal({ mode: 'edit', entityType: 'booking', data: b })}>
                            <Pencil size={14} /> Update
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'plans' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => setModal({ mode: 'create', entityType: 'plan', data: null })}>
                    <Plus size={15} /> Add Membership Plan
                  </button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Plan</th>
                        <th>Monthly</th>
                        <th>Quarterly</th>
                        <th>Yearly</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plans.map((p) => (
                        <tr key={p.id}>
                          <td><strong>{p.name}</strong><br /><span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{p.tierCode}{p.highlighted ? ' · Popular' : ''}</span></td>
                          <td className="tabular">{formatINR(p.monthlyPrice)}</td>
                          <td className="tabular">{formatINR(p.quarterlyPrice)}</td>
                          <td className="tabular">{formatINR(p.yearlyPrice)}</td>
                          <td><span className={`badge ${p.active ? 'badge-success' : 'badge-neutral'}`}>{p.active ? 'Active' : 'Hidden'}</span></td>
                          <td>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => setModal({ mode: 'edit', entityType: 'plan', data: p })}><Pencil size={14} /></button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDelete('plan', p.id, p.name)}><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'trainers' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => setModal({ mode: 'create', entityType: 'trainer', data: null })}>
                    <Plus size={15} /> Add Trainer
                  </button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Trainer</th>
                        <th>Specialization</th>
                        <th>Experience</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trainers.map((t) => (
                        <tr key={t.id}>
                          <td><strong>{t.name}</strong><br /><span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{t.email || '—'}</span></td>
                          <td>{t.specialization}</td>
                          <td className="tabular">{t.experienceYears} yrs</td>
                          <td><span className={`badge ${t.available ? 'badge-success' : 'badge-neutral'}`}>{t.available ? 'Available' : 'Unavailable'}</span></td>
                          <td>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => setModal({ mode: 'edit', entityType: 'trainer', data: t })}><Pencil size={14} /></button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDelete('trainer', t.id, t.name)}><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'programs' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => setModal({ mode: 'create', entityType: 'program', data: null })}>
                    <Plus size={15} /> Add Program
                  </button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Duration</th>
                        <th>Difficulty</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {programs.map((p) => (
                        <tr key={p.id}>
                          <td><strong>{p.title}</strong></td>
                          <td>{p.category}</td>
                          <td>{p.duration}</td>
                          <td><span className="badge badge-accent">{humanizeLabel(p.difficultyLevel)}</span></td>
                          <td><span className={`badge ${p.active ? 'badge-success' : 'badge-neutral'}`}>{p.active ? 'Active' : 'Hidden'}</span></td>
                          <td>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => setModal({ mode: 'edit', entityType: 'program', data: p })}><Pencil size={14} /></button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDelete('program', p.id, p.title)}><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'users' && (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Roles</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td><strong>{u.fullName}</strong></td>
                        <td>{u.email}</td>
                        <td>{(u.roles || []).map((r) => r.replace('ROLE_', '')).join(', ')}</td>
                        <td><span className={`badge ${u.enabled ? 'badge-success' : 'badge-danger'}`}>{u.enabled ? 'Active' : 'Disabled'}</span></td>
                        <td className="tabular">{formatDate(u.createdAt)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => handleToggleUser(u)}>
                              {u.enabled ? 'Disable' : 'Enable'}
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete('user', u.id, u.fullName)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'enquiries' && (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name / Contact</th>
                      <th>Type</th>
                      <th>Subject / Message</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.map((e) => (
                      <tr key={e.id}>
                        <td><strong>{e.name}</strong><br /><span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{e.email} · {e.phone}</span></td>
                        <td><span className="badge badge-info">{humanizeLabel(e.enquiryType)}</span>{e.trainerName && <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4 }}>{e.trainerName}</div>}</td>
                        <td style={{ maxWidth: 320 }}><strong>{e.subject || 'Enquiry'}</strong><br /><span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{e.message}</span></td>
                        <td><span className={`badge ${statusBadgeClass(e.status)}`}>{humanizeLabel(e.status)}</span></td>
                        <td className="tabular">{formatDate(e.createdAt)}</td>
                        <td>
                          <button className="btn btn-secondary btn-sm" onClick={() => setModal({ mode: 'edit', entityType: 'enquiry', data: e })}>
                            <Pencil size={14} /> Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {modal && (
        <AdminEntityModal
          mode={modal.mode}
          entityType={modal.entityType}
          initialData={modal.data}
          trainers={trainers}
          onClose={() => setModal(null)}
          onSave={handleModalSave}
        />
      )}
    </main>
  );
}
