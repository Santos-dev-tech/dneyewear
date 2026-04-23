/**
 * OpticalHMS Settings Module
 */
const Settings = {
  render() {
    const company = DB.getCompany();
    const c = document.getElementById('page-settings');
    c.innerHTML = `
      <div class="page-header"><div><h1 class="page-title">Settings</h1><p class="page-subtitle">Company profile & data management</p></div></div>
      <div class="settings-grid">
        <div class="card">
          <div class="card-header"><h3>Company Profile</h3></div>
          <div class="card-body">
            <form id="companyForm" onsubmit="event.preventDefault();Settings.saveCompany()">
              <div class="form-group"><label>Company Name</label><input type="text" name="name" value="${company.name||''}" placeholder="Your company name"></div>
              <div class="form-group"><label>Address</label><input type="text" name="address" value="${company.address||''}" placeholder="Business address"></div>
              <div class="form-row">
                <div class="form-group"><label>Phone</label><input type="text" name="phone" value="${company.phone||''}" placeholder="Phone number"></div>
                <div class="form-group"><label>Email</label><input type="email" name="email" value="${company.email||''}" placeholder="Email address"></div>
              </div>
              <div class="form-group"><label>Currency Symbol</label><input type="text" name="currency" value="${company.currency||'$'}" placeholder="$" style="width:100px"></div>
              <button type="submit" class="btn btn-primary">Save Changes</button>
            </form>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h3>Data Management</h3></div>
          <div class="card-body">
            <div class="settings-actions">
              <div class="setting-item"><div><h4>Export Data</h4><p>Download all your data as a JSON backup file</p></div><button class="btn btn-secondary" onclick="Settings.exportData()">Export JSON</button></div>
              <div class="setting-item"><div><h4>Import Data</h4><p>Restore data from a previously exported JSON file</p></div><input type="file" id="importFile" accept=".json" style="display:none" onchange="Settings.importData(event)"><button class="btn btn-secondary" onclick="document.getElementById('importFile').click()">Import JSON</button></div>
              <div class="setting-item danger"><div><h4>Clear All Data</h4><p>Permanently delete all records. This cannot be undone.</p></div><button class="btn btn-danger" onclick="Settings.clearData()">Clear Everything</button></div>
              <div class="setting-item"><div><h4>Load Sample Data</h4><p>Populate the system with demo data for testing</p></div><button class="btn btn-secondary" onclick="Settings.loadSampleData()">Load Samples</button></div>
            </div>
          </div>
        </div>
      </div>`;
  },

  saveCompany() {
    const f = document.getElementById('companyForm');
    DB.saveCompany({ name:f.name.value.trim(), address:f.address.value.trim(), phone:f.phone.value.trim(), email:f.email.value.trim(), currency:f.currency.value.trim()||'$' });
    App.updateCompanyName();
    App.showToast('Company settings saved');
  },

  exportData() {
    const data = DB.exportAll();
    const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download=`optical-hms-backup-${new Date().toISOString().split('T')[0]}.json`; a.click();
    URL.revokeObjectURL(url);
    App.showToast('Data exported successfully');
  },

  importData(event) {
    const file = event.target.files[0]; if(!file)return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if(!confirm('This will merge imported data with existing data. Continue?'))return;
        DB.importAll(data);
        App.showToast('Data imported successfully');
        App.updateCompanyName();
        this.render();
      } catch { App.showToast('Invalid JSON file','error'); }
    };
    reader.readAsText(file);
    event.target.value = '';
  },

  clearData() {
    if(!confirm('⚠️ DELETE ALL DATA? This cannot be undone!'))return;
    if(!confirm('Are you absolutely sure?'))return;
    DB.clearAll();
    App.showToast('All data cleared','info');
    App.updateCompanyName();
    App.navigate('dashboard');
  },

  loadSampleData() {
    if(DB.getAll('clients').length>0 && !confirm('This will add sample data alongside existing data. Continue?'))return;
    const clients = [
      {fullName:'Sarah Johnson',phone:'+1-555-0101',email:'sarah.j@email.com',dob:'1985-03-15',gender:'Female',nationalId:'NID001',address:'123 Oak Street, Springfield'},
      {fullName:'Michael Chen',phone:'+1-555-0102',email:'m.chen@email.com',dob:'1990-07-22',gender:'Male',nationalId:'NID002',address:'456 Maple Ave, Riverside'},
      {fullName:'Emily Rodriguez',phone:'+1-555-0103',email:'emily.r@email.com',dob:'1978-11-08',gender:'Female',nationalId:'NID003',address:'789 Pine Blvd, Lakewood'},
      {fullName:'James Wilson',phone:'+1-555-0104',email:'j.wilson@email.com',dob:'1995-01-30',gender:'Male',nationalId:'NID004',address:'321 Elm Court, Oakville'},
      {fullName:'Amara Okafor',phone:'+1-555-0105',email:'amara.o@email.com',dob:'1988-06-12',gender:'Female',nationalId:'NID005',address:'654 Cedar Lane, Brookside'}
    ];
    const savedClients = clients.map(c=>DB.add('clients',c));
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now()-86400000).toISOString().split('T')[0];

    DB.add('examinations',{clientId:savedClients[0].id,clientName:savedClients[0].fullName,examDate:yesterday,odSphere:'-2.50',odCylinder:'-0.75',odAxis:'180',odVA:'20/20',osSphere:'-2.25',osCylinder:'-0.50',osAxis:'175',osVA:'20/20',pd:'63',nearAdd:'+1.00',notes:'Mild myopia with astigmatism'});
    DB.add('examinations',{clientId:savedClients[1].id,clientName:savedClients[1].fullName,examDate:today,odSphere:'-4.00',odCylinder:'-1.25',odAxis:'90',odVA:'20/25',osSphere:'-3.75',osCylinder:'-1.00',osAxis:'85',osVA:'20/25',pd:'65',nearAdd:'',notes:'Progressive myopia — recommend follow-up in 6 months'});

    DB.add('appointments',{clientId:savedClients[0].id,clientName:savedClients[0].fullName,date:today,time:'09:00',type:'Eye Exam',status:'Completed'});
    DB.add('appointments',{clientId:savedClients[2].id,clientName:savedClients[2].fullName,date:today,time:'10:30',type:'Follow-up',status:'Scheduled'});
    DB.add('appointments',{clientId:savedClients[3].id,clientName:savedClients[3].fullName,date:today,time:'14:00',type:'Fitting',status:'Scheduled'});

    const o1=DB.add('orders',{clientId:savedClients[0].id,clientName:savedClients[0].fullName,frameType:'Ray-Ban RB5154',lensType:'Progressive',coating:'Anti-reflective',tint:'Clear',totalPrice:'450',status:'Processing'});
    const o2=DB.add('orders',{clientId:savedClients[1].id,clientName:savedClients[1].fullName,frameType:'Oakley OX8046',lensType:'Single Vision',coating:'Blue-light filter',tint:'Clear',totalPrice:'320',status:'Pending'});
    const o3=DB.add('orders',{clientId:savedClients[4].id,clientName:savedClients[4].fullName,frameType:'Tom Ford TF5401',lensType:'Bifocal',coating:'Anti-scratch',tint:'Light gray',totalPrice:'580',status:'Ready'});

    // Sample Frames
    DB.add('frames',{brand:'Ray-Ban',model:'RB5154',sku:'RB-5154-BLK',category:'Full Rim',color:'Black/Gold',material:'Acetate',size:'51-21-145',price:'180',costPrice:'85',quantity:'12',reorderLevel:'5',supplier:'Luxottica'});
    DB.add('frames',{brand:'Oakley',model:'OX8046',sku:'OAK-8046-GRY',category:'Sport',color:'Satin Grey',material:'TR-90',size:'54-18-140',price:'150',costPrice:'70',quantity:'8',reorderLevel:'4',supplier:'Luxottica'});
    DB.add('frames',{brand:'Tom Ford',model:'TF5401',sku:'TF-5401-HAV',category:'Full Rim',color:'Dark Havana',material:'Acetate',size:'53-18-145',price:'320',costPrice:'150',quantity:'3',reorderLevel:'3',supplier:'Marcolin'});
    DB.add('frames',{brand:'Prada',model:'VPR 10Y',sku:'PR-10Y-BLU',category:'Cat Eye',color:'Blue Crystal',material:'Acetate',size:'52-17-140',price:'280',costPrice:'130',quantity:'6',reorderLevel:'3',supplier:'Luxottica'});
    DB.add('frames',{brand:'Nike',model:'7130',sku:'NK-7130-RED',category:'Sport',color:'Matte Red',material:'TR-90',size:'55-14-140',price:'120',costPrice:'55',quantity:'2',reorderLevel:'5',supplier:'Marchon'});
    DB.add('frames',{brand:'Gucci',model:'GG0027O',sku:'GC-0027-TRT',category:'Round',color:'Tortoise',material:'Acetate',size:'50-22-145',price:'350',costPrice:'165',quantity:'0',reorderLevel:'2',supplier:'Kering Eyewear'});

    // Sample Payments
    DB.add('payments',{receiptNo:'RCP-001',clientId:savedClients[0].id,clientName:savedClients[0].fullName,orderId:o1.id,type:'Payment',amount:'225',method:'Card',status:'Partial',paymentDate:yesterday,notes:'50% deposit'});
    DB.add('payments',{receiptNo:'RCP-002',clientId:savedClients[4].id,clientName:savedClients[4].fullName,orderId:o3.id,type:'Payment',amount:'580',method:'Cash',status:'Paid',paymentDate:today,notes:'Full payment'});
    DB.add('payments',{receiptNo:'RCP-003',clientId:savedClients[1].id,clientName:savedClients[1].fullName,orderId:o2.id,type:'Payment',amount:'100',method:'Mobile Money',status:'Partial',paymentDate:today,notes:'Initial deposit'});

    App.showToast('Sample data loaded!');
    App.navigate('dashboard');
  }
};
