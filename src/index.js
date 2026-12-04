// ============================================================
// HND LOGISTICS — ATTENDANCE DASHBOARD
// Cloudflare Worker + D1 | Charts | OTP Login | Excel/CSV Export
// ============================================================

const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>HND Logistics — Attendance Dashboard</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%236366f1'/%3E%3Cstop offset='1' stop-color='%23a855f7'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='14' fill='url(%23g)'/%3E%3Ctext x='32' y='41' font-family='Arial,sans-serif' font-size='19' font-weight='bold' fill='white' text-anchor='middle'%3EHND%3C/text%3E%3C/svg%3E">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"><\/script>
<script src="https://cdn.sheetjs.com/xlsx-0.20.2/package/dist/xlsx.full.min.js"><\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Inter',system-ui,sans-serif;background:#f1f5f9;color:#0f172a;font-size:14px}
h2{font-weight:800}
.muted{color:#64748b}
small{font-weight:500}

/* ---------- LOGIN ---------- */
#loginView{min-height:100vh;display:flex;align-items:center;justify-content:center;
  background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 50%,#db2777 100%);padding:20px}
.login-card{background:#fff;border-radius:22px;padding:38px 34px;width:100%;max-width:420px;
  box-shadow:0 25px 70px rgba(0,0,0,.35);text-align:center}
.logo-badge{width:68px;height:68px;border-radius:18px;margin:0 auto 14px;
  background:linear-gradient(135deg,#6366f1,#a855f7);color:#fff;display:flex;align-items:center;
  justify-content:center;font-weight:800;font-size:21px;letter-spacing:1px;
  box-shadow:0 10px 24px rgba(99,102,241,.45)}
.login-card h2{margin-bottom:2px}
.tabs{display:flex;background:#eef2ff;border-radius:12px;padding:4px;margin:22px 0 18px}
.tab{flex:1;padding:10px;border:none;background:transparent;border-radius:9px;cursor:pointer;
  font-weight:600;color:#6366f1;font-family:inherit;font-size:13.5px}
.tab.active{background:#fff;color:#312e81;box-shadow:0 2px 8px rgba(0,0,0,.1)}
.login-card form{text-align:left}
.login-card label{display:block;font-weight:600;font-size:12.5px;color:#475569;margin-bottom:14px}
input,select{width:100%;padding:11px 13px;margin-top:5px;border:1.5px solid #e2e8f0;
  border-radius:10px;font-family:inherit;font-size:14px;background:#f8fafc;outline:none;transition:.2s}
input:focus,select:focus{border-color:#6366f1;background:#fff;box-shadow:0 0 0 3px rgba(99,102,241,.12)}
.demo-otp{background:#fefce8;border:1px dashed #eab308;color:#854d0e;padding:10px 12px;
  border-radius:10px;margin-bottom:14px;font-size:13px}

/* ---------- BUTTONS ---------- */
.btn{padding:10px 16px;border:1.5px solid #e2e8f0;background:#fff;border-radius:10px;cursor:pointer;
  font-family:inherit;font-weight:600;font-size:13.5px;color:#334155;transition:.2s;white-space:nowrap}
.btn:hover{border-color:#6366f1;color:#4f46e5}
.btn.primary{background:linear-gradient(90deg,#6366f1,#8b5cf6);color:#fff;border:none;
  box-shadow:0 6px 16px rgba(99,102,241,.35)}
.btn.primary:hover{opacity:.92;color:#fff}
.btn.success{background:#16a34a;color:#fff;border:none}
.btn.danger{background:#dc2626;color:#fff;border:none}
.btn.full{width:100%;margin-top:4px}
.btn.ghost{background:transparent;border:1.5px solid #334155;color:#cbd5e1}

/* ---------- APP LAYOUT ---------- */
#appView{display:flex;min-height:100vh}
.sidebar{width:242px;background:#0f172a;color:#cbd5e1;display:flex;flex-direction:column;
  position:fixed;top:0;bottom:0;left:0;z-index:10}
.brand{display:flex;gap:12px;align-items:center;padding:22px 18px;border-bottom:1px solid #1e293b}
.brand-badge{width:44px;height:44px;border-radius:12px;flex-shrink:0;
  background:linear-gradient(135deg,#6366f1,#a855f7);display:flex;align-items:center;
  justify-content:center;font-weight:800;color:#fff;font-size:14px}
.brand b{color:#fff;display:block;font-size:14.5px}
.brand small{color:#64748b;font-size:11px}
.sidebar nav{flex:1;padding:14px 12px;display:flex;flex-direction:column;gap:4px}
.nav-item{display:flex;gap:11px;align-items:center;padding:11.5px 14px;border-radius:10px;
  cursor:pointer;color:#94a3b8;font-weight:500;transition:.15s;font-size:13.5px}
.nav-item:hover{background:#1e293b;color:#e2e8f0}
.nav-item.active{background:linear-gradient(90deg,#6366f1,#8b5cf6);color:#fff;
  box-shadow:0 4px 14px rgba(99,102,241,.4)}
.side-foot{padding:16px}
.main{margin-left:242px;flex:1;padding:24px 28px;min-width:0}
.topbar{display:flex;justify-content:space-between;align-items:center;margin-bottom:22px}
.topbar h1{font-size:22px;font-weight:800}
.who{display:flex;align-items:center;gap:10px;font-weight:600}
.role-chip{background:#eef2ff;color:#4f46e5;padding:4px 12px;border-radius:99px;font-size:11.5px}

/* ---------- CARDS / GRIDS ---------- */
.grid-2{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.card{background:#fff;border-radius:16px;padding:20px;box-shadow:0 4px 16px rgba(15,23,42,.06)}
.card-title{font-size:15px;font-weight:700;margin-bottom:14px}
.card-title small{color:#94a3b8;font-weight:500;margin-left:6px}
.chart-box{position:relative;height:300px}
.narrow{max-width:640px}

/* ---------- TOOLBAR / TABLE ---------- */
.toolbar{display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;margin-bottom:16px}
.toolbar label{font-size:12px;font-weight:600;color:#64748b;display:flex;flex-direction:column}
.toolbar label input,.toolbar label select{width:auto;min-width:150px;margin-top:4px}
.table-wrap{overflow-x:auto;border:1px solid #eef2f7;border-radius:12px}
table{width:100%;border-collapse:collapse;font-size:13.5px}
th{background:#f8fafc;text-align:left;padding:11px 12px;font-size:11.5px;text-transform:uppercase;
  letter-spacing:.4px;color:#64748b;border-bottom:1px solid #eef2f7;white-space:nowrap}
td{padding:10px 12px;border-bottom:1px solid #f1f5f9;vertical-align:middle}
tr:hover td{background:#fafbff}
td select{width:130px;padding:7px 9px;margin:0}
.sticky{position:sticky;left:0;background:#fff;z-index:2;min-width:170px}
th.sticky{background:#f8fafc}
.badge{display:inline-block;padding:3px 10px;border-radius:99px;font-weight:700;font-size:11.5px}
.b-P{background:#dcfce7;color:#166534}.b-A{background:#fee2e2;color:#991b1b}
.b-L{background:#ffedd5;color:#9a3412}.b-H{background:#fef9c3;color:#854d0e}
.b-N{background:#f1f5f9;color:#94a3b8}

/* ---------- CALENDAR ---------- */
.cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;margin-top:6px}
.cal-head{text-align:center;font-weight:700;color:#64748b;padding:8px 0;font-size:12px}
.cal-day{aspect-ratio:1.15;border-radius:12px;display:flex;flex-direction:column;align-items:center;
  justify-content:center;background:#f8fafc;border:1px solid #eef2f7;cursor:pointer;
  font-weight:700;transition:.15s;gap:2px;padding:4px;text-align:center}
.cal-day:hover{transform:translateY(-2px);box-shadow:0 6px 14px rgba(0,0,0,.08)}
.cal-day small{font-size:9.5px;font-weight:600;line-height:1.1}
.cal-day.sun{color:#dc2626;background:#fef2f2;border-color:#fecaca}
.cal-day.hol{background:#dcfce7;border-color:#86efac;color:#166534}
.cal-day.today{outline:2.5px solid #6366f1;outline-offset:1px}
.legend{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:#64748b}
.dot{width:13px;height:13px;border-radius:4px;display:inline-block}
.dot.sun{background:#fef2f2;border:1.5px solid #fca5a5}
.dot.hol{background:#dcfce7;border:1.5px solid #86efac}

/* ---------- FORMS / SEPARATION ---------- */
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px}
.form-grid label{font-weight:600;font-size:12.5px;color:#475569;display:flex;flex-direction:column}
.form-grid .btn{grid-column:1/-1;margin-top:6px}
.sep-card{border:1.5px solid #eef2f7;border-radius:14px;padding:18px;margin-top:14px}
.sep-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:14px 0}
.sep-grid small{display:block;color:#94a3b8;font-size:11px;margin-bottom:3px;font-weight:600}

/* ---------- TOAST ---------- */
.toast{position:fixed;bottom:24px;right:24px;background:#0f172a;color:#fff;padding:13px 20px;
  border-radius:12px;font-weight:600;opacity:0;pointer-events:none;transition:.3s;z-index:99;
  box-shadow:0 10px 30px rgba(0,0,0,.3);max-width:340px}
.toast.show{opacity:1;transform:translateY(-4px)}
.toast.error{background:#dc2626}.toast.success{background:#16a34a}

@media(max-width:960px){
  .grid-2{grid-template-columns:1fr}
  .sidebar{width:64px}
  .sidebar .brand div:last-child,.nav-item span,.brand small{display:none}
  .main{margin-left:64px;padding:16px}
  .form-grid{grid-template-columns:1fr}
  .sep-grid{grid-template-columns:1fr}
}
</style>
</head>
<body>

<!-- ==================== LOGIN ==================== -->
<div id="loginView">
  <div class="login-card">
    <div class="logo-badge">HND</div>
    <h2>HND Logistics</h2>
    <p class="muted">Attendance Management Portal</p>
    <div class="tabs">
      <button class="tab active" data-tab="admin">Admin Login</button>
      <button class="tab" data-tab="user">User Login</button>
    </div>
    <form id="adminForm">
      <label>User ID<input id="adminUser" placeholder="e.g. HD8866" required></label>
      <label>Password<input id="adminPass" type="password" placeholder="••••••••" required></label>
      <button class="btn primary full" type="submit">Login</button>
    </form>
    <form id="userForm" style="display:none">
      <label>Mobile Number<input id="userMobile" placeholder="Registered mobile number" maxlength="10" required></label>
      <button class="btn full" type="button" id="sendOtpBtn">Send OTP</button>
      <div id="otpArea" style="display:none">
        <div class="demo-otp">Demo OTP: <b id="demoOtp"></b> &nbsp;<small>(connect SMS gateway for production)</small></div>
        <label>Enter OTP<input id="userOtp" placeholder="6-digit OTP" maxlength="6" required></label>
        <button class="btn primary full" type="submit">Submit</button>
      </div>
    </form>
  </div>
</div>

<!-- ==================== APP ==================== -->
<div id="appView" style="display:none">
  <aside class="sidebar">
    <div class="brand">
      <div class="brand-badge">HND</div>
      <div><b>HND Logistics</b><small>Attendance Portal</small></div>
    </div>
    <nav>
      <div class="nav-item active" data-page="home">📊 <span>Home</span></div>
      <div class="nav-item" data-page="attendance">✅ <span>Attendance</span></div>
      <div class="nav-item" data-page="summary">📋 <span>Summary View</span></div>
      <div class="nav-item" data-page="calendar">📅 <span>Calendar</span></div>
      <div class="nav-item" data-page="reports">📄 <span>Reports</span></div>
      <div class="nav-item admin-only" data-page="register">➕ <span>Registration</span></div>
      <div class="nav-item admin-only" data-page="separation">🚪 <span>Separation</span></div>
    </nav>
    <div class="side-foot"><button id="logoutBtn" class="btn ghost full">Logout</button></div>
  </aside>

  <main class="main">
    <header class="topbar">
      <h1 id="pageTitle">Dashboard</h1>
      <div class="who"><span id="whoName"></span><span id="whoRole" class="role-chip"></span></div>
    </header>

    <!-- HOME -->
    <section id="page-home" class="page">
      <div class="grid-2">
        <div class="card"><h3 class="card-title">Daily Status <small>Combo · Last 7 days</small></h3>
          <div class="chart-box"><canvas id="chartDaily"></canvas></div></div>
        <div class="card"><h3 class="card-title">Status Distribution <small>Pie · This month</small></h3>
          <div class="chart-box"><canvas id="chartPie"></canvas></div></div>
        <div class="card"><h3 class="card-title">Present Trend <small>Line · Last 14 days</small></h3>
          <div class="chart-box"><canvas id="chartTrend"></canvas></div></div>
        <div class="card"><h3 class="card-title">Weekly Status <small>Bar · Current week</small></h3>
          <div class="chart-box"><canvas id="chartWeekly"></canvas></div></div>
      </div>
    </section>

    <!-- ATTENDANCE -->
    <section id="page-attendance" class="page" style="display:none">
      <div class="card">
        <div class="toolbar">
          <label>Date<input type="date" id="attDate"></label>
          <label>Bulk status
            <select id="bulkStatus"><option>Present</option><option>Absent</option><option>Leave</option><option>Half Day</option></select>
          </label>
          <button class="btn" onclick="applyBulk()">Apply to Selected</button>
          <button class="btn primary" onclick="markAttendance()">✔ Mark Attendance</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th style="width:40px"><input type="checkbox" id="attAll"></th>
              <th>Emp ID</th><th>Full Name</th><th>Designation</th><th>Status</th><th>Today</th></tr></thead>
            <tbody id="attBody"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- SUMMARY -->
    <section id="page-summary" class="page" style="display:none">
      <div class="card">
        <div class="toolbar">
          <label>Month<select id="sumMonth"></select></label>
          <label>Year<select id="sumYear"></select></label>
          <button class="btn primary" id="sumGo">Show</button>
        </div>
        <div class="table-wrap"><table id="sumTable"></table></div>
      </div>
    </section>

    <!-- CALENDAR -->
    <section id="page-calendar" class="page" style="display:none">
      <div class="card">
        <div class="toolbar">
          <label>Month<select id="calMonth"></select></label>
          <label>Year<select id="calYear"></select></label>
          <button class="btn primary" id="calGo">Show</button>
          <span class="legend"><span class="dot sun"></span>Sunday</span>
          <span class="legend"><span class="dot hol"></span>Holiday</span>
        </div>
        <div id="calGrid" class="cal-grid"></div>
        <p class="muted" style="margin-top:12px">💡 Admins can click any date to add or remove a holiday.</p>
      </div>
    </section>

    <!-- REPORTS -->
    <section id="page-reports" class="page" style="display:none">
      <div class="card">
        <div class="toolbar">
          <label>Month<select id="repMonth"></select></label>
          <label>Year<select id="repYear"></select></label>
          <button class="btn primary" id="repGo">Generate</button>
          <button class="btn success" onclick="exportExcel()">⬇ Export Excel</button>
          <button class="btn" onclick="exportCSV()">⬇ Export CSV</button>
        </div>
        <div class="table-wrap"><table id="repTable"></table></div>
      </div>
    </section>

    <!-- REGISTRATION -->
    <section id="page-register" class="page" style="display:none">
      <div class="card narrow">
        <h3 class="card-title">New Employee Registration</h3>
        <form id="regForm" class="form-grid">
          <label>Employee ID<input id="regId" placeholder="Auto-generated if empty"></label>
          <label>Full Name<input id="regName" required></label>
          <label>Designation
            <select id="regDesig"><option>Owner</option><option>Hub Incharge</option>
            <option selected>Office Staff</option><option>Driver</option><option>Other</option></select></label>
          <label>Joining Date<input id="regJoin" type="date" required></label>
          <label>Contact (Mobile)<input id="regContact" maxlength="10" required></label>
          <label>Email<input id="regEmail" type="email"></label>
          <label>Password<input id="regPass" required></label>
          <button class="btn primary" type="submit">Submit</button>
        </form>
      </div>
    </section>

    <!-- SEPARATION -->
    <section id="page-separation" class="page" style="display:none">
      <div class="card narrow">
        <h3 class="card-title">Employee Separation</h3>
        <div class="toolbar">
          <input id="sepSearch" placeholder="Search by employee name, ID or mobile" style="flex:1;margin:0">
          <button class="btn primary" id="sepSearchBtn">🔍 Search</button>
        </div>
        <div id="sepResult"></div>
      </div>
    </section>
  </main>
</div>

<div id="toast" class="toast"></div>

<script>
// ================= STATE & HELPERS =================
var state = { token: localStorage.getItem('hnd_token') || '', role: '', name: '' };
var charts = {}, reportData = null, loaders = {};

function $(id){ return document.getElementById(id); }
function val(id){ return $(id).value.trim(); }
function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function pad(n){ return (n < 10 ? '0' : '') + n; }
function istToday(){ return new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0,10); }
function fmtDM(iso){ var p = String(iso).split('-'); return p[2] + '-' + p[1] + '-' + p[0]; }

function api(method, path, body){
  var opts = { method: method, headers: { 'X-Auth-Token': state.token } };
  if (body) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  return fetch(path, opts).then(function(r){ return r.json(); });
}
function GET(p){ return api('GET', p); }
function POST(p, b){ return api('POST', p, b); }

function toast(msg, type){
  var t = $('toast'); t.textContent = msg; t.className = 'toast show ' + (type || '');
  setTimeout(function(){ t.className = 'toast'; }, 3500);
}
function download(name, content, mime){
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type: mime }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
function countStatus(marks){
  var c = { P:0, A:0, L:0, H:0 };
  marks.forEach(function(s){ if (s && c[s.charAt(0)] !== undefined) c[s.charAt(0)]++; });
  return c;
}

// ================= LOGIN =================
document.querySelectorAll('.tab').forEach(function(t){
  t.addEventListener('click', function(){
    document.querySelectorAll('.tab').forEach(function(x){ x.classList.remove('active'); });
    t.classList.add('active');
    $('adminForm').style.display = t.dataset.tab === 'admin' ? 'block' : 'none';
    $('userForm').style.display  = t.dataset.tab === 'user'  ? 'block' : 'none';
  });
});

$('adminForm').addEventListener('submit', function(e){
  e.preventDefault();
  POST('/api/login/admin', { userId: val('adminUser'), password: val('adminPass') })
    .then(function(r){ if (r.success) enterApp(r); else toast(r.message, 'error'); });
});

$('sendOtpBtn').addEventListener('click', function(){
  POST('/api/login/otp/send', { mobile: val('userMobile') }).then(function(r){
    if (r.success) { $('otpArea').style.display = 'block'; $('demoOtp').textContent = r.demoOtp; toast('OTP generated'); }
    else toast(r.message, 'error');
  });
});

$('userForm').addEventListener('submit', function(e){
  e.preventDefault();
  POST('/api/login/otp/verify', { mobile: val('userMobile'), otp: val('userOtp') })
    .then(function(r){ if (r.success) enterApp(r); else toast(r.message, 'error'); });
});

function enterApp(r){
  state.token = r.token; state.role = r.role; state.name = r.name;
  localStorage.setItem('hnd_token', r.token);
  $('loginView').style.display = 'none';
  $('appView').style.display = 'flex';
  $('whoName').textContent = r.name;
  $('whoRole').textContent = r.role === 'admin' ? 'Administrator' : 'Employee';
  document.querySelectorAll('.admin-only').forEach(function(el){
    el.style.display = r.role === 'admin' ? 'flex' : 'none';
  });
  showPage('home');
}

$('logoutBtn').addEventListener('click', function(){
  POST('/api/logout', {}).then(function(){
    localStorage.removeItem('hnd_token'); location.reload();
  });
});

// ================= NAVIGATION =================
var titles = { home:'Dashboard', attendance:'Mark Attendance', summary:'Summary View',
  calendar:'Calendar', reports:'Reports', register:'Employee Registration', separation:'Employee Separation' };

document.querySelectorAll('.nav-item').forEach(function(n){
  n.addEventListener('click', function(){ showPage(n.dataset.page); });
});
function showPage(name){
  document.querySelectorAll('.page').forEach(function(p){ p.style.display = 'none'; });
  $('page-' + name).style.display = 'block';
  document.querySelectorAll('.nav-item').forEach(function(n){
    n.classList.toggle('active', n.dataset.page === name);
  });
  $('pageTitle').textContent = titles[name];
  if (loaders[name]) loaders[name]();
}

// ================= HOME (4 CHARTS) =================
function setChart(id, cfg){
  if (charts[id]) charts[id].destroy();
  charts[id] = new Chart($(id), cfg);
}
loaders.home = function(){
  GET('/api/dashboard?today=' + istToday()).then(function(d){
    if (!d.success) return;
    var lbl = function(arr){ return arr.map(function(x){ return x.date.slice(8) + '/' + x.date.slice(5,7); }); };

    // 1. Daily Status — COMBO (bars + line)
    setChart('chartDaily', { type:'bar',
      data:{ labels: lbl(d.daily), datasets: [
        { label:'Present', data: d.daily.map(function(x){return x.Present;}), backgroundColor:'#22c55e', borderRadius:6 },
        { label:'Absent',  data: d.daily.map(function(x){return x.Absent;}),  backgroundColor:'#ef4444', borderRadius:6 },
        { label:'Leave+Half', data: d.daily.map(function(x){return x.Leave + x['Half Day'];}), backgroundColor:'#f59e0b', borderRadius:6 },
        { type:'line', label:'Attendance %', data: d.daily.map(function(x){ return x.total ? Math.round(x.Present/x.total*100) : 0; }),
          borderColor:'#6366f1', backgroundColor:'#6366f1', yAxisID:'y1', tension:.4 }
      ]},
      options:{ responsive:true, maintainAspectRatio:false,
        scales:{ y:{ beginAtZero:true, ticks:{precision:0} },
                 y1:{ position:'right', min:0, max:100, grid:{ drawOnChartArea:false } } } } });

    // 2. Status Distribution — PIE
    var dist = d.distribution;
    setChart('chartPie', { type:'doughnut',
      data:{ labels:['Present','Absent','Leave','Half Day'],
        datasets:[{ data:[dist.Present, dist.Absent, dist.Leave, dist['Half Day']],
        backgroundColor:['#22c55e','#ef4444','#f59e0b','#eab308'], borderWidth:3, borderColor:'#fff' }] },
      options:{ responsive:true, maintainAspectRatio:false, cutout:'55%',
        plugins:{ legend:{ position:'bottom' } } } });

    // 3. Present Trend — LINE
    setChart('chartTrend', { type:'line',
      data:{ labels: lbl(d.trend), datasets:[{ label:'Present employees',
        data: d.trend.map(function(x){return x.present;}),
        borderColor:'#6366f1', backgroundColor:'rgba(99,102,241,.12)', fill:true, tension:.4, pointRadius:3 }] },
      options:{ responsive:true, maintainAspectRatio:false, scales:{ y:{ beginAtZero:true, ticks:{precision:0} } } } });

    // 4. Weekly Status — BAR
    setChart('chartWeekly', { type:'bar',
      data:{ labels: d.weekly.map(function(x){return x.label;}),
        datasets:[{ label:'Present', data: d.weekly.map(function(x){return x.present;}),
        backgroundColor:'#8b5cf6', borderRadius:8 }] },
      options:{ responsive:true, maintainAspectRatio:false, scales:{ y:{ beginAtZero:true, ticks:{precision:0} } } } });
  });
};

// ================= ATTENDANCE (BULK) =================
loaders.attendance = function(){ $('attDate').value = istToday(); loadAttendanceTable(); };
$('attDate').addEventListener('change', loadAttendanceTable);
$('attAll').addEventListener('change', function(){
  document.querySelectorAll('.att-check').forEach(function(c){ c.checked = $('attAll').checked; });
});

function loadAttendanceTable(){
  var date = $('attDate').value || istToday();
  Promise.all([GET('/api/employees'), GET('/api/attendance/day?date=' + date)]).then(function(res){
    var emps = res[0].employees || [], marks = res[1].records || {}, h = '';
    emps.forEach(function(e){
      var st = marks[e.EmployeeID] || 'Present';
      h += '<tr>' +
        '<td><input type="checkbox" class="att-check" value="' + e.EmployeeID + '"></td>' +
        '<td><b>' + esc(e.EmployeeID) + '</b></td>' +
        '<td>' + esc(e.FullName) + '</td>' +
        '<td>' + esc(e.Designation) + '</td>' +
        '<td><select class="att-status">' +
          ['Present','Absent','Leave','Half Day'].map(function(s){
            return '<option' + (s === st ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
        '</select></td>' +
        '<td>' + (marks[e.EmployeeID]
          ? '<span class="badge b-' + marks[e.EmployeeID].charAt(0) + '">Marked</span>'
          : '<span class="badge b-N">Pending</span>') + '</td></tr>';
    });
    $('attBody').innerHTML = h || '<tr><td colspan="6" style="text-align:center;padding:24px">No active employees</td></tr>';
  });
}
function applyBulk(){
  var s = $('bulkStatus').value;
  document.querySelectorAll('.att-check:checked').forEach(function(c){
    c.closest('tr').querySelector('.att-status').value = s;
  });
  toast('Applied "' + s + '" to selected rows');
}
function markAttendance(){
  var date = $('attDate').value || istToday(), records = [];
  document.querySelectorAll('.att-check:checked').forEach(function(c){
    records.push({ id: c.value, status: c.closest('tr').querySelector('.att-status').value });
  });
  if (!records.length) { toast('Select at least one employee', 'error'); return; }
  POST('/api/attendance/mark', { date: date, records: records }).then(function(r){
    if (r.success) { toast(r.marked + ' employees marked for ' + fmtDM(date), 'success'); loadAttendanceTable(); }
    else toast(r.message || 'Failed', 'error');
  });
}

// ================= SUMMARY (PIVOT) =================
loaders.summary = function(){
  $('sumMonth').value = String(new Date().getMonth() + 1);
  $('sumYear').value  = String(new Date().getFullYear());
  loadSummary();
};
$('sumGo').addEventListener('click', loadSummary);
function loadSummary(){
  GET('/api/summary?month=' + $('sumMonth').value + '&year=' + $('sumYear').value).then(function(d){
    if (!d.success) return;
    var h = '<tr><th class="sticky">Employee</th>';
    d.dates.forEach(function(dt){ h += '<th>' + Number(dt.slice(8)) + '</th>'; });
    h += '<th>P</th><th>A</th><th>L</th><th>H</th></tr>';
    d.rows.forEach(function(r){
      var c = countStatus(r.marks);
      h += '<tr><td class="sticky"><b>' + esc(r.name) + '</b><br><small class="muted">' +
           esc(r.id) + ' · ' + esc(r.designation) + '</small></td>';
      r.marks.forEach(function(s){
        h += '<td>' + (s ? '<span class="badge b-' + s.charAt(0) + '">' + s.charAt(0) + '</span>'
                        : '<span class="badge b-N">-</span>') + '</td>';
      });
      h += '<td>' + c.P + '</td><td>' + c.A + '</td><td>' + c.L + '</td><td>' + c.H + '</td></tr>';
    });
    $('sumTable').innerHTML = h;
  });
}

// ================= CALENDAR =================
loaders.calendar = function(){
  $('calMonth').value = String(new Date().getMonth() + 1);
  $('calYear').value  = String(new Date().getFullYear());
  loadCalendar();
};
$('calGo').addEventListener('click', loadCalendar);
function loadCalendar(){
  var m = +$('calMonth').value, y = +$('calYear').value;
  GET('/api/holidays?year=' + y + '&month=' + m).then(function(d){
    var hol = {};
    (d.holidays || []).forEach(function(x){ hol[Number(x.Date.slice(8))] = x.Name; });
    var firstDow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    var dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
    var todayIso = istToday(), h = '';
    ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(function(n){ h += '<div class="cal-head">' + n + '</div>'; });
    for (var i = 0; i < firstDow; i++) h += '<div></div>';
    for (var day = 1; day <= dim; day++) {
      var dow = new Date(Date.UTC(y, m - 1, day)).getUTCDay();
      var iso = y + '-' + pad(m) + '-' + pad(day);
      var cls = 'cal-day' + (dow === 0 ? ' sun' : '') + (hol[day] ? ' hol' : '') + (iso === todayIso ? ' today' : '');
      h += '<div class="' + cls + '" data-date="' + iso + '"><span>' + day + '</span>' +
           (hol[day] ? '<small>' + esc(hol[day]) + '</small>' : '') + '</div>';
    }
    $('calGrid').innerHTML = h;
    $('calGrid').querySelectorAll('.cal-day').forEach(function(el){
      el.addEventListener('click', function(){
        if (state.role !== 'admin') return;
        var dt = el.dataset.date;
        if (el.classList.contains('hol')) {
          if (confirm('Remove holiday on ' + fmtDM(dt) + '?')) {
            fetch('/api/holidays?date=' + dt, { method:'DELETE', headers:{ 'X-Auth-Token': state.token } })
              .then(function(){ loadCalendar(); toast('Holiday removed'); });
          }
        } else {
          var name = prompt('Holiday name for ' + fmtDM(dt) + ' (cancel to skip):');
          if (name) POST('/api/holidays', { date: dt, name: name }).then(function(r){
            if (r.success) { toast('Holiday added', 'success'); loadCalendar(); } });
        }
      });
    });
  });
}

// ================= REPORTS =================
loaders.reports = function(){
  $('repMonth').value = String(new Date().getMonth() + 1);
  $('repYear').value  = String(new Date().getFullYear());
  loadReports();
};
$('repGo').addEventListener('click', loadReports);
function loadReports(){
  GET('/api/summary?month=' + $('repMonth').value + '&year=' + $('repYear').value).then(function(d){
    if (!d.success) return;
    reportData = d;
    var h = '<tr><th>Emp ID</th><th>Full Name</th><th>Designation</th>';
    d.dates.forEach(function(dt){ h += '<th>' + Number(dt.slice(8)) + '</th>'; });
    h += '<th>Present</th><th>Absent</th><th>Leave</th><th>Half Day</th></tr>';
    d.rows.forEach(function(r){
      var c = countStatus(r.marks);
      h += '<tr><td>' + esc(r.id) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.designation) + '</td>';
      r.marks.forEach(function(s){ h += '<td>' + (s ? s.charAt(0) : '-') + '</td>'; });
      h += '<td>' + c.P + '</td><td>' + c.A + '</td><td>' + c.L + '</td><td>' + c.H + '</td></tr>';
    });
    $('repTable').innerHTML = h;
  });
}
function exportCSV(){
  if (!reportData) { toast('Generate report first', 'error'); return; }
  var d = reportData;
  var head = ['Employee ID','Full Name','Designation']
    .concat(d.dates.map(function(dt){ return Number(dt.slice(8)); }))
    .concat(['Present','Absent','Leave','Half Day']);
  var lines = [head.join(',')];
  d.rows.forEach(function(r){
    var c = countStatus(r.marks);
    var cells = r.marks.map(function(s){ return s ? s.charAt(0) : '-'; });
    lines.push([r.id, '"' + String(r.name).replace(/"/g,'""') + '"',
      '"' + String(r.designation || '').replace(/"/g,'""') + '"']
      .concat(cells).concat([c.P,c.A,c.L,c.H]).join(','));
  });
  download('HND_Attendance_' + $('repMonth').value + '_' + $('repYear').value + '.csv',
    lines.join('\n'), 'text/csv');
  toast('CSV exported', 'success');
}
function exportExcel(){
  if (!reportData) { toast('Generate report first', 'error'); return; }
  if (typeof XLSX === 'undefined') { toast('Excel library not loaded', 'error'); return; }
  var d = reportData;
  var aoa = [['Employee ID','Full Name','Designation']
    .concat(d.dates.map(function(dt){ return Number(dt.slice(8)); }))
    .concat(['Present','Absent','Leave','Half Day'])];
  d.rows.forEach(function(r){
    var c = countStatus(r.marks);
    var cells = r.marks.map(function(s){ return s ? s.charAt(0) : '-'; });
    aoa.push([r.id, r.name, r.designation].concat(cells).concat([c.P,c.A,c.L,c.H]));
  });
  var wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), 'Attendance');
  XLSX.writeFile(wb, 'HND_Attendance_' + $('repMonth').value + '_' + $('repYear').value + '.xlsx');
  toast('Excel exported', 'success');
}

// ================= REGISTRATION =================
$('regForm').addEventListener('submit', function(e){
  e.preventDefault();
  POST('/api/employees/register', {
    employeeId: val('regId'), fullName: val('regName'), designation: val('regDesig'),
    joiningDate: val('regJoin'), contact: val('regContact'), email: val('regEmail'), password: val('regPass')
  }).then(function(r){
    if (r.success) { toast('Employee ' + r.employeeId + ' registered successfully', 'success'); $('regForm').reset(); }
    else toast(r.message || 'Registration failed', 'error');
  });
});

// ================= SEPARATION =================
$('sepSearchBtn').addEventListener('click', function(){
  var q = val('sepSearch');
  if (!q) { toast('Enter a name, ID or mobile', 'error'); return; }
  GET('/api/employees/search?q=' + encodeURIComponent(q)).then(function(d){
    var box = $('sepResult');
    if (!d.employees || !d.employees.length) {
      box.innerHTML = '<p class="muted" style="padding:16px 0">No matching active employee found.</p>'; return;
    }
    var h = '';
    d.employees.forEach(function(e){
      h += '<div class="sep-card">' +
        '<div><span class="badge b-P">' + esc(e.EmployeeID) + '</span> &nbsp;<b>' + esc(e.FullName) +
        '</b> — ' + esc(e.Designation) + '</div>' +
        '<div class="sep-grid">' +
          '<div><small>Joining Date</small>' + esc(fmtDM(e.JoiningDate)) + '</div>' +
          '<div><small>Contact</small>' + esc(e.Contact) + '</div>' +
          '<div><small>Email</small>' + esc(e.Email) + '</div>' +
        '</div>' +
        '<button class="btn danger" onclick="separateEmployee(\\\'' + e.EmployeeID + '\\\')">🚫 Separate Employee</button>' +
      '</div>';
    });
    box.innerHTML = h;
  });
});
function separateEmployee(id){
  if (!confirm('Remove ' + id + ' from the website?\\nTheir login will be disabled and they will disappear from all lists.')) return;
  POST('/api/employees/separate', { employeeId: id }).then(function(r){
    if (r.success) { toast(id + ' separated successfully', 'success');
      $('sepResult').innerHTML = ''; $('sepSearch').value = ''; }
    else toast(r.message || 'Failed', 'error');
  });
}

// ================= INIT =================
(function init(){
  var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  ['sumMonth','calMonth','repMonth'].forEach(function(id){
    months.forEach(function(mn, i){
      var o = document.createElement('option'); o.value = i + 1; o.textContent = mn; $(id).appendChild(o);
    });
  });
  ['sumYear','calYear','repYear'].forEach(function(id){
    var y = new Date().getFullYear();
    for (var yy = y - 2; yy <= y + 2; yy++){
      var o = document.createElement('option'); o.value = yy; o.textContent = yy; $(id).appendChild(o);
    }
  });
  $('attDate').value = istToday();
  if (state.token) {
    GET('/api/me').then(function(r){
      if (r.success) enterApp(r);
      else localStorage.removeItem('hnd_token');
    });
  }
})();
<\/script>
</body>
</html>`;

// ============================================================
//                        BACKEND API
// ============================================================
const JSONH = { 'content-type': 'application/json;charset=UTF-8' };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: JSONH });
const istDate = () => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
const pad = (n) => (n < 10 ? '0' : '') + n;
function addDays(iso, n) {
  const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
async function getSession(request, env) {
  const token = request.headers.get('X-Auth-Token');
  if (!token) return null;
  return env.DB.prepare('SELECT * FROM sessions WHERE Token = ? AND ExpiresAt > ?').bind(token, Date.now()).first();
}
const zero = () => ({ Present: 0, Absent: 0, Leave: 0, 'Half Day': 0, total: 0 });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (!path.startsWith('/api/')) {
