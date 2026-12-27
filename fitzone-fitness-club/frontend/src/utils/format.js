export function formatINR(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function humanizeLabel(str) {
  if (!str) return '—';
  return String(str)
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function statusBadgeClass(status) {
  switch (String(status || '').toUpperCase()) {
    case 'ACTIVE':
    case 'CONFIRMED':
    case 'PAID':
    case 'RESOLVED':
      return 'badge-success';
    case 'PENDING':
    case 'AWAITING_PROVIDER_CONFIRMATION':
    case 'IN_PROGRESS':
      return 'badge-warn';
    case 'EXPIRED':
    case 'CANCELLED':
    case 'FAILED':
      return 'badge-danger';
    case 'NEW':
    case 'COMPLETED':
      return 'badge-info';
    default:
      return 'badge-neutral';
  }
}
