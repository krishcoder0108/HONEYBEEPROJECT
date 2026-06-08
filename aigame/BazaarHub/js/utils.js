/**
 * Utility Functions for BazaarHub
 */

/**
 * Escape HTML special characters to prevent XSS
 */
function escHtml(str) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(str || ''));
  return d.innerHTML;
}

/**
 * Generate empty state HTML
 */
function emptyState(msg) {
  return `<div class="empty-state" style="grid-column:1/-1;">
    <div class="empty-icon">🔍</div>
    <div class="empty-title">${msg}</div>
  </div>`;
}

/**
 * Generate alert HTML
 */
function alertHtml(type, msg) {
  return `<div class="alert alert-${type}">${msg}</div>`;
}

/**
 * Format timestamp to relative time (e.g., "2h ago")
 */
function timeAgo(ts) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(ts).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Show toast notification
 */
function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/**
 * Close modal by ID
 */
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

/**
 * Format currency in Indian format
 */
function formatCurrency(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

/**
 * Smooth scroll to top
 */
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
