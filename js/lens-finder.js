/**
 * DN Eyewear — Smart Lens Finder Module
 * Solves the pain point: "hard to sort through the lenses I want"
 * Multi-filter search, prescription matcher, side-by-side comparison
 */
const LensFinder = {
  editingId: null,
  compareList: [],

  render() {
    const lenses = DB.getAll('lenses');
    const c = document.getElementById('page-lens-finder');
    const totalStock = lenses.reduce((s,l)=>s+(parseInt(l.quantity)||0),0);

    c.innerHTML = `
      <div class="page-header">
        <div><h1 class="page-title">🔍 Lens Finder</h1><p class="page-subtitle">${lenses.length} lens options · ${totalStock} units in stock</p></div>
        <div class="header-actions">
          <button class="btn btn-secondary" onclick="LensFinder.clearCompare()">Clear Compare</button>
          <button class="btn btn-primary" onclick="LensFinder.openAddModal()">+ Add Lens</button>
        </div>
      </div>

      <!-- Prescription Matcher -->
      <div class="rx-matcher">
        <h3>💡 Quick Prescription Matcher</h3>
        <p style="font-size:.83rem;color:var(--text-muted);margin-bottom:14px">Enter prescription values to find compatible lenses instantly</p>
        <div class="form-row" style="gap:12px">
          <div class="form-group" style="margin:0"><label>Sphere (SPH)</label><input type="text" id="rxSphere" placeholder="e.g. -2.50" oninput="LensFinder.matchRx()"></div>
          <div class="form-group" style="margin:0"><label>Cylinder (CYL)</label><input type="text" id="rxCylinder" placeholder="e.g. -0.75" oninput="LensFinder.matchRx()"></div>
          <div class="form-group" style="margin:0"><label>Need Type</label>
            <select id="rxNeedType" onchange="LensFinder.matchRx()">
              <option value="">Any</option>
              <option>Single Vision</option><option>Bifocal</option><option>Progressive</option>
              <option>Reading</option><option>Bluelight Filter</option><option>Photochromic</option>
            </select>
          </div>
        </div>
        <div class="rx-result" id="rxResult"></div>
      </div>

      <!-- Filters -->
      <div class="lens-finder-filters">
        <div class="form-group" style="margin:0"><label>Search</label><input type="text" id="lensSearch" placeholder="Name, brand..." oninput="LensFinder.filterLenses()"></div>
        <div class="form-group" style="margin:0"><label>Lens Type</label>
          <select id="lensTypeFilter" onchange="LensFinder.filterLenses()">
            <option value="">All Types</option>
            <option>Single Vision</option><option>Bifocal</option><option>Progressive</option>
            <option>Reading</option><option>Bluelight Filter</option><option>Photochromic</option><option>Sunglasses</option>
          </select>
        </div>
        <div class="form-group" style="margin:0"><label>Coating</label>
          <select id="lensCoatingFilter" onchange="LensFinder.filterLenses()">
            <option value="">All Coatings</option>
            <option>Anti-reflective</option><option>Blue-light filter</option><option>Anti-scratch</option>
            <option>UV Protection</option><option>Hydrophobic</option><option>Multi-coat</option>
          </select>
        </div>
        <div class="form-group" style="margin:0"><label>Index</label>
          <select id="lensIndexFilter" onchange="LensFinder.filterLenses()">
            <option value="">All</option><option>1.50</option><option>1.56</option><option>1.61</option><option>1.67</option><option>1.74</option>
          </select>
        </div>
        <div class="form-group" style="margin:0"><label>Max Price (KES)</label><input type="number" id="lensMaxPrice" placeholder="No limit" oninput="LensFinder.filterLenses()"></div>
        <div class="form-group" style="margin:0"><label>Sort By</label>
          <select id="lensSortBy" onchange="LensFinder.filterLenses()">
            <option value="name">Name</option><option value="price-low">Price: Low→High</option>
            <option value="price-high">Price: High→Low</option><option value="type">Type</option>
          </select>
        </div>
      </div>

      <!-- Lens Grid -->
      <div class="lens-grid" id="lensGrid">${this._renderCards(lenses)}</div>

      <!-- Comparison Panel -->
      <div class="lens-comparison-panel" id="comparisonPanel" style="display:none"></div>
    `;
  },

  _renderCards(lenses) {
    if (!lenses.length) return '<div class="empty-state"><h3>No lenses found</h3><p>Add your first lens to the inventory or adjust your filters</p></div>';
    return lenses.map(l => {
      const inCompare = this.compareList.includes(l.id);
      const qty = parseInt(l.quantity) || 0;
      const stockClass = qty <= 0 ? 'out-of-stock' : qty <= 3 ? 'low-stock' : 'in-stock';
      const stockLabel = qty <= 0 ? 'Out of Stock' : qty <= 3 ? 'Low Stock' : 'In Stock';
      return `
      <div class="lens-card ${inCompare ? 'selected' : ''}" id="lens-${l.id}">
        <div class="lens-card-header">
          <div><h4>${l.name||'Unnamed Lens'}</h4><div class="lens-brand">${l.brand||'Generic'}</div></div>
          <span class="lens-type-badge">${l.type||'—'}</span>
        </div>
        <div class="lens-card-details">
          <div class="lens-detail-row"><span class="lens-detail-label">Index</span><span class="lens-detail-value">${l.index||'—'}</span></div>
          <div class="lens-detail-row"><span class="lens-detail-label">Coating</span><span class="lens-detail-value">${l.coating||'None'}</span></div>
          <div class="lens-detail-row"><span class="lens-detail-label">Material</span><span class="lens-detail-value">${l.material||'—'}</span></div>
          <div class="lens-detail-row"><span class="lens-detail-label">Sphere Range</span><span class="lens-detail-value">${l.sphereRange||'—'}</span></div>
          <div class="lens-detail-row"><span class="lens-detail-label">Stock</span><span class="lens-detail-value"><span class="badge badge-${stockClass}">${stockLabel}</span> (${qty})</span></div>
        </div>
        <div class="lens-card-price">
          <span class="lens-price">${DB.formatCurrency(l.price)}</span>
          <div style="display:flex;gap:6px">
            <button class="lens-compare-btn ${inCompare?'active':''}" onclick="LensFinder.toggleCompare('${l.id}')">${inCompare?'✓ Comparing':'Compare'}</button>
            <button class="btn-icon" onclick="LensFinder.openEditModal('${l.id}')" title="Edit">✏️</button>
            <button class="btn-icon btn-icon-danger" onclick="LensFinder.deleteLens('${l.id}')" title="Delete">🗑️</button>
          </div>
        </div>
      </div>`;
    }).join('');
  },

  filterLenses() {
    let lenses = DB.getAll('lenses');
    const q = (document.getElementById('lensSearch').value||'').toLowerCase();
    const type = document.getElementById('lensTypeFilter').value;
    const coating = document.getElementById('lensCoatingFilter').value;
    const index = document.getElementById('lensIndexFilter').value;
    const maxPrice = parseFloat(document.getElementById('lensMaxPrice').value) || Infinity;
    const sortBy = document.getElementById('lensSortBy').value;

    if (q) lenses = lenses.filter(l => [l.name,l.brand,l.type,l.coating].some(v => v && v.toLowerCase().includes(q)));
    if (type) lenses = lenses.filter(l => l.type === type);
    if (coating) lenses = lenses.filter(l => l.coating === coating);
    if (index) lenses = lenses.filter(l => l.index === index);
    if (maxPrice < Infinity) lenses = lenses.filter(l => (parseFloat(l.price)||0) <= maxPrice);

    // Sort
    switch(sortBy) {
      case 'price-low': lenses.sort((a,b)=>(parseFloat(a.price)||0)-(parseFloat(b.price)||0)); break;
      case 'price-high': lenses.sort((a,b)=>(parseFloat(b.price)||0)-(parseFloat(a.price)||0)); break;
      case 'type': lenses.sort((a,b)=>(a.type||'').localeCompare(b.type||'')); break;
      default: lenses.sort((a,b)=>(a.name||'').localeCompare(b.name||'')); break;
    }

    document.getElementById('lensGrid').innerHTML = this._renderCards(lenses);
  },

  // ── Prescription Matcher ────────────────────────────
  matchRx() {
    const sph = parseFloat(document.getElementById('rxSphere').value) || 0;
    const cyl = parseFloat(document.getElementById('rxCylinder').value) || 0;
    const needType = document.getElementById('rxNeedType').value;
    const resultEl = document.getElementById('rxResult');
    const lenses = DB.getAll('lenses');

    if (!sph && !cyl && !needType) {
      resultEl.classList.remove('visible');
      return;
    }

    // Determine recommendation
    let recommendation = '';
    const absSph = Math.abs(sph);

    if (absSph <= 2 && Math.abs(cyl) <= 1) {
      recommendation = 'Standard index (1.50-1.56) lenses recommended. ';
    } else if (absSph <= 4) {
      recommendation = 'Mid-index (1.56-1.61) lenses recommended for thinner profile. ';
    } else if (absSph <= 6) {
      recommendation = 'High-index (1.61-1.67) lenses strongly recommended. ';
    } else {
      recommendation = 'Ultra high-index (1.67-1.74) lenses required for comfortable wear. ';
    }

    if (absSph > 0 && sph > 0) recommendation += 'Farsighted prescription. ';
    else if (absSph > 0) recommendation += 'Nearsighted prescription. ';
    if (Math.abs(cyl) > 0) recommendation += 'Astigmatism correction needed. ';

    // Filter compatible lenses
    let compatible = lenses;
    if (needType) compatible = compatible.filter(l => l.type === needType);

    // Check sphere range compatibility
    compatible = compatible.filter(l => {
      if (!l.sphereRange) return true;
      const match = l.sphereRange.match(/([-+]?\d+\.?\d*)\s*to\s*([-+]?\d+\.?\d*)/);
      if (!match) return true;
      const min = parseFloat(match[1]), max = parseFloat(match[2]);
      return sph >= min && sph <= max;
    });

    resultEl.innerHTML = `<strong>💡 ${recommendation}</strong><br>
      <span style="color:var(--text-primary)">${compatible.length} compatible lens(es) found in inventory.${compatible.length > 0 ? ' Matching: ' + compatible.map(l => `<strong>${l.name}</strong> (${DB.formatCurrency(l.price)})`).join(', ') : ''}</span>`;
    resultEl.classList.add('visible');
  },

  // ── Compare ─────────────────────────────────────────
  toggleCompare(id) {
    const idx = this.compareList.indexOf(id);
    if (idx > -1) {
      this.compareList.splice(idx, 1);
    } else {
      if (this.compareList.length >= 3) {
        App.showToast('Maximum 3 lenses for comparison', 'error');
        return;
      }
      this.compareList.push(id);
    }
    this.filterLenses();
    this._renderCompare();
  },

  clearCompare() {
    this.compareList = [];
    this.filterLenses();
    const panel = document.getElementById('comparisonPanel');
    if (panel) panel.style.display = 'none';
  },

  _renderCompare() {
    const panel = document.getElementById('comparisonPanel');
    if (!panel) return;
    if (this.compareList.length < 2) {
      panel.style.display = 'none';
      return;
    }
    const lenses = this.compareList.map(id => DB.getById('lenses', id)).filter(Boolean);
    const fields = [
      ['Type','type'],['Brand','brand'],['Index','index'],['Coating','coating'],
      ['Material','material'],['Sphere Range','sphereRange'],['Price','price'],['Stock','quantity']
    ];
    panel.style.display = 'block';
    panel.innerHTML = `<h3>📊 Side-by-Side Comparison (${lenses.length} lenses)</h3>
      <table class="comparison-table"><thead><tr><th>Feature</th>${lenses.map(l=>`<th>${l.name}</th>`).join('')}</tr></thead>
      <tbody>${fields.map(([label,key])=>`<tr><td><strong>${label}</strong></td>${lenses.map(l=>`<td>${key==='price'?DB.formatCurrency(l[key]):(l[key]||'—')}</td>`).join('')}</tr>`).join('')}
      </tbody></table>`;
  },

  // ── CRUD ────────────────────────────────────────────
  openAddModal() {
    this.editingId = null;
    document.getElementById('lensModalTitle').textContent = 'Add Lens';
    document.getElementById('lensForm').reset();
    App.openModal('lensModal');
  },

  openEditModal(id) {
    const l = DB.getById('lenses', id);
    if (!l) return;
    this.editingId = id;
    document.getElementById('lensModalTitle').textContent = 'Edit Lens';
    const fm = document.getElementById('lensForm');
    fm.name.value = l.name||''; fm.brand.value = l.brand||''; fm.type.value = l.type||'';
    fm.index.value = l.index||''; fm.coating.value = l.coating||''; fm.material.value = l.material||'';
    fm.sphereRange.value = l.sphereRange||''; fm.cylinderRange.value = l.cylinderRange||'';
    fm.price.value = l.price||''; fm.quantity.value = l.quantity||'';
    fm.notes.value = l.notes||'';
    App.openModal('lensModal');
  },

  saveLens() {
    const fm = document.getElementById('lensForm');
    const d = {
      name: fm.name.value.trim(), brand: fm.brand.value.trim(), type: fm.type.value,
      index: fm.index.value, coating: fm.coating.value, material: fm.material.value,
      sphereRange: fm.sphereRange.value.trim(), cylinderRange: fm.cylinderRange.value.trim(),
      price: fm.price.value, quantity: fm.quantity.value, notes: fm.notes.value.trim()
    };
    if (!d.name) { App.showToast('Lens name is required', 'error'); return; }
    if (this.editingId) { DB.update('lenses', this.editingId, d); App.showToast('Lens updated'); }
    else { DB.add('lenses', d); App.showToast('Lens added to inventory'); }
    App.closeModal('lensModal');
    this.render();
  },

  deleteLens(id) {
    if (!confirm('Delete this lens?')) return;
    DB.delete('lenses', id);
    this.compareList = this.compareList.filter(i => i !== id);
    App.showToast('Lens deleted', 'info');
    this.render();
  }
};
