/**
 * OpticalHMS Dashboard Module
 */
const Dashboard = {
  chart: null,
  revenueChart: null,

  render() {
    const stats = DB.getStats();
    const company = DB.getCompany();
    const container = document.getElementById('page-dashboard');
    container.innerHTML = this._buildHTML(stats, company);
    this._initCharts();
  },

  _buildHTML(stats, company) {
    const cur = company.currency || '$';
    return `
      <div class="page-header">
        <div><h1 class="page-title">Dashboard</h1><p class="page-subtitle">Welcome back — here's your overview</p></div>
        <div class="header-actions">
          <button class="btn btn-primary" onclick="App.navigate('clients'); setTimeout(()=>Clients.openAddModal(),100)">+ New Client</button>
          <button class="btn btn-secondary" onclick="App.navigate('appointments'); setTimeout(()=>Appointments.openAddModal(),100)">+ Appointment</button>
        </div>
      </div>
      <div class="stats-grid">
        ${this._statCard('Total Clients', stats.totalClients, 'clients-icon', "App.navigate('clients')")}
        ${this._statCard("Today's Appts", stats.todayAppointments, 'appts-icon', "App.navigate('appointments')")}
        ${this._statCard('Pending Orders', stats.pendingOrders, 'orders-icon', "App.navigate('orders')")}
        ${this._statCard('Revenue', cur+' '+stats.totalRevenue.toLocaleString(), 'revenue-icon')}
      </div>
      <div class="charts-grid">
        <div class="card chart-card"><div class="card-header"><h3>Monthly Visits</h3></div><div class="card-body"><canvas id="visitsChart" height="260"></canvas></div></div>
        <div class="card chart-card"><div class="card-header"><h3>Revenue Trend</h3></div><div class="card-body"><canvas id="revenueChart" height="260"></canvas></div></div>
      </div>
      <div class="dashboard-bottom-grid">
        <div class="card"><div class="card-header"><h3>Today's Appointments</h3><button class="btn btn-sm btn-ghost" onclick="App.navigate('appointments')">View All</button></div><div class="card-body">${this._renderTodayAppts(stats.todayApptsList)}</div></div>
        <div class="card"><div class="card-header"><h3>Recent Activity</h3></div><div class="card-body">${this._renderActivity()}</div></div>
      </div>`;
  },

  _statCard(label, value, iconClass, onclick) {
    return `<div class="stat-card" ${onclick?'onclick="'+onclick+'"':''}>
      <div class="stat-icon ${iconClass}"><svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg></div>
      <div class="stat-content"><span class="stat-value">${value}</span><span class="stat-label">${label}</span></div></div>`;
  },

  _renderTodayAppts(appts) {
    if (!appts||appts.length===0) return '<div class="empty-state-mini"><p>No appointments today</p></div>';
    return '<div class="appt-list">'+appts.map(a=>`
      <div class="appt-item"><div class="appt-time">${a.time||'—'}</div><div class="appt-info"><span class="appt-name">${a.clientName||App.getClientName(a.clientId)}</span><span class="appt-type">${a.type||'General'}</span></div><span class="badge badge-${(a.status||'scheduled').toLowerCase()}">${a.status||'Scheduled'}</span></div>`).join('')+'</div>';
  },

  _renderActivity() {
    const acts = DB.getActivities(8);
    if (!acts.length) return '<div class="empty-state-mini"><p>No recent activity</p></div>';
    const colors = {added:'#00d4aa',updated:'#fbbf24',deleted:'#ef4444'};
    return '<div class="activity-list">'+acts.map(a=>`
      <div class="activity-item"><div class="activity-dot" style="background:${colors[a.action]||'#00d4aa'}"></div><div class="activity-content"><span class="activity-text"><strong>${a.label}</strong> ${a.action}${a.name?': '+a.name:''}</span><span class="activity-time">${App.timeAgo(a.timestamp)}</span></div></div>`).join('')+'</div>';
  },

  _initCharts() {
    const appointments = DB.getAll('appointments');
    const orders = DB.getAll('orders');
    const labels=[], vData=[], rData=[];
    for(let i=5;i>=0;i--){const d=new Date();d.setMonth(d.getMonth()-i);const ym=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;labels.push(d.toLocaleString('default',{month:'short'}));vData.push(appointments.filter(a=>a.date&&a.date.startsWith(ym)).length);rData.push(orders.filter(o=>o.createdAt&&o.createdAt.startsWith(ym)&&o.status!=='Cancelled').reduce((s,o)=>s+(parseFloat(o.totalPrice)||0),0));}
    const opts={responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{backgroundColor:'rgba(15,23,42,0.9)',titleColor:'#e2e8f0',bodyColor:'#e2e8f0',borderColor:'rgba(0,212,170,0.3)',borderWidth:1,cornerRadius:8,padding:12}},scales:{x:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#94a3b8'}},y:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#94a3b8'},beginAtZero:true}}};
    const vc=document.getElementById('visitsChart');
    if(vc){if(this.chart)this.chart.destroy();this.chart=new Chart(vc,{type:'bar',data:{labels,datasets:[{data:vData,backgroundColor:'rgba(0,212,170,0.5)',borderColor:'#00d4aa',borderWidth:2,borderRadius:8,borderSkipped:false}]},options:opts});}
    const rc=document.getElementById('revenueChart');
    if(rc){if(this.revenueChart)this.revenueChart.destroy();this.revenueChart=new Chart(rc,{type:'line',data:{labels,datasets:[{data:rData,borderColor:'#00b4d8',backgroundColor:'rgba(0,180,216,0.1)',borderWidth:3,fill:true,tension:0.4,pointBackgroundColor:'#00b4d8',pointBorderColor:'#0f172a',pointBorderWidth:3,pointRadius:5}]},options:opts});}
  }
};
