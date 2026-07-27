/**
 * OpticalHMS Clients Module
 */
const Clients = {
  editingId: null,

  render() {
    const clients = DB.getAll('clients');
    const container = document.getElementById('page-clients');
    container.innerHTML = `
      <div class="page-header">
        <div><h1 class="page-title">Clients</h1><p class="page-subtitle">${clients.length} registered client${clients.length!==1?'s':''}</p></div>
        <div class="header-actions">
          <button class="btn btn-primary" onclick="Clients.openAddModal()">+ Add Client</button>
        </div>
      </div>
      <div class="card">
        <div class="card-header">
          <div class="table-search">
            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <input type="text" id="clientSearch" placeholder="Search by name, phone, or ID..." oninput="Clients.filterList()">
          </div>
        </div>
        <div class="card-body no-pad">
          <div id="clientsTableWrap">${this._renderTable(clients)}</div>
        </div>
      </div>`;
  },

  _renderTable(clients) {
    if (!clients.length) return '<div class="empty-state"><svg width="60" height="60" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4-4v2"/><circle cx="9" cy="7" r="4"/></svg><h3>No clients yet</h3><p>Add your first client to get started</p></div>';
    return `<table class="data-table"><thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>Gender</th><th>Added</th><th>Actions</th></tr></thead><tbody>${clients.map(c => `
      <tr>
        <td><div class="client-cell"><div class="avatar">${c.fullName.charAt(0).toUpperCase()}</div><span class="client-link" onclick="App.navigate('client-profile','${c.id}')">${c.fullName}</span></div></td>
        <td>${c.phone || '—'}</td>
        <td>${c.email || '—'}</td>
        <td>${c.gender || '—'}</td>
        <td>${App.formatDate(c.createdAt)}</td>
        <td><div class="action-btns">
          <button class="btn-icon" title="View" onclick="App.navigate('client-profile','${c.id}')"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>
          <button class="btn-icon" title="Edit" onclick="Clients.openEditModal('${c.id}')"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>
          <button class="btn-icon btn-icon-danger" title="Delete" onclick="Clients.deleteClient('${c.id}')"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg></button>
        </div></td>
      </tr>`).join('')}</tbody></table>`;
  },

  filterList() {
    const q = document.getElementById('clientSearch').value;
    const results = DB.search('clients', q, ['fullName','phone','email','nationalId']);
    document.getElementById('clientsTableWrap').innerHTML = this._renderTable(results);
  },

  openAddModal() {
    this.editingId = null;
    document.getElementById('clientModalTitle').textContent = 'Add New Client';
    document.getElementById('clientForm').reset();
    App.openModal('clientModal');
  },

  openEditModal(id) {
    const c = DB.getById('clients', id);
    if (!c) return;
    this.editingId = id;
    document.getElementById('clientModalTitle').textContent = 'Edit Client';
    const f = document.getElementById('clientForm');
    f.fullName.value = c.fullName || '';
    f.phone.value = c.phone || '';
    f.email.value = c.email || '';
    f.dob.value = c.dob || '';
    f.gender.value = c.gender || '';
    f.nationalId.value = c.nationalId || '';
    f.address.value = c.address || '';
    f.notes.value = c.notes || '';
    App.openModal('clientModal');
  },

  saveClient() {
    const f = document.getElementById('clientForm');
    const data = {
      fullName: f.fullName.value.trim(),
      phone: f.phone.value.trim(),
      email: f.email.value.trim(),
      dob: f.dob.value,
      gender: f.gender.value,
      nationalId: f.nationalId.value.trim(),
      address: f.address.value.trim(),
      notes: f.notes.value.trim()
    };
    if (!data.fullName) { App.showToast('Name is required','error'); return; }
    if (this.editingId) {
      DB.update('clients', this.editingId, data);
      App.showToast('Client updated successfully');
    } else {
      DB.add('clients', data);
      App.showToast('Client added successfully');
    }
    App.closeModal('clientModal');
    this.render();
  },

  deleteClient(id) {
    if (!confirm('Are you sure you want to delete this client? All related records will remain.')) return;
    DB.delete('clients', id);
    App.showToast('Client deleted','info');
    this.render();
  },

  // ── Client Profile ──────────────────────────────────
  renderProfile(clientId) {
    const c = DB.getById('clients', clientId);
    if (!c) { App.navigate('clients'); return; }
    App.currentClientId = clientId;
    const exams = DB.getAll('examinations').filter(e => e.clientId === clientId);
    const appts = DB.getAll('appointments').filter(a => a.clientId === clientId);
    const ords = DB.getAll('orders').filter(o => o.clientId === clientId);
    const container = document.getElementById('page-client-profile');

    container.innerHTML = `
      <div class="page-header">
        <div class="profile-header-row">
          <button class="btn btn-ghost" onclick="App.navigate('clients')"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7"/></svg> Back</button>
          <div class="profile-title"><div class="avatar avatar-lg">${c.fullName.charAt(0).toUpperCase()}</div><div><h1 class="page-title">${c.fullName}</h1><p class="page-subtitle">Client since ${App.formatDate(c.createdAt)}</p></div></div>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" onclick="Examinations.openAddForClient('${c.id}')">+ Exam</button>
          <button class="btn btn-secondary" onclick="Appointments.openAddForClient('${c.id}')">+ Appointment</button>
          <button class="btn btn-secondary" onclick="Orders.openAddForClient('${c.id}')">+ Order</button>
          ${c.phone?'<button class="btn btn-whatsapp btn-sm" onclick="App.sendWhatsApp(\''+c.phone+'\',\'Hi '+c.fullName+'! This is DN Eyewear. 👓\')">💬 WhatsApp</button>':''}
        </div>
      </div>
      <div class="profile-grid">
        <div class="card profile-info-card">
          <div class="card-header"><h3>Personal Information</h3><button class="btn btn-sm btn-ghost" onclick="Clients.openEditModal('${c.id}')">Edit</button></div>
          <div class="card-body">
            <div class="info-grid">
              <div class="info-item"><label>Phone</label><span>${c.phone||'—'}</span></div>
              <div class="info-item"><label>Email</label><span>${c.email||'—'}</span></div>
              <div class="info-item"><label>Date of Birth</label><span>${c.dob?App.formatDate(c.dob):'—'}</span></div>
              <div class="info-item"><label>Gender</label><span>${c.gender||'—'}</span></div>
              <div class="info-item"><label>National ID</label><span>${c.nationalId||'—'}</span></div>
              <div class="info-item full-width"><label>Address</label><span>${c.address||'—'}</span></div>
              ${c.notes?'<div class="info-item full-width"><label>Notes</label><span>'+c.notes+'</span></div>':''}
            </div>
          </div>
        </div>
        <div class="profile-tabs-area">
          <div class="tabs"><button class="tab active" onclick="Clients.switchProfileTab(this,'exams')">Examinations (${exams.length})</button><button class="tab" onclick="Clients.switchProfileTab(this,'appts')">Appointments (${appts.length})</button><button class="tab" onclick="Clients.switchProfileTab(this,'orders')">Orders (${ords.length})</button></div>
          <div class="tab-content" id="profileTabContent">
            ${this._renderExamsTab(exams, c.id)}
          </div>
        </div>
      </div>`;
  },

  switchProfileTab(btn, tab) {
    document.querySelectorAll('.profile-tabs-area .tab').forEach(t=>t.classList.remove('active'));
    btn.classList.add('active');
    const cid = App.currentClientId;
    const cont = document.getElementById('profileTabContent');
    if (tab==='exams') cont.innerHTML = this._renderExamsTab(DB.getAll('examinations').filter(e=>e.clientId===cid), cid);
    else if (tab==='appts') cont.innerHTML = this._renderApptsTab(DB.getAll('appointments').filter(a=>a.clientId===cid));
    else cont.innerHTML = this._renderOrdersTab(DB.getAll('orders').filter(o=>o.clientId===cid));
  },

  _renderExamsTab(exams, clientId) {
    if (!exams.length) return '<div class="empty-state-mini"><p>No examinations yet</p><button class="btn btn-sm btn-primary" onclick="Examinations.openAddForClient(\''+clientId+'\')">Add Examination</button></div>';
    return exams.map(e=>`
      <div class="card exam-card">
        <div class="card-header"><h4>Exam — ${App.formatDate(e.examDate||e.createdAt)}</h4><button class="btn-icon btn-icon-danger" onclick="Examinations.deleteExam('${e.id}');Clients.renderProfile('${clientId}')"><svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"/></svg></button></div>
        <div class="card-body"><div class="eye-data-grid">
          <div class="eye-col"><h5>Right Eye (OD)</h5><div class="eye-fields"><span><label>SPH</label>${e.odSphere||'—'}</span><span><label>CYL</label>${e.odCylinder||'—'}</span><span><label>AXIS</label>${e.odAxis||'—'}</span><span><label>VA</label>${e.odVA||'—'}</span></div></div>
          <div class="eye-col"><h5>Left Eye (OS)</h5><div class="eye-fields"><span><label>SPH</label>${e.osSphere||'—'}</span><span><label>CYL</label>${e.osCylinder||'—'}</span><span><label>AXIS</label>${e.osAxis||'—'}</span><span><label>VA</label>${e.osVA||'—'}</span></div></div>
        </div>
        <div class="eye-extras"><span><label>PD</label>${e.pd||'—'}</span><span><label>Near Add</label>${e.nearAdd||'—'}</span></div>
        ${e.notes?'<div class="exam-notes"><label>Notes</label><p>'+e.notes+'</p></div>':''}
        </div>
      </div>`).join('');
  },

  _renderApptsTab(appts) {
    if (!appts.length) return '<div class="empty-state-mini"><p>No appointments</p></div>';
    return '<div class="mini-table">'+appts.map(a=>`<div class="mini-row"><span>${App.formatDate(a.date)}</span><span>${a.time||''}</span><span>${a.type||'General'}</span><span class="badge badge-${(a.status||'scheduled').toLowerCase()}">${a.status||'Scheduled'}</span></div>`).join('')+'</div>';
  },

  _renderOrdersTab(ords) {
    if (!ords.length) return '<div class="empty-state-mini"><p>No orders</p></div>';
    return '<div class="mini-table">'+ords.map(o=>`<div class="mini-row"><span>${App.formatDate(o.createdAt)}</span><span>${o.frameType||''} / ${o.lensType||''}</span><span>${o.totalPrice?DB.formatCurrency(o.totalPrice):''}</span><span class="badge badge-${(o.status||'pending').toLowerCase()}">${o.status||'Pending'}</span></div>`).join('')+'</div>';
  }
};
