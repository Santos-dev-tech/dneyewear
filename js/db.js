/**
 * DN Eyewear — Database Layer
 * localStorage abstraction with CRUD operations
 */
const DB = {
  _collections: ['clients', 'examinations', 'appointments', 'orders', 'frames', 'lenses', 'payments', 'settings'],

  init() {
    this._collections.forEach(col => {
      if (!localStorage.getItem(`ohms_${col}`)) {
        localStorage.setItem(`ohms_${col}`, JSON.stringify([]));
      }
    });
    // Initialize settings object
    if (!localStorage.getItem('ohms_company')) {
      localStorage.setItem('ohms_company', JSON.stringify({
        name: 'DN Eyewear',
        address: 'Kai Plaza, 4th Floor, RM 11, Nairobi CBD',
        phone: '0740 648 488',
        email: 'info@dneyewear.co.ke',
        currency: 'KES',
        whatsapp: '254740648488'
      }));
    }
  },

  _generateId() {
    return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 9);
  },

  _getCollection(name) {
    try {
      return JSON.parse(localStorage.getItem(`ohms_${name}`)) || [];
    } catch {
      return [];
    }
  },

  _saveCollection(name, data) {
    localStorage.setItem(`ohms_${name}`, JSON.stringify(data));
  },

  // ── CRUD Operations ──────────────────────────────────
  getAll(collection) {
    return this._getCollection(collection);
  },

  getById(collection, id) {
    const items = this._getCollection(collection);
    return items.find(item => item.id === id) || null;
  },

  add(collection, item) {
    const items = this._getCollection(collection);
    const newItem = {
      ...item,
      id: this._generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    items.push(newItem);
    this._saveCollection(collection, items);
    this._logActivity(collection, 'added', newItem);
    return newItem;
  },

  update(collection, id, updates) {
    const items = this._getCollection(collection);
    const index = items.findIndex(item => item.id === id);
    if (index === -1) return null;
    items[index] = { ...items[index], ...updates, updatedAt: new Date().toISOString() };
    this._saveCollection(collection, items);
    this._logActivity(collection, 'updated', items[index]);
    return items[index];
  },

  delete(collection, id) {
    const items = this._getCollection(collection);
    const item = items.find(i => i.id === id);
    const filtered = items.filter(item => item.id !== id);
    this._saveCollection(collection, filtered);
    if (item) this._logActivity(collection, 'deleted', item);
    return item;
  },

  search(collection, query, fields) {
    const items = this._getCollection(collection);
    const q = query.toLowerCase().trim();
    if (!q) return items;
    return items.filter(item =>
      fields.some(field => {
        const val = item[field];
        return val && val.toString().toLowerCase().includes(q);
      })
    );
  },

  // ── Activity Log ─────────────────────────────────────
  _logActivity(collection, action, item) {
    let activities = [];
    try {
      activities = JSON.parse(localStorage.getItem('ohms_activity')) || [];
    } catch { activities = []; }

    const labels = { clients: 'Client', examinations: 'Examination', appointments: 'Appointment', orders: 'Order', frames: 'Frame', lenses: 'Lens', payments: 'Payment' };
    const name = item.fullName || item.clientName || item.name || item.type || '';

    activities.unshift({
      id: this._generateId(),
      collection,
      action,
      label: labels[collection] || collection,
      name,
      timestamp: new Date().toISOString()
    });

    // Keep only last 50
    if (activities.length > 50) activities = activities.slice(0, 50);
    localStorage.setItem('ohms_activity', JSON.stringify(activities));
  },

  getActivities(limit = 10) {
    try {
      const activities = JSON.parse(localStorage.getItem('ohms_activity')) || [];
      return activities.slice(0, limit);
    } catch { return []; }
  },

  // ── Company Settings ─────────────────────────────────
  getCompany() {
    try {
      return JSON.parse(localStorage.getItem('ohms_company')) || {};
    } catch { return {}; }
  },

  saveCompany(data) {
    localStorage.setItem('ohms_company', JSON.stringify(data));
  },

  // ── Export / Import ──────────────────────────────────
  exportAll() {
    const data = {};
    this._collections.forEach(col => {
      data[col] = this._getCollection(col);
    });
    data.company = this.getCompany();
    data.activity = JSON.parse(localStorage.getItem('ohms_activity') || '[]');
    data.exportDate = new Date().toISOString();
    return data;
  },

  importAll(data) {
    this._collections.forEach(col => {
      if (data[col]) this._saveCollection(col, data[col]);
    });
    if (data.company) this.saveCompany(data.company);
    if (data.activity) localStorage.setItem('ohms_activity', JSON.stringify(data.activity));
  },

  clearAll() {
    this._collections.forEach(col => localStorage.removeItem(`ohms_${col}`));
    localStorage.removeItem('ohms_activity');
    localStorage.removeItem('ohms_company');
    this.init();
  },

  // ── Stats helpers ────────────────────────────────────
  getStats() {
    const clients = this.getAll('clients');
    const appointments = this.getAll('appointments');
    const orders = this.getAll('orders');
    const payments = this.getAll('payments');
    const frames = this.getAll('frames');
    const lenses = this.getAll('lenses');
    const today = new Date().toISOString().split('T')[0];

    const todayAppts = appointments.filter(a => a.date === today);
    const pendingOrders = orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled');
    const totalRevenue = payments
      .filter(p => p.type !== 'Refund' && p.status !== 'Refunded')
      .reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
    const totalFrames = frames.reduce((s, f) => s + (parseInt(f.quantity) || 0), 0);
    const totalLenses = lenses.reduce((s, l) => s + (parseInt(l.quantity) || 0), 0);

    return {
      totalClients: clients.length,
      todayAppointments: todayAppts.length,
      pendingOrders: pendingOrders.length,
      totalRevenue,
      totalFrames,
      totalLenses,
      todayApptsList: todayAppts
    };
  },

  // ── Currency helper ──────────────────────────────────
  formatCurrency(amount) {
    const company = this.getCompany();
    const currency = company.currency || 'KES';
    return `${currency} ${Number(amount||0).toLocaleString()}`;
  }
};
