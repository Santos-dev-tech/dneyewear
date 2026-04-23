/**
 * OpticalHMS Appointments Module
 */
const Appointments = {
  editingId: null,

  render() {
    const appts = DB.getAll('appointments');
    const c = document.getElementById('page-appointments');
    c.innerHTML = `
      <div class="page-header"><div><h1 class="page-title">Appointments</h1><p class="page-subtitle">${appts.length} total</p></div>
        <div class="header-actions"><button class="btn btn-primary" onclick="Appointments.openAddModal()">+ New Appointment</button></div></div>
      <div class="card"><div class="card-header">
        <div class="table-search"><input type="text" id="apptSearch" placeholder="Search..." oninput="Appointments.filterList()"></div>
        <div class="filter-group">
          <select id="apptStatusFilter" onchange="Appointments.filterList()"><option value="">All Status</option><option>Scheduled</option><option>Completed</option><option>Cancelled</option><option>No-show</option></select>
        </div>
      </div>
        <div class="card-body no-pad"><div id="apptsTableWrap">${this._table(appts)}</div></div></div>`;
  },

  _table(appts) {
    if (!appts.length) return '<div class="empty-state"><h3>No appointments</h3><p>Schedule your first appointment</p></div>';
    const sorted = [...appts].sort((a,b)=>new Date(b.date+' '+b.time)-new Date(a.date+' '+a.time));
    return `<table class="data-table"><thead><tr><th>Client</th><th>Date</th><th>Time</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead><tbody>${sorted.map(a=>`<tr>
      <td><span class="client-link" onclick="App.navigate('client-profile','${a.clientId}')">${a.clientName||App.getClientName(a.clientId)}</span></td>
      <td>${App.formatDate(a.date)}</td><td>${a.time||'—'}</td><td>${a.type||'General'}</td>
      <td><span class="badge badge-${(a.status||'scheduled').toLowerCase()}">${a.status||'Scheduled'}</span></td>
      <td><div class="action-btns">
        <button class="btn-icon" onclick="Appointments.openEditModal('${a.id}')" title="Edit">✏️</button>
        <button class="btn-icon btn-icon-danger" onclick="Appointments.deleteAppt('${a.id}')" title="Delete">🗑️</button>
      </div></td></tr>`).join('')}</tbody></table>`;
  },

  filterList() {
    const q = document.getElementById('apptSearch').value.toLowerCase();
    const sf = document.getElementById('apptStatusFilter').value;
    let appts = DB.getAll('appointments');
    if (q) appts = appts.filter(a=>(a.clientName||App.getClientName(a.clientId)).toLowerCase().includes(q));
    if (sf) appts = appts.filter(a=>a.status===sf);
    document.getElementById('apptsTableWrap').innerHTML = this._table(appts);
  },

  openAddModal() { this.editingId=null; document.getElementById('apptModalTitle').textContent='New Appointment'; document.getElementById('apptForm').reset(); this._populateClients(); document.getElementById('apptClientSelect').disabled=false; App.openModal('apptModal'); },
  openAddForClient(cid) { this.openAddModal(); document.getElementById('apptClientSelect').value=cid; document.getElementById('apptClientSelect').disabled=true; },

  openEditModal(id) {
    const a=DB.getById('appointments',id); if(!a)return; this.editingId=id;
    document.getElementById('apptModalTitle').textContent='Edit Appointment'; this._populateClients();
    const f=document.getElementById('apptForm');
    f.clientId.value=a.clientId; f.date.value=a.date||''; f.time.value=a.time||'';
    f.type.value=a.type||''; f.status.value=a.status||'Scheduled'; f.notes.value=a.notes||'';
    App.openModal('apptModal');
  },

  _populateClients() { const s=document.getElementById('apptClientSelect'); s.innerHTML='<option value="">Select Client</option>'+DB.getAll('clients').map(c=>`<option value="${c.id}">${c.fullName}</option>`).join(''); },

  saveAppt() {
    const f=document.getElementById('apptForm');
    const d={clientId:f.clientId.value, clientName:App.getClientName(f.clientId.value), date:f.date.value, time:f.time.value, type:f.type.value, status:f.status.value, notes:f.notes.value.trim()};
    if(!d.clientId){App.showToast('Select a client','error');return;}
    if(!d.date){App.showToast('Select a date','error');return;}
    if(this.editingId){DB.update('appointments',this.editingId,d);App.showToast('Appointment updated');}
    else{DB.add('appointments',d);App.showToast('Appointment scheduled');}
    App.closeModal('apptModal');
    if(App.currentPage==='client-profile')Clients.renderProfile(d.clientId); else this.render();
  },

  deleteAppt(id){if(!confirm('Delete this appointment?'))return;DB.delete('appointments',id);App.showToast('Deleted','info');this.render();}
};
