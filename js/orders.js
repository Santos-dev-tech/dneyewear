/**
 * DN Eyewear — Orders Module
 * With WhatsApp sharing and KES currency
 */
const Orders = {
  editingId: null,

  render() {
    const orders = DB.getAll('orders');
    const c = document.getElementById('page-orders');
    c.innerHTML = `
      <div class="page-header"><div><h1 class="page-title">Orders</h1><p class="page-subtitle">${orders.length} total</p></div>
        <div class="header-actions"><button class="btn btn-primary" onclick="Orders.openAddModal()">+ New Order</button></div></div>
      <div class="card"><div class="card-header">
        <div class="table-search"><input type="text" id="orderSearch" placeholder="Search..." oninput="Orders.filterList()"></div>
        <div class="filter-group">
          <select id="orderStatusFilter" onchange="Orders.filterList()"><option value="">All Status</option><option>Pending</option><option>Processing</option><option>Ready</option><option>Delivered</option><option>Cancelled</option></select>
        </div>
      </div>
        <div class="card-body no-pad"><div id="ordersTableWrap">${this._table(orders)}</div></div></div>`;
  },

  _table(orders) {
    if (!orders.length) return '<div class="empty-state"><h3>No orders</h3><p>Create your first order</p></div>';
    return `<table class="data-table"><thead><tr><th>Client</th><th>Frame</th><th>Lens</th><th>Coating</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>${orders.map(o=>`<tr>
      <td><span class="client-link" onclick="App.navigate('client-profile','${o.clientId}')">${o.clientName||App.getClientName(o.clientId)}</span></td>
      <td>${o.frameType||'—'}</td><td>${o.lensType||'—'}</td><td>${o.coating||'—'}</td>
      <td>${o.totalPrice?DB.formatCurrency(o.totalPrice):'—'}</td>
      <td><span class="badge badge-${(o.status||'pending').toLowerCase()}">${o.status||'Pending'}</span></td>
      <td><div class="action-btns">
        <button class="btn-icon" onclick="Orders.shareWhatsApp('${o.id}')" title="WhatsApp" style="color:#25d366">💬</button>
        <button class="btn-icon" onclick="Orders.openEditModal('${o.id}')" title="Edit">✏️</button>
        <button class="btn-icon btn-icon-danger" onclick="Orders.deleteOrder('${o.id}')" title="Delete">🗑️</button>
      </div></td></tr>`).join('')}</tbody></table>`;
  },

  filterList() {
    const q = document.getElementById('orderSearch').value.toLowerCase();
    const sf = document.getElementById('orderStatusFilter').value;
    let orders = DB.getAll('orders');
    if (q) orders = orders.filter(o=>(o.clientName||App.getClientName(o.clientId)).toLowerCase().includes(q)||
      (o.frameType||'').toLowerCase().includes(q)||(o.lensType||'').toLowerCase().includes(q));
    if (sf) orders = orders.filter(o=>o.status===sf);
    document.getElementById('ordersTableWrap').innerHTML = this._table(orders);
  },

  openAddModal() { this.editingId=null; document.getElementById('orderModalTitle').textContent='New Order'; document.getElementById('orderForm').reset(); this._populateClients(); document.getElementById('orderClientSelect').disabled=false; App.openModal('orderModal'); },
  openAddForClient(cid) { this.openAddModal(); document.getElementById('orderClientSelect').value=cid; document.getElementById('orderClientSelect').disabled=true; },

  openEditModal(id) {
    const o=DB.getById('orders',id); if(!o)return; this.editingId=id;
    document.getElementById('orderModalTitle').textContent='Edit Order'; this._populateClients();
    const f=document.getElementById('orderForm');
    f.clientId.value=o.clientId; f.frameType.value=o.frameType||''; f.lensType.value=o.lensType||'';
    f.coating.value=o.coating||''; f.tint.value=o.tint||''; f.totalPrice.value=o.totalPrice||'';
    f.status.value=o.status||'Pending'; f.notes.value=o.notes||'';
    App.openModal('orderModal');
  },

  _populateClients() { const s=document.getElementById('orderClientSelect'); s.innerHTML='<option value="">Select Client</option>'+DB.getAll('clients').map(c=>`<option value="${c.id}">${c.fullName}</option>`).join(''); },

  saveOrder() {
    const f=document.getElementById('orderForm');
    const d={clientId:f.clientId.value, clientName:App.getClientName(f.clientId.value), frameType:f.frameType.value, lensType:f.lensType.value, coating:f.coating.value, tint:f.tint.value, totalPrice:f.totalPrice.value, status:f.status.value, notes:f.notes.value.trim()};
    if(!d.clientId){App.showToast('Select a client','error');return;}
    if(this.editingId){DB.update('orders',this.editingId,d);App.showToast('Order updated');}
    else{DB.add('orders',d);App.showToast('Order created');}
    App.closeModal('orderModal');
    if(App.currentPage==='client-profile')Clients.renderProfile(d.clientId); else this.render();
  },

  // WhatsApp order sharing
  shareWhatsApp(id) {
    const o = DB.getById('orders', id);
    if (!o) return;
    const client = DB.getById('clients', o.clientId);
    const msg = `🔔 *DN Eyewear — Order Update*\n\nHi ${o.clientName}! 👋\n\n📋 *Order Details:*\n• Frame: ${o.frameType||'TBD'}\n• Lens: ${o.lensType||'TBD'}\n• Coating: ${o.coating||'None'}\n• Total: ${DB.formatCurrency(o.totalPrice)}\n• Status: ${o.status}\n\n📍 Kai Plaza, 4th Floor, RM 11\n📞 0740 648 488\n\nThank you for choosing DN Eyewear! 👓`;
    const phone = client?.phone || '';
    App.sendWhatsApp(phone, msg);
  },

  deleteOrder(id){if(!confirm('Delete this order?'))return;DB.delete('orders',id);App.showToast('Deleted','info');this.render();}
};
