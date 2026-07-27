/**
 * DN Eyewear — Payments Module
 * KES currency, M-Pesa support, DN branded receipt
 */
const Payments = {
  editingId: null,

  render() {
    const payments = DB.getAll('payments');
    const totalPaid = payments.filter(p=>p.type==='Payment').reduce((s,p)=>s+(parseFloat(p.amount)||0),0);
    const totalRefund = payments.filter(p=>p.type==='Refund').reduce((s,p)=>s+(parseFloat(p.amount)||0),0);
    const pendingCount = this._getPendingOrders().length;
    const c = document.getElementById('page-payments');
    c.innerHTML = `
      <div class="page-header"><div><h1 class="page-title">Payments</h1><p class="page-subtitle">${payments.length} transaction${payments.length!==1?'s':''}</p></div>
        <div class="header-actions"><button class="btn btn-primary" onclick="Payments.openAddModal()">+ Record Payment</button></div></div>
      <div class="stats-grid" style="margin-bottom:20px">
        <div class="stat-card"><div class="stat-icon revenue-icon"><svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg></div><div class="stat-content"><span class="stat-value">${DB.formatCurrency(totalPaid)}</span><span class="stat-label">Total Collected</span></div></div>
        <div class="stat-card"><div class="stat-icon appts-icon"><svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 2v20M2 12h20"/></svg></div><div class="stat-content"><span class="stat-value">${DB.formatCurrency(totalRefund)}</span><span class="stat-label">Total Refunds</span></div></div>
        <div class="stat-card"><div class="stat-icon clients-icon"><svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg></div><div class="stat-content"><span class="stat-value">${DB.formatCurrency(totalPaid-totalRefund)}</span><span class="stat-label">Net Revenue</span></div></div>
        <div class="stat-card"><div class="stat-icon orders-icon"><svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg></div><div class="stat-content"><span class="stat-value">${pendingCount}</span><span class="stat-label">Unpaid Orders</span></div></div>
      </div>
      <div class="card"><div class="card-header">
        <div class="table-search"><input type="text" id="paySearch" placeholder="Search by client or receipt..." oninput="Payments.filterList()"></div>
        <div class="filter-group" style="display:flex;gap:8px">
          <select id="payMethodFilter" onchange="Payments.filterList()"><option value="">All Methods</option><option>M-Pesa</option><option>Cash</option><option>Card</option><option>Bank Transfer</option><option>Insurance</option><option>Other</option></select>
          <select id="payStatusFilter" onchange="Payments.filterList()"><option value="">All Status</option><option>Paid</option><option>Partial</option><option>Pending</option><option>Refunded</option></select>
        </div>
      </div>
        <div class="card-body no-pad"><div id="paymentsTableWrap">${this._table(payments)}</div></div></div>`;
  },

  _table(payments) {
    if (!payments.length) return '<div class="empty-state"><h3>No payments recorded</h3><p>Record your first payment</p></div>';
    const sorted=[...payments].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    return `<table class="data-table"><thead><tr><th>Receipt #</th><th>Client</th><th>Type</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead><tbody>${sorted.map(p=>`<tr>
      <td><code>${p.receiptNo||'—'}</code></td>
      <td><span class="client-link" onclick="App.navigate('client-profile','${p.clientId}')">${p.clientName||App.getClientName(p.clientId)}</span></td>
      <td>${p.type||'Payment'}</td>
      <td class="${p.type==='Refund'?'text-danger':'text-success'}"><strong>${p.type==='Refund'?'-':''}${DB.formatCurrency(p.amount)}</strong></td>
      <td>${p.method||'—'}</td>
      <td><span class="badge badge-${(p.status||'paid').toLowerCase()}">${p.status||'Paid'}</span></td>
      <td>${App.formatDate(p.paymentDate||p.createdAt)}</td>
      <td><div class="action-btns">
        <button class="btn-icon" onclick="Payments.openEditModal('${p.id}')" title="Edit">✏️</button>
        <button class="btn-icon" onclick="Payments.printReceipt('${p.id}')" title="Print Receipt">🖨️</button>
        <button class="btn-icon" onclick="Payments.shareReceiptWhatsApp('${p.id}')" title="WhatsApp Receipt" style="color:#25d366">💬</button>
        <button class="btn-icon btn-icon-danger" onclick="Payments.deletePayment('${p.id}')" title="Delete">🗑️</button>
      </div></td></tr>`).join('')}</tbody></table>`;
  },

  filterList() {
    const q=(document.getElementById('paySearch').value||'').toLowerCase();
    const mf=document.getElementById('payMethodFilter').value;
    const sf=document.getElementById('payStatusFilter').value;
    let payments=DB.getAll('payments');
    if(q) payments=payments.filter(p=>[p.clientName,App.getClientName(p.clientId),p.receiptNo].some(v=>v&&v.toLowerCase().includes(q)));
    if(mf) payments=payments.filter(p=>p.method===mf);
    if(sf) payments=payments.filter(p=>p.status===sf);
    document.getElementById('paymentsTableWrap').innerHTML=this._table(payments);
  },

  _getPendingOrders() {
    const orders=DB.getAll('orders');
    const payments=DB.getAll('payments');
    const paidOrderIds=payments.filter(p=>p.orderId&&p.status==='Paid').map(p=>p.orderId);
    return orders.filter(o=>o.status!=='Cancelled'&&!paidOrderIds.includes(o.id));
  },

  _generateReceipt() { return 'DN-'+Date.now().toString(36).toUpperCase(); },

  openAddModal() {
    this.editingId=null;
    document.getElementById('payModalTitle').textContent='Record Payment';
    document.getElementById('payForm').reset();
    document.getElementById('payReceiptNo').value=this._generateReceipt();
    this._populateClients(); this._populateOrders();
    App.openModal('payModal');
  },

  openAddForOrder(orderId) {
    this.openAddModal();
    const order=DB.getById('orders',orderId);
    if(order){
      document.getElementById('payClientSelect').value=order.clientId;
      document.getElementById('payOrderSelect').value=orderId;
      document.getElementById('payAmount').value=order.totalPrice||'';
    }
  },

  openEditModal(id) {
    const p=DB.getById('payments',id); if(!p)return; this.editingId=id;
    document.getElementById('payModalTitle').textContent='Edit Payment';
    this._populateClients(); this._populateOrders();
    const f=document.getElementById('payForm');
    f.receiptNo.value=p.receiptNo||''; f.clientId.value=p.clientId||'';
    f.orderId.value=p.orderId||''; f.type.value=p.type||'Payment';
    f.amount.value=p.amount||''; f.method.value=p.method||'';
    f.status.value=p.status||'Paid'; f.paymentDate.value=p.paymentDate||'';
    f.notes.value=p.notes||'';
    App.openModal('payModal');
  },

  _populateClients() {
    const s=document.getElementById('payClientSelect');
    s.innerHTML='<option value="">Select Client</option>'+DB.getAll('clients').map(c=>`<option value="${c.id}">${c.fullName}</option>`).join('');
  },

  _populateOrders() {
    const s=document.getElementById('payOrderSelect');
    s.innerHTML='<option value="">No linked order</option>'+DB.getAll('orders').map(o=>`<option value="${o.id}">${o.clientName||App.getClientName(o.clientId)} — ${o.frameType||'Order'} (${DB.formatCurrency(o.totalPrice)})</option>`).join('');
  },

  savePayment() {
    const f=document.getElementById('payForm');
    const d={receiptNo:f.receiptNo.value.trim(), clientId:f.clientId.value,
      clientName:App.getClientName(f.clientId.value), orderId:f.orderId.value,
      type:f.type.value, amount:f.amount.value, method:f.method.value,
      status:f.status.value, paymentDate:f.paymentDate.value, notes:f.notes.value.trim()};
    if(!d.clientId){App.showToast('Select a client','error');return;}
    if(!d.amount||parseFloat(d.amount)<=0){App.showToast('Enter a valid amount','error');return;}
    if(this.editingId){DB.update('payments',this.editingId,d);App.showToast('Payment updated');}
    else{DB.add('payments',d);App.showToast('Payment recorded');}
    App.closeModal('payModal'); this.render();
  },

  deletePayment(id){if(!confirm('Delete this payment record?'))return;DB.delete('payments',id);App.showToast('Payment deleted','info');this.render();},

  printReceipt(id) {
    const p=DB.getById('payments',id); if(!p)return;
    const company=DB.getCompany();
    const w=window.open('','','width=400,height=600');
    w.document.write(`<html><head><title>Receipt ${p.receiptNo}</title><style>body{font-family:'Segoe UI',sans-serif;padding:20px;max-width:350px;margin:0 auto;color:#222}h2{text-align:center;margin:0;color:#b8922e}hr{border:1px dashed #ccc}.row{display:flex;justify-content:space-between;padding:4px 0}.total{font-size:1.3em;font-weight:bold;border-top:2px solid #b8922e;margin-top:8px;padding-top:8px;color:#b8922e}.center{text-align:center}.logo{font-size:2em;text-align:center}</style></head><body>
    <div class="logo">👓</div>
    <h2>${company.name||'DN Eyewear'}</h2><p class="center" style="font-size:.85em;color:#666">Your Trendy Affordable Optical Boutique<br>${company.address||''}<br>📞 ${company.phone||''}</p><hr>
    <p class="center"><strong>RECEIPT</strong><br>${p.receiptNo}</p><hr>
    <div class="row"><span>Date:</span><span>${App.formatDate(p.paymentDate||p.createdAt)}</span></div>
    <div class="row"><span>Client:</span><span>${p.clientName||''}</span></div>
    <div class="row"><span>Method:</span><span>${p.method||''}</span></div>
    <div class="row"><span>Type:</span><span>${p.type||'Payment'}</span></div>
    <div class="row"><span>Status:</span><span>${p.status||''}</span></div>
    <hr><div class="row total"><span>Amount:</span><span>${DB.formatCurrency(p.amount)}</span></div>
    ${p.notes?'<hr><p style="font-size:.85em">Notes: '+p.notes+'</p>':''}
    <hr><p class="center" style="color:#b8922e">✨ Thank you for choosing DN Eyewear! ✨<br><span style="font-size:.8em;color:#999">WhatsApp: 0740 648 488</span></p>
    <script>window.print();<\/script></body></html>`);
    w.document.close();
  },

  // Send receipt via WhatsApp
  shareReceiptWhatsApp(id) {
    const p = DB.getById('payments', id);
    if (!p) return;
    const client = DB.getById('clients', p.clientId);
    const msg = `🧾 *DN Eyewear — Payment Receipt*\n\n📋 Receipt: ${p.receiptNo}\n📅 Date: ${App.formatDate(p.paymentDate||p.createdAt)}\n👤 Client: ${p.clientName}\n💳 Method: ${p.method||'—'}\n💰 Amount: ${DB.formatCurrency(p.amount)}\n📌 Status: ${p.status}\n\n📍 Kai Plaza, 4th Floor, RM 11, Nairobi CBD\n📞 0740 648 488\n\nThank you for choosing DN Eyewear! 👓✨`;
    const phone = client?.phone || '';
    App.sendWhatsApp(phone, msg);
  }
};
