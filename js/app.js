/**
 * DN Eyewear — Application Core
 * Login, SPA Router, Navigation, Initialization
 */
const App = {
  currentPage: 'dashboard',
  currentClientId: null,
  DEMO_EMAIL: 'admin@dneyewear.com',
  DEMO_PASS: 'demo2024',

  init() {
    DB.init();
    this.checkAuth();
  },

  // ── Authentication ──────────────────────────────────
  checkAuth() {
    const loggedIn = sessionStorage.getItem('dn_logged_in');
    if (loggedIn === 'true') {
      this.showApp();
    } else {
      this.showLogin();
    }
  },

  showLogin() {
    document.getElementById('loginOverlay').classList.remove('hidden');
  },

  showApp() {
    document.getElementById('loginOverlay').classList.add('hidden');
    this.setupNavigation();
    this.setupGlobalSearch();
    this.setupModalHandlers();
    this.navigate('dashboard');
    this.updateCompanyName();
  },

  handleLogin() {
    const email = document.getElementById('loginEmail').value.trim();
    const pass = document.getElementById('loginPassword').value;
    const errorEl = document.getElementById('loginError');

    if (email === this.DEMO_EMAIL && pass === this.DEMO_PASS) {
      sessionStorage.setItem('dn_logged_in', 'true');
      errorEl.classList.remove('visible');
      this.showApp();
    } else {
      errorEl.classList.add('visible');
    }
  },

  logout() {
    if (!confirm('Sign out of DN Eyewear?')) return;
    sessionStorage.removeItem('dn_logged_in');
    location.reload();
  },

  // ── Navigation ───────────────────────────────────────
  setupNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const page = item.dataset.page;
        if (page) this.navigate(page);
      });
    });
  },

  navigate(page, data) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

    // Deactivate all nav items
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    // Show target page
    const pageEl = document.getElementById(`page-${page}`);
    if (pageEl) {
      pageEl.classList.add('active');
      // Trigger animation
      pageEl.style.animation = 'none';
      pageEl.offsetHeight; // reflow
      pageEl.style.animation = 'fadeInUp 0.4s ease';
    }

    // Activate nav
    const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (navItem) navItem.classList.add('active');

    this.currentPage = page;

    // Close mobile sidebar
    document.querySelector('.sidebar').classList.remove('mobile-open');

    // Initialize page content
    switch (page) {
      case 'dashboard': Dashboard.render(); break;
      case 'clients': Clients.render(); break;
      case 'client-profile': Clients.renderProfile(data); break;
      case 'examinations': Examinations.render(); break;
      case 'appointments': Appointments.render(); break;
      case 'lens-finder': LensFinder.render(); break;
      case 'orders': Orders.render(); break;
      case 'frames': Frames.render(); break;
      case 'payments': Payments.render(); break;
      case 'settings': Settings.render(); break;
    }
  },

  // ── Global Search ────────────────────────────────────
  setupGlobalSearch() {
    const searchInput = document.getElementById('globalSearch');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        if (query.length >= 2) {
          this.showSearchResults(query);
        } else {
          this.hideSearchResults();
        }
      });

      searchInput.addEventListener('blur', () => {
        setTimeout(() => this.hideSearchResults(), 200);
      });
    }
  },

  showSearchResults(query) {
    const results = DB.search('clients', query, ['fullName', 'phone', 'email', 'nationalId']);
    let dropdown = document.getElementById('searchDropdown');
    if (!dropdown) {
      dropdown = document.createElement('div');
      dropdown.id = 'searchDropdown';
      dropdown.className = 'search-dropdown';
      document.querySelector('.search-box').appendChild(dropdown);
    }

    if (results.length === 0) {
      dropdown.innerHTML = '<div class="search-item empty">No clients found</div>';
    } else {
      dropdown.innerHTML = results.slice(0, 8).map(c => `
        <div class="search-item" onclick="App.navigate('client-profile', '${c.id}')">
          <div class="search-item-avatar">${c.fullName.charAt(0).toUpperCase()}</div>
          <div>
            <div class="search-item-name">${c.fullName}</div>
            <div class="search-item-info">${c.phone || c.email || ''}</div>
          </div>
        </div>
      `).join('');
    }
    dropdown.classList.add('visible');
  },

  hideSearchResults() {
    const dropdown = document.getElementById('searchDropdown');
    if (dropdown) dropdown.classList.remove('visible');
  },

  // ── Modal Handling ───────────────────────────────────
  setupModalHandlers() {
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-overlay')) {
        this.closeModal(e.target.id);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(m => {
          this.closeModal(m.id);
        });
      }
    });
  },

  openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  },

  closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  },

  // ── Helpers ──────────────────────────────────────────
  updateCompanyName() {
    const company = DB.getCompany();
    const el = document.getElementById('companyName');
    if (el && company.name) el.textContent = company.name;
  },

  formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' });
  },

  formatDateTime(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  },

  timeAgo(dateStr) {
    const now = new Date();
    const d = new Date(dateStr);
    const diff = Math.floor((now - d) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return App.formatDate(dateStr);
  },

  showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = {
      success: '<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>',
      error: '<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>',
      info: '<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>'
    };
    toast.innerHTML = `${icons[type] || icons.info}<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => toast.classList.add('visible'), 10);
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  getClientName(clientId) {
    const client = DB.getById('clients', clientId);
    return client ? client.fullName : 'Unknown';
  },

  // WhatsApp helper
  sendWhatsApp(phone, message) {
    const clean = phone.replace(/[^0-9]/g, '');
    const num = clean.startsWith('0') ? '254' + clean.substring(1) : clean;
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(message)}`, '_blank');
  },

  // Mobile sidebar toggle
  toggleSidebar() {
    document.querySelector('.sidebar').classList.toggle('mobile-open');
  }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => App.init());
