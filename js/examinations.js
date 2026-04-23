/**
 * OpticalHMS Examinations Module
 */
const Examinations = {
  editingId: null,

  render() {
    const exams = DB.getAll('examinations');
    const c = document.getElementById('page-examinations');
    c.innerHTML = `
      <div class="page-header"><div><h1 class="page-title">Eye Examinations</h1><p class="page-subtitle">${exams.length} record${exams.length!==1?'s':''}</p></div>
        <div class="header-actions"><button class="btn btn-primary" onclick="Examinations.openAddModal()">+ New Examination</button></div></div>
      <div class="card"><div class="card-header"><div class="table-search"><input type="text" id="examSearch" placeholder="Search by client name..." oninput="Examinations.filterList()"></div></div>
        <div class="card-body no-pad"><div id="examsTableWrap">${this._table(exams)}</div></div></div>`;
  },

  _table(exams) {
    if (!exams.length) return '<div class="empty-state"><h3>No examinations</h3><p>Record your first eye examination</p></div>';
    return `<table class="data-table"><thead><tr><th>Client</th><th>Date</th><th>OD (SPH/CYL/AXIS)</th><th>OS (SPH/CYL/AXIS)</th><th>PD</th><th>Actions</th></tr></thead><tbody>${exams.map(e=>`<tr>
      <td><span class="client-link" onclick="App.navigate('client-profile','${e.clientId}')">${e.clientName||App.getClientName(e.clientId)}</span></td>
      <td>${App.formatDate(e.examDate||e.createdAt)}</td>
      <td>${e.odSphere||'—'}/${e.odCylinder||'—'}/${e.odAxis||'—'}</td>
      <td>${e.osSphere||'—'}/${e.osCylinder||'—'}/${e.osAxis||'—'}</td>
      <td>${e.pd||'—'}</td>
      <td><div class="action-btns">
        <button class="btn-icon" onclick="Examinations.openEditModal('${e.id}')" title="Edit">✏️</button>
        <button class="btn-icon btn-icon-danger" onclick="Examinations.deleteExam('${e.id}')" title="Delete">🗑️</button>
      </div></td></tr>`).join('')}</tbody></table>`;
  },

  filterList() {
    const q = document.getElementById('examSearch').value.toLowerCase();
    let exams = DB.getAll('examinations');
    if (q) exams = exams.filter(e=>(e.clientName||App.getClientName(e.clientId)).toLowerCase().includes(q));
    document.getElementById('examsTableWrap').innerHTML = this._table(exams);
  },

  openAddModal() { this.editingId=null; document.getElementById('examModalTitle').textContent='New Eye Examination'; document.getElementById('examForm').reset(); this._populateClients(); document.getElementById('examClientSelect').disabled=false; App.openModal('examModal'); },
  openAddForClient(cid) { this.openAddModal(); document.getElementById('examClientSelect').value=cid; document.getElementById('examClientSelect').disabled=true; },

  openEditModal(id) {
    const e=DB.getById('examinations',id); if(!e)return; this.editingId=id;
    document.getElementById('examModalTitle').textContent='Edit Examination'; this._populateClients();
    const f=document.getElementById('examForm');
    f.clientId.value=e.clientId; f.examDate.value=e.examDate||'';
    f.odSphere.value=e.odSphere||''; f.odCylinder.value=e.odCylinder||''; f.odAxis.value=e.odAxis||''; f.odVA.value=e.odVA||'';
    f.osSphere.value=e.osSphere||''; f.osCylinder.value=e.osCylinder||''; f.osAxis.value=e.osAxis||''; f.osVA.value=e.osVA||'';
    f.pd.value=e.pd||''; f.nearAdd.value=e.nearAdd||''; f.notes.value=e.notes||'';
    App.openModal('examModal');
  },

  _populateClients() { const s=document.getElementById('examClientSelect'); s.innerHTML='<option value="">Select Client</option>'+DB.getAll('clients').map(c=>`<option value="${c.id}">${c.fullName}</option>`).join(''); },

  saveExam() {
    const f=document.getElementById('examForm');
    const d={clientId:f.clientId.value, clientName:App.getClientName(f.clientId.value), examDate:f.examDate.value,
      odSphere:f.odSphere.value,odCylinder:f.odCylinder.value,odAxis:f.odAxis.value,odVA:f.odVA.value,
      osSphere:f.osSphere.value,osCylinder:f.osCylinder.value,osAxis:f.osAxis.value,osVA:f.osVA.value,
      pd:f.pd.value,nearAdd:f.nearAdd.value,notes:f.notes.value.trim()};
    if(!d.clientId){App.showToast('Select a client','error');return;}
    if(this.editingId){DB.update('examinations',this.editingId,d);App.showToast('Examination updated');}
    else{DB.add('examinations',d);App.showToast('Examination recorded');}
    App.closeModal('examModal');
    if(App.currentPage==='client-profile')Clients.renderProfile(d.clientId); else this.render();
  },

  deleteExam(id){if(!confirm('Delete this examination?'))return;DB.delete('examinations',id);App.showToast('Deleted','info');this.render();}
};
