/**
 * DN Eyewear — Settings Module
 * Kenyan sample data with realistic DN Eyewear inventory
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
              <div class="form-row">
                <div class="form-group"><label>Currency</label><input type="text" name="currency" value="${company.currency||'KES'}" placeholder="KES" style="width:100px"></div>
                <div class="form-group"><label>WhatsApp Number</label><input type="text" name="whatsapp" value="${company.whatsapp||''}" placeholder="254XXXXXXXXX"></div>
              </div>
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
              <div class="setting-item"><div><h4>Load Demo Data</h4><p>Populate with DN Eyewear sample data for testing</p></div><button class="btn btn-primary" onclick="Settings.loadSampleData()">🎯 Load DN Eyewear Demo</button></div>
            </div>
          </div>
        </div>
      </div>`;
  },

  saveCompany() {
    const f = document.getElementById('companyForm');
    DB.saveCompany({ name:f.name.value.trim(), address:f.address.value.trim(), phone:f.phone.value.trim(), email:f.email.value.trim(), currency:f.currency.value.trim()||'KES', whatsapp:f.whatsapp.value.trim() });
    App.updateCompanyName();
    App.showToast('Company settings saved');
  },

  exportData() {
    const data = DB.exportAll();
    const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download=`dn-eyewear-backup-${new Date().toISOString().split('T')[0]}.json`; a.click();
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

    // ── Kenyan Clients ──
    const clients = [
      {fullName:'Wanjiku Kamau',phone:'+254 722 345 678',email:'wanjiku.k@gmail.com',dob:'1990-04-15',gender:'Female',nationalId:'32456789',address:'Westlands, Nairobi'},
      {fullName:'Brian Ochieng',phone:'+254 710 987 654',email:'brian.o@yahoo.com',dob:'1985-08-22',gender:'Male',nationalId:'28734561',address:'Kilimani, Nairobi'},
      {fullName:'Amina Hassan',phone:'+254 733 456 123',email:'amina.h@outlook.com',dob:'1992-01-10',gender:'Female',nationalId:'34567890',address:'Eastleigh, Nairobi'},
      {fullName:'James Mwangi',phone:'+254 700 234 567',email:'j.mwangi@gmail.com',dob:'1978-11-30',gender:'Male',nationalId:'21345678',address:'Ruiru, Kiambu'},
      {fullName:'Grace Wambui',phone:'+254 745 678 901',email:'grace.w@email.com',dob:'1995-06-18',gender:'Female',nationalId:'36789012',address:'Thika Road, Nairobi'},
      {fullName:'Kevin Njoroge',phone:'+254 711 321 654',email:'kevin.n@gmail.com',dob:'2015-03-25',gender:'Male',nationalId:'',address:'Kasarani, Nairobi',notes:'Minor — parent: Anne Njoroge +254 722 111 222'},
      {fullName:'Faith Akinyi',phone:'+254 798 765 432',email:'faith.a@email.com',dob:'2016-09-12',gender:'Female',nationalId:'',address:'Umoja, Nairobi',notes:'Minor — parent: Peter Akinyi +254 700 333 444'}
    ];
    const savedClients = clients.map(c=>DB.add('clients',c));
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now()-86400000).toISOString().split('T')[0];

    // ── Eye Examinations ──
    DB.add('examinations',{clientId:savedClients[0].id,clientName:savedClients[0].fullName,examDate:yesterday,odSphere:'-1.75',odCylinder:'-0.50',odAxis:'180',odVA:'20/20',osSphere:'-2.00',osCylinder:'-0.75',osAxis:'175',osVA:'20/20',pd:'62',nearAdd:'',notes:'Mild myopia — recommended bluelight filter for screen work'});
    DB.add('examinations',{clientId:savedClients[1].id,clientName:savedClients[1].fullName,examDate:today,odSphere:'-3.50',odCylinder:'-1.00',odAxis:'90',odVA:'20/25',osSphere:'-3.25',osCylinder:'-0.75',osAxis:'85',osVA:'20/25',pd:'65',nearAdd:'',notes:'Progressive myopia — recommend follow-up in 6 months'});
    DB.add('examinations',{clientId:savedClients[3].id,clientName:savedClients[3].fullName,examDate:yesterday,odSphere:'+1.50',odCylinder:'',odAxis:'',odVA:'20/30',osSphere:'+1.75',osCylinder:'',osAxis:'',osVA:'20/30',pd:'64',nearAdd:'+2.00',notes:'Presbyopia — needs progressive or bifocal lenses'});

    // ── Appointments ──
    DB.add('appointments',{clientId:savedClients[0].id,clientName:savedClients[0].fullName,date:today,time:'09:00',type:'Eye Exam',status:'Completed'});
    DB.add('appointments',{clientId:savedClients[2].id,clientName:savedClients[2].fullName,date:today,time:'10:30',type:'Follow-up',status:'Scheduled'});
    DB.add('appointments',{clientId:savedClients[4].id,clientName:savedClients[4].fullName,date:today,time:'14:00',type:'Bluelight Fitting',status:'Scheduled'});
    DB.add('appointments',{clientId:savedClients[5].id,clientName:savedClients[5].fullName,date:today,time:'15:30',type:'Fitting',status:'Scheduled',notes:'Kids flexi frames fitting'});

    // ── Frames Inventory (DN Eyewear style) ──
    DB.add('frames',{brand:'DN Classic',model:'Cat Eye 201',sku:'DN-CE201-RSG',category:'Cat Eye',target:'Ladies',color:'Rose Gold',material:'Metal',size:'52-18-140',price:'2500',costPrice:'1200',quantity:'15',reorderLevel:'5',supplier:'Local Supplier'});
    DB.add('frames',{brand:'DN Classic',model:'Round 102',sku:'DN-RD102-BLK',category:'Round',target:'Unisex',color:'Matte Black',material:'Acetate',size:'50-20-145',price:'2000',costPrice:'950',quantity:'12',reorderLevel:'5',supplier:'Local Supplier'});
    DB.add('frames',{brand:'DN Kids',model:'Flexi 301',sku:'DN-FL301-BLU',category:'Flexi',target:'Kids',color:'Blue/Purple',material:'Flexi',size:'44-16-125',price:'1500',costPrice:'700',quantity:'20',reorderLevel:'8',supplier:'Kids Frames Co'});
    DB.add('frames',{brand:'DN Kids',model:'Flexi 302',sku:'DN-FL302-PNK',category:'Flexi',target:'Kids',color:'Pink/Clear',material:'Flexi',size:'42-15-120',price:'1500',costPrice:'700',quantity:'18',reorderLevel:'8',supplier:'Kids Frames Co'});
    DB.add('frames',{brand:'DN Style',model:'Aviator 501',sku:'DN-AV501-GLD',category:'Aviator',target:'Mens',color:'Gold/Brown',material:'Metal',size:'58-14-140',price:'3000',costPrice:'1400',quantity:'8',reorderLevel:'4',supplier:'Premium Frames'});
    DB.add('frames',{brand:'DN Style',model:'Rectangle 401',sku:'DN-RC401-GUN',category:'Rectangle',target:'Mens',color:'Gunmetal',material:'Stainless Steel',size:'54-17-140',price:'2800',costPrice:'1300',quantity:'6',reorderLevel:'4',supplier:'Premium Frames'});
    DB.add('frames',{brand:'DN Trendy',model:'Oversized 601',sku:'DN-OV601-TRT',category:'Cat Eye',target:'Ladies',color:'Tortoise',material:'Acetate',size:'56-16-145',price:'3500',costPrice:'1600',quantity:'4',reorderLevel:'3',supplier:'Premium Frames'});
    DB.add('frames',{brand:'DN Trendy',model:'Square 701',sku:'DN-SQ701-CLR',category:'Square',target:'Unisex',color:'Clear/Crystal',material:'TR-90',size:'52-18-140',price:'2200',costPrice:'1000',quantity:'10',reorderLevel:'5',supplier:'Local Supplier'});
    DB.add('frames',{brand:'Imported',model:'Half Rim 801',sku:'IMP-HR801-SLV',category:'Half Rim',target:'Mens',color:'Silver',material:'Titanium',size:'53-17-140',price:'4500',costPrice:'2100',quantity:'2',reorderLevel:'3',supplier:'Import Direct',notes:'Premium imported titanium'});

    // ── Lenses Inventory ──
    DB.add('lenses',{name:'Standard Clear 1.50',brand:'Generic',type:'Single Vision',index:'1.50',coating:'Anti-scratch',material:'CR-39',sphereRange:'-6.00 to +4.00',cylinderRange:'0 to -2.00',price:'800',quantity:'50',notes:'Budget-friendly basic lens'});
    DB.add('lenses',{name:'Bluelight Filter 1.56',brand:'DN Lens',type:'Bluelight Filter',index:'1.56',coating:'Blue-light filter',material:'CR-39',sphereRange:'-8.00 to +6.00',cylinderRange:'0 to -4.00',price:'1500',quantity:'30',notes:'Best seller — blocks harmful blue light from screens'});
    DB.add('lenses',{name:'Premium Bluelight 1.61',brand:'DN Lens',type:'Bluelight Filter',index:'1.61',coating:'Multi-coat',material:'High Index',sphereRange:'-10.00 to +8.00',cylinderRange:'0 to -6.00',price:'2500',quantity:'15',notes:'Thinner lens for higher prescriptions, multi-coated'});
    DB.add('lenses',{name:'Photochromic Standard',brand:'Transition',type:'Photochromic',index:'1.56',coating:'UV Protection',material:'CR-39',sphereRange:'-6.00 to +4.00',cylinderRange:'0 to -2.00',price:'3000',quantity:'12',notes:'Auto-darkens in sunlight, clears indoors'});
    DB.add('lenses',{name:'Photochromic Premium',brand:'Transition',type:'Photochromic',index:'1.67',coating:'Multi-coat',material:'High Index',sphereRange:'-12.00 to +8.00',cylinderRange:'0 to -6.00',price:'5000',quantity:'6',notes:'Ultra-thin photochromic with multi-coat'});
    DB.add('lenses',{name:'Progressive Standard',brand:'Generic',type:'Progressive',index:'1.56',coating:'Anti-reflective',material:'CR-39',sphereRange:'-6.00 to +4.00',cylinderRange:'0 to -2.00',price:'4000',quantity:'10',notes:'No-line bifocal for presbyopia patients'});
    DB.add('lenses',{name:'Progressive Premium',brand:'Essilor',type:'Progressive',index:'1.67',coating:'Multi-coat',material:'High Index',sphereRange:'-10.00 to +8.00',cylinderRange:'0 to -4.00',price:'7000',quantity:'4',notes:'Wide corridor progressive, premium brand'});
    DB.add('lenses',{name:'Reading Lens 1.50',brand:'Generic',type:'Reading',index:'1.50',coating:'Anti-scratch',material:'CR-39',sphereRange:'+0.50 to +4.00',cylinderRange:'0 to -2.00',price:'600',quantity:'40',notes:'Simple reading glasses lens'});
    DB.add('lenses',{name:'Bifocal Standard',brand:'Generic',type:'Bifocal',index:'1.50',coating:'Anti-scratch',material:'CR-39',sphereRange:'-4.00 to +4.00',cylinderRange:'0 to -2.00',price:'2000',quantity:'8',notes:'Flat-top bifocal lens'});
    DB.add('lenses',{name:'Sunglasses Tint',brand:'DN Lens',type:'Sunglasses',index:'1.50',coating:'UV Protection',material:'CR-39',sphereRange:'-6.00 to +4.00',cylinderRange:'0 to -2.00',price:'1200',quantity:'25',notes:'Gray or brown tint, 100% UV protection'});

    // ── Orders ──
    const o1=DB.add('orders',{clientId:savedClients[0].id,clientName:savedClients[0].fullName,frameType:'DN Classic Cat Eye 201 (Rose Gold)',lensType:'Bluelight Filter',coating:'Blue-light filter',tint:'Clear',totalPrice:'4000',status:'Processing',notes:'Bluelight for office work'});
    const o2=DB.add('orders',{clientId:savedClients[1].id,clientName:savedClients[1].fullName,frameType:'DN Style Rectangle 401 (Gunmetal)',lensType:'Single Vision',coating:'Anti-reflective',tint:'Clear',totalPrice:'3600',status:'Pending'});
    const o3=DB.add('orders',{clientId:savedClients[3].id,clientName:savedClients[3].fullName,frameType:'Imported Half Rim 801 (Silver)',lensType:'Progressive',coating:'Multi-coat',tint:'Clear',totalPrice:'11500',status:'Ready',notes:'Premium progressive — call when ready'});
    const o4=DB.add('orders',{clientId:savedClients[5].id,clientName:savedClients[5].fullName,frameType:'DN Kids Flexi 301 (Blue/Purple)',lensType:'Bluelight Filter',coating:'Anti-scratch',tint:'Clear',totalPrice:'3000',status:'Delivered',notes:'Kids bluelight for school'});

    // ── Payments ──
    DB.add('payments',{receiptNo:'DN-001',clientId:savedClients[0].id,clientName:savedClients[0].fullName,orderId:o1.id,type:'Payment',amount:'2000',method:'M-Pesa',status:'Partial',paymentDate:yesterday,notes:'50% deposit via M-Pesa'});
    DB.add('payments',{receiptNo:'DN-002',clientId:savedClients[3].id,clientName:savedClients[3].fullName,orderId:o3.id,type:'Payment',amount:'11500',method:'Card',status:'Paid',paymentDate:today,notes:'Full payment — Visa card'});
    DB.add('payments',{receiptNo:'DN-003',clientId:savedClients[5].id,clientName:savedClients[5].fullName,orderId:o4.id,type:'Payment',amount:'3000',method:'Cash',status:'Paid',paymentDate:yesterday,notes:'Cash payment'});
    DB.add('payments',{receiptNo:'DN-004',clientId:savedClients[1].id,clientName:savedClients[1].fullName,orderId:o2.id,type:'Payment',amount:'1000',method:'M-Pesa',status:'Partial',paymentDate:today,notes:'Deposit'});

    App.showToast('🎯 DN Eyewear demo data loaded!');
    App.navigate('dashboard');
  }
};
