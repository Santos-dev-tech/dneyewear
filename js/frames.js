/**
 * DN Eyewear — Frames Inventory Module
 * Updated with DN Eyewear categories (Kids/Ladies/Mens), KES currency
 */
const Frames = {
  editingId: null,

  render() {
    const frames = DB.getAll('frames');
    const c = document.getElementById('page-frames');
    const totalValue = frames.reduce((s,f)=>s+(parseFloat(f.price)||0)*(parseInt(f.quantity)||0),0);
    const totalStock = frames.reduce((s,f)=>s+(parseInt(f.quantity)||0),0);
    const lowStock = frames.filter(f=>(parseInt(f.quantity)||0)<=parseInt(f.reorderLevel||3));
    c.innerHTML = `
      <div class="page-header"><div><h1 class="page-title">Frame Inventory</h1><p class="page-subtitle">${frames.length} products · ${totalStock} units in stock</p></div>
        <div class="header-actions"><button class="btn btn-primary" onclick="Frames.openAddModal()">+ Add Frame</button></div></div>
      ${lowStock.length?'<div class="alert-banner alert-warning">⚠️ <strong>'+lowStock.length+' frame(s)</strong> below reorder level: '+lowStock.map(f=>f.brand+' '+f.model).join(', ')+'</div>':''}
      <div class="stats-grid" style="margin-bottom:20px">
        <div class="stat-card"><div class="stat-icon orders-icon"><svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="10" rx="2"/><path d="M7 7V5a2 2 0 012-2h6a2 2 0 012 2v2"/></svg></div><div class="stat-content"><span class="stat-value">${frames.length}</span><span class="stat-label">Frame Models</span></div></div>
        <div class="stat-card"><div class="stat-icon clients-icon"><svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><path d="M3 6h18"/></svg></div><div class="stat-content"><span class="stat-value">${totalStock}</span><span class="stat-label">Total Units</span></div></div>
        <div class="stat-card"><div class="stat-icon revenue-icon"><svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg></div><div class="stat-content"><span class="stat-value">${DB.formatCurrency(totalValue)}</span><span class="stat-label">Inventory Value</span></div></div>
        <div class="stat-card"><div class="stat-icon appts-icon" style="${lowStock.length?'background:rgba(239,68,68,0.12);color:#ef4444':''}"><svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg></div><div class="stat-content"><span class="stat-value">${lowStock.length}</span><span class="stat-label">Low Stock</span></div></div>
      </div>
      <div class="card"><div class="card-header">
        <div class="table-search"><input type="text" id="frameSearch" placeholder="Search by brand, model, SKU..." oninput="Frames.filterList()"></div>
        <div class="filter-group" style="display:flex;gap:8px">
          <select id="frameCategoryFilter" onchange="Frames.filterList()"><option value="">All Categories</option><option>Full Rim</option><option>Half Rim</option><option>Rimless</option><option>Aviator</option><option>Cat Eye</option><option>Round</option><option>Square</option><option>Rectangle</option><option>Sport</option><option>Kids</option><option>Flexi</option></select>
          <select id="frameTargetFilter" onchange="Frames.filterList()"><option value="">All Targets</option><option>Ladies</option><option>Mens</option><option>Kids</option><option>Unisex</option></select>
        </div>
      </div>
        <div class="card-body no-pad"><div id="framesTableWrap">${this._table(frames)}</div></div></div>`;
  },

  _table(frames) {
    if (!frames.length) return '<div class="empty-state"><h3>No frames in inventory</h3><p>Add your first frame to start tracking</p></div>';
    return `<table class="data-table"><thead><tr><th>Brand</th><th>Model</th><th>SKU</th><th>Category</th><th>Target</th><th>Color</th><th>Price</th><th>Qty</th><th>Status</th><th>Actions</th></tr></thead><tbody>${frames.map(f=>{
      const qty=parseInt(f.quantity)||0; const rl=parseInt(f.reorderLevel||3);
      const status=qty<=0?'out-of-stock':qty<=rl?'low-stock':'in-stock';
      const statusLabel=qty<=0?'Out of Stock':qty<=rl?'Low Stock':'In Stock';
      return `<tr>
      <td><strong>${f.brand||'—'}</strong></td><td>${f.model||'—'}</td><td><code>${f.sku||'—'}</code></td>
      <td>${f.category||'—'}</td><td>${f.target||'—'}</td><td>${f.color||'—'}</td>
      <td>${DB.formatCurrency(f.price)}</td><td><strong>${qty}</strong></td>
      <td><span class="badge badge-${status}">${statusLabel}</span></td>
      <td><div class="action-btns">
        <button class="btn-icon" onclick="Frames.adjustStock('${f.id}',1)" title="Add Stock">➕</button>
        <button class="btn-icon" onclick="Frames.adjustStock('${f.id}',-1)" title="Remove Stock">➖</button>
        <button class="btn-icon" onclick="Frames.openEditModal('${f.id}')" title="Edit">✏️</button>
        <button class="btn-icon btn-icon-danger" onclick="Frames.deleteFrame('${f.id}')" title="Delete">🗑️</button>
      </div></td></tr>`;}).join('')}</tbody></table>`;
  },

  filterList() {
    const q=(document.getElementById('frameSearch').value||'').toLowerCase();
    const cat=document.getElementById('frameCategoryFilter').value;
    const target=document.getElementById('frameTargetFilter')?.value||'';
    let frames=DB.getAll('frames');
    if(q) frames=frames.filter(f=>[f.brand,f.model,f.sku,f.color].some(v=>v&&v.toLowerCase().includes(q)));
    if(cat) frames=frames.filter(f=>f.category===cat);
    if(target) frames=frames.filter(f=>f.target===target);
    document.getElementById('framesTableWrap').innerHTML=this._table(frames);
  },

  openAddModal() { this.editingId=null; document.getElementById('frameModalTitle').textContent='Add Frame'; document.getElementById('frameForm').reset(); App.openModal('frameModal'); },

  openEditModal(id) {
    const f=DB.getById('frames',id); if(!f)return; this.editingId=id;
    document.getElementById('frameModalTitle').textContent='Edit Frame';
    const fm=document.getElementById('frameForm');
    fm.brand.value=f.brand||''; fm.model.value=f.model||''; fm.sku.value=f.sku||'';
    fm.category.value=f.category||''; fm.target.value=f.target||'';
    fm.color.value=f.color||''; fm.material.value=f.material||'';
    fm.size.value=f.size||''; fm.price.value=f.price||''; fm.costPrice.value=f.costPrice||'';
    fm.quantity.value=f.quantity||''; fm.reorderLevel.value=f.reorderLevel||''; fm.supplier.value=f.supplier||'';
    fm.notes.value=f.notes||'';
    App.openModal('frameModal');
  },

  saveFrame() {
    const fm=document.getElementById('frameForm');
    const d={brand:fm.brand.value.trim(),model:fm.model.value.trim(),sku:fm.sku.value.trim(),
      category:fm.category.value,target:fm.target.value,color:fm.color.value.trim(),material:fm.material.value,
      size:fm.size.value.trim(),price:fm.price.value,costPrice:fm.costPrice.value,
      quantity:fm.quantity.value,reorderLevel:fm.reorderLevel.value,supplier:fm.supplier.value.trim(),
      notes:fm.notes.value.trim()};
    if(!d.brand||!d.model){App.showToast('Brand and model are required','error');return;}
    if(this.editingId){DB.update('frames',this.editingId,d);App.showToast('Frame updated');}
    else{DB.add('frames',d);App.showToast('Frame added to inventory');}
    App.closeModal('frameModal'); this.render();
  },

  adjustStock(id,delta) {
    const f=DB.getById('frames',id); if(!f)return;
    const newQty=Math.max(0,(parseInt(f.quantity)||0)+delta);
    DB.update('frames',id,{quantity:newQty.toString()});
    App.showToast(`Stock ${delta>0?'increased':'decreased'} to ${newQty}`,'info');
    this.render();
  },

  deleteFrame(id){if(!confirm('Delete this frame?'))return;DB.delete('frames',id);App.showToast('Frame deleted','info');this.render();}
};
