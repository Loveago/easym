import { Router } from 'express';

const router = Router();

const ADMIN_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>EasyMoMo Admin Console</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="alternate icon" href="/favicon.ico" />
  <style>
    :root {
      --bg: #f3f6f4;
      --surface: #ffffff;
      --surface-alt: #f9fbfa;
      --sidebar: #0b1f18;
      --sidebar-hover: #143328;
      --sidebar-active: #0f7a57;
      --border: #e1e8e4;
      --primary: #0b6e4f;
      --primary-dark: #08543c;
      --primary-soft: #e6f4ef;
      --mtn: #f59e0b;
      --mtn-soft: #fef3c7;
      --telecel: #dc2626;
      --telecel-soft: #fee2e2;
      --at: #2563eb;
      --at-soft: #dbeafe;
      --amber: #d97706;
      --amber-soft: #fef3c7;
      --danger: #dc2626;
      --danger-soft: #fee2e2;
      --text: #0f241d;
      --muted: #5c7068;
      --radius: 14px;
      --shadow: 0 1px 3px rgba(15, 36, 29, 0.05), 0 6px 18px rgba(15, 36, 29, 0.04);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      -webkit-font-smoothing: antialiased;
    }
    .hidden { display: none !important; }
    .num { font-variant-numeric: tabular-nums; }

    /* Login */
    .login-wrap {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: radial-gradient(circle at top right, #d7efe5 0%, #f3f6f4 45%);
    }
    .login-card {
      width: 100%;
      max-width: 420px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 32px;
      box-shadow: 0 18px 42px rgba(11, 110, 79, 0.12);
    }
    .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; }
    .brand-badge {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background: linear-gradient(135deg, #0b6e4f, #10986d);
      color: #fff;
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 16px;
      letter-spacing: 0.5px;
    }
    .brand h1 { margin: 0; font-size: 20px; color: var(--text); }
    .brand p { margin: 2px 0 0; font-size: 12px; color: var(--muted); }

    label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
      margin: 12px 0 6px;
    }
    input, select, textarea {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: 9px;
      font-size: 14px;
      color: var(--text);
      background: #fff;
      transition: border-color .15s, box-shadow .15s;
    }
    input:focus, select:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(11, 110, 79, 0.14);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 9px 15px;
      border: 1px solid transparent;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      background: var(--primary);
      color: #fff;
      transition: background .15s, transform .05s;
      white-space: nowrap;
    }
    .btn:hover { background: var(--primary-dark); }
    .btn:active { transform: translateY(1px); }
    .btn-sm { padding: 6px 10px; font-size: 12px; border-radius: 7px; }
    .btn-outline { background: #fff; color: var(--text); border-color: var(--border); }
    .btn-outline:hover { background: var(--surface-alt); border-color: #c8d5cf; }
    .btn-danger { background: var(--danger); }
    .btn-danger:hover { background: #b91c1c; }
    .btn-amber { background: var(--amber); }
    .btn-amber:hover { background: #b45309; }

    /* Shell */
    .shell { display: flex; min-height: 100vh; }
    .sidebar {
      width: 248px;
      flex-shrink: 0;
      background: var(--sidebar);
      color: #e6f2ed;
      display: flex;
      flex-direction: column;
      padding: 20px 14px;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 8px 18px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      margin-bottom: 14px;
    }
    .sidebar-brand .title { font-weight: 800; font-size: 16px; color: #fff; }
    .sidebar-brand .sub { font-size: 11px; color: #8fb8a8; }
    .nav-list { display: flex; flex-direction: column; gap: 4px; flex: 1; }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 10px 12px;
      border: none;
      border-radius: 10px;
      background: transparent;
      color: #b7d2c7;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      text-align: left;
      transition: background .15s, color .15s;
    }
    .nav-item:hover { background: var(--sidebar-hover); color: #fff; }
    .nav-item.active { background: var(--sidebar-active); color: #fff; }
    .sidebar-footer {
      border-top: 1px solid rgba(255,255,255,0.08);
      padding-top: 14px;
      margin-top: 14px;
    }
    .admin-chip { font-size: 12px; color: #9ec0b2; margin-bottom: 10px; padding: 0 6px; word-break: break-all; }

    .main-col { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .topbar {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 14px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .page-title { margin: 0; font-size: 18px; font-weight: 700; }
    .page-sub { margin: 2px 0 0; font-size: 12px; color: var(--muted); }
    .mobile-nav {
      display: none;
      gap: 6px;
      padding: 10px 16px;
      overflow-x: auto;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .mobile-nav .nav-pill {
      border: 1px solid var(--border);
      background: #fff;
      color: var(--text);
      padding: 7px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .mobile-nav .nav-pill.active {
      background: var(--primary);
      border-color: var(--primary);
      color: #fff;
    }

    .container { max-width: 1320px; width: 100%; margin: 0 auto; padding: 22px 24px; }

    .grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 18px; }
    .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-bottom: 18px; }
    @media (max-width: 1040px) {
      .grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .grid-2 { grid-template-columns: 1fr; }
    }
    @media (max-width: 820px) {
      .sidebar { display: none; }
      .mobile-nav { display: flex; }
      .container { padding: 16px; }
      .topbar { padding: 12px 16px; }
    }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 18px;
      margin-bottom: 16px;
      box-shadow: var(--shadow);
    }
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 14px;
      flex-wrap: wrap;
    }
    .card-title { margin: 0; font-size: 15px; font-weight: 700; }

    .kpi-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 16px 18px;
      box-shadow: var(--shadow);
      transition: border-color .15s, transform .1s;
    }
    .kpi-card.clickable { cursor: pointer; }
    .kpi-card.clickable:hover { border-color: var(--primary); transform: translateY(-1px); }
    .kpi-card.selected { border-color: var(--primary); background: #f2fbf7; box-shadow: 0 0 0 2px rgba(11, 110, 79, 0.14); }
    .kpi-label { font-size: 12px; color: var(--muted); font-weight: 600; display: flex; align-items: center; justify-content: space-between; }
    .kpi-val { font-size: 24px; font-weight: 800; margin-top: 6px; letter-spacing: -0.3px; }
    .kpi-sub { font-size: 12px; color: var(--muted); margin-top: 4px; }

    .toolbar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 14px; }
    .toolbar .grow { flex: 1; min-width: 180px; }
    .toolbar .w-auto { width: auto; min-width: 135px; }

    .period-pills { display: flex; flex-wrap: wrap; gap: 6px; }
    .period-pill {
      padding: 7px 13px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: #fff;
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
      cursor: pointer;
    }
    .period-pill.active {
      background: var(--primary);
      border-color: var(--primary);
      color: #fff;
    }

    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 11px 10px; border-bottom: 1px solid var(--border); text-align: left; vertical-align: middle; }
    th {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--muted);
      background: var(--surface-alt);
      font-weight: 700;
    }
    tbody tr:hover { background: #fafcfb; }

    .pill {
      display: inline-flex;
      align-items: center;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
    }
    .pill-green { background: var(--primary-soft); color: var(--primary); }
    .pill-amber { background: var(--amber-soft); color: var(--amber); }
    .pill-red { background: var(--danger-soft); color: var(--danger); }
    .pill-blue { background: var(--at-soft); color: var(--at); }
    .pill-gray { background: #eef2f0; color: var(--muted); }

    .toast {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: var(--sidebar);
      color: #fff;
      padding: 12px 18px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      box-shadow: 0 10px 24px rgba(0,0,0,0.2);
      z-index: 99;
    }
    .err { color: var(--danger); font-size: 13px; margin-top: 10px; }
    .muted { color: var(--muted); font-size: 12px; }
    tr.user-row { cursor: pointer; transition: background 0.12s; }
    tr.user-row:hover { background: #f8fafc; }
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(11, 31, 24, 0.58);
      backdrop-filter: blur(2px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 90;
    }
    .modal-backdrop.hidden { display: none; }
    .modal-dialog {
      background: var(--surface, #ffffff);
      color: var(--text, #0f241d);
      border: 1px solid var(--border);
      border-radius: 14px;
      width: 100%;
      max-width: 560px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 24px 48px rgba(0, 0, 0, 0.25);
    }
    .modal-header {
      padding: 18px 20px;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
    }
    .modal-header h3 { margin: 0; font-size: 17px; font-weight: 700; }
    .modal-close {
      background: transparent;
      border: 1px solid var(--border);
      border-radius: 8px;
      width: 30px;
      height: 30px;
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
      color: var(--muted);
    }
    .modal-body { padding: 18px 20px; display: flex; flex-direction: column; gap: 16px; }
    .modal-section {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px;
      background: #f8fafc;
    }
    .modal-section h4 { margin: 0 0 10px 0; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); }
    .quick-grid { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .info-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; font-size: 13px; }
    .info-label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; }
  </style>
</head>
<body>
  <div id="loginView" class="login-wrap">
    <div class="login-card">
      <div class="brand">
        <div class="brand-badge">EM</div>
        <div>
          <h1>EasyMoMo Admin</h1>
          <p>Operations, Revenue &amp; Agent Console</p>
        </div>
      </div>
      <form id="loginForm">
        <label for="loginEmail">Admin Email</label>
        <input id="loginEmail" type="email" placeholder="admin@easymomo.app" required />
        <label for="loginPassword">Password</label>
        <input id="loginPassword" type="password" placeholder="Enter password" required />
        <div id="loginError" class="err hidden"></div>
        <button type="submit" class="btn" style="width:100%; margin-top:18px; padding:11px;">Sign In to Console</button>
      </form>
    </div>
  </div>

  <div id="appView" class="shell hidden">
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-badge">EM</div>
        <div>
          <div class="title">EasyMoMo</div>
          <div class="sub">Admin Console</div>
        </div>
      </div>
      <nav class="nav-list" id="sidebarNav">
        <button class="nav-item active" data-tab="overview">Overview</button>
        <button class="nav-item" data-tab="payments">Payments &amp; Revenue</button>
        <button class="nav-item" data-tab="transactions">Transactions</button>
        <button class="nav-item" data-tab="users">Agents &amp; Trials</button>
        <button class="nav-item" data-tab="plans">Plans &amp; Bundles</button>
        <button class="nav-item" data-tab="flows">USSD Flows</button>
        <button class="nav-item" data-tab="settings">Settings</button>
      </nav>
      <div class="sidebar-footer">
        <div id="adminBadge" class="admin-chip"></div>
        <button id="logoutBtn" class="btn btn-outline btn-sm" style="width:100%;">Sign Out</button>
      </div>
    </aside>

    <div class="main-col">
      <header class="topbar">
        <div>
          <h2 id="pageTitle" class="page-title">Overview</h2>
          <p id="pageSub" class="page-sub">Platform KPIs, revenue summary, and live activity</p>
        </div>
        <button id="refreshBtn" class="btn btn-outline btn-sm">Refresh</button>
      </header>

      <div class="mobile-nav" id="mobileNav">
        <button class="nav-pill active" data-tab="overview">Overview</button>
        <button class="nav-pill" data-tab="payments">Payments</button>
        <button class="nav-pill" data-tab="transactions">Transactions</button>
        <button class="nav-pill" data-tab="users">Agents</button>
        <button class="nav-pill" data-tab="plans">Plans</button>
        <button class="nav-pill" data-tab="flows">USSD</button>
        <button class="nav-pill" data-tab="settings">Settings</button>
      </div>

      <main class="container">
        <div id="tabContent"></div>
      </main>
    </div>
  </div>

  <div id="userModal" class="modal-backdrop hidden">
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="userModalTitle">
      <div class="modal-header">
        <div>
          <h3 id="userModalTitle">Manage Account</h3>
          <div id="userModalSub" class="muted"></div>
        </div>
        <button id="userModalClose" class="modal-close" type="button" aria-label="Close">&times;</button>
      </div>
      <div id="userModalBody" class="modal-body"></div>
    </div>
  </div>
  <div id="toast" class="toast hidden"></div>
  <script src="/admin.js"></script>
</body>
</html>
`;

const ADMIN_JS = `(function() {
  const TOKEN_KEY = 'easymomo_admin_jwt';
  let token = localStorage.getItem(TOKEN_KEY) || '';
  let currentTab = 'overview';

  const paymentFilter = { period: 'daily', status: '', from: '', to: '', q: '', page: 1 };
  const txFilter = { period: 'daily', network: '', type: '', status: '', from: '', to: '', q: '', page: 1 };
  const userFilter = { q: '', status: '', page: 1 };

  const TAB_META = {
    overview: ['Overview', 'Platform KPIs, revenue summary, and live activity'],
    payments: ['Payments & Revenue', 'Track daily, weekly, monthly, and total Paystack subscription revenue'],
    transactions: ['Transactions', 'Dedicated agent MoMo & EVD transaction ledger with filters and CSV export'],
    users: ['Agents & Trials', 'Manage agent accounts, trial extensions, roles, and suspensions'],
    plans: ['Plans & Bundles', 'Configure Paystack subscription plans and data bundles'],
    flows: ['USSD Flows', 'Inspect USSD automation flow versions and verification status'],
    settings: ['Settings', 'Paystack keys, Google Sign-In, trial duration, and device limits']
  };

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.add('hidden'), 2800);
  }

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function fmtMoney(v) {
    return 'GHS ' + Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }

  function statusPill(st) {
    const s = String(st || '').toUpperCase();
    if (s === 'ACTIVE' || s === 'SUCCESS' || s === 'SUCCESSFUL') return '<span class="pill pill-green">' + esc(s) + '</span>';
    if (s === 'TRIAL' || s === 'PENDING' || s === 'PROCESSING' || s === 'AWAITING_VERIFICATION') return '<span class="pill pill-amber">' + esc(s) + '</span>';
    if (s === 'SUSPENDED' || s === 'FAILED' || s === 'EXPIRED' || s === 'CANCELLED') return '<span class="pill pill-red">' + esc(s) + '</span>';
    return '<span class="pill pill-gray">' + esc(s || 'NONE') + '</span>';
  }

  function networkPill(net) {
    const n = String(net || '').toUpperCase();
    if (n === 'MTN') return '<span class="pill pill-amber">MTN</span>';
    if (n === 'TELECEL') return '<span class="pill pill-red">Telecel</span>';
    if (n === 'AT') return '<span class="pill pill-blue">AT</span>';
    return '<span class="pill pill-gray">' + esc(n) + '</span>';
  }

  function downloadCsv(filename, rows) {
    const csv = rows.map(r => r.map(cell => '"' + String(cell ?? '').replace(/"/g, '""') + '"').join(',')).join('\\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function renderPagination(pg, prefix) {
    if (!pg || pg.total === 0) return '';
    const start = (pg.page - 1) * pg.limit + 1;
    const end = Math.min(pg.total, pg.page * pg.limit);
    return \`
      <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:14px; flex-wrap:wrap;">
        <div class="muted">Showing \${start}–\${end} of \${pg.total} • Page \${pg.page} of \${pg.totalPages}</div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-outline btn-sm" id="\${prefix}PrevPage" \${pg.page <= 1 ? 'disabled' : ''}>Previous</button>
          <button class="btn btn-outline btn-sm" id="\${prefix}NextPage" \${pg.page >= pg.totalPages ? 'disabled' : ''}>Next</button>
        </div>
      </div>
    \`;
  }

  function bindPagination(pg, prefix, filterObj, renderFn) {
    if (!pg) return;
    const prev = $(prefix + 'PrevPage');
    const next = $(prefix + 'NextPage');
    if (prev) prev.onclick = () => { if (pg.page > 1) { filterObj.page = pg.page - 1; renderFn(); } };
    if (next) next.onclick = () => { if (pg.page < pg.totalPages) { filterObj.page = pg.page + 1; renderFn(); } };
  }

  async function api(path, opts = {}) {
    const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    if (token) headers['Authorization'] = 'Bearer ' + token;
    const res = await fetch('/api' + path, Object.assign({}, opts, { headers }));
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      logout();
      throw new Error('Session expired. Please sign in again.');
    }
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Request failed (' + res.status + ')');
    }
    return data;
  }

  function logout() {
    token = '';
    localStorage.removeItem(TOKEN_KEY);
    $('appView').classList.add('hidden');
    $('loginView').classList.remove('hidden');
  }

  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('[data-tab]').forEach((el) => {
      el.classList.toggle('active', el.dataset.tab === tab);
    });
    const meta = TAB_META[tab] || ['Admin', ''];
    $('pageTitle').textContent = meta[0];
    $('pageSub').textContent = meta[1];
    loadTab(tab);
  }

  async function enterApp(user) {
    $('loginView').classList.add('hidden');
    $('appView').classList.remove('hidden');
    $('adminBadge').textContent = user ? (user.fullName + ' • ' + user.email) : 'Signed in as Admin';
    switchTab('overview');
  }

  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('loginError').classList.add('hidden');
    try {
      const data = await api('/admin/login', {
        method: 'POST',
        body: JSON.stringify({
          email: $('loginEmail').value.trim(),
          password: $('loginPassword').value,
        }),
      });
      token = data.token;
      localStorage.setItem(TOKEN_KEY, token);
      enterApp(data.user);
    } catch (err) {
      $('loginError').textContent = err.message;
      $('loginError').classList.remove('hidden');
    }
  });

  $('logoutBtn').addEventListener('click', logout);
  $('refreshBtn').addEventListener('click', () => loadTab(currentTab));
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  async function loadTab(tab) {
    const content = $('tabContent');
    content.innerHTML = '<div class="card muted">Loading ' + esc(tab) + '...</div>';
    try {
      if (tab === 'overview') await renderOverview();
      else if (tab === 'payments') await renderPayments();
      else if (tab === 'transactions') await renderTransactions();
      else if (tab === 'users') await renderUsers();
      else if (tab === 'plans') await renderPlansAndBundles();
      else if (tab === 'flows') await renderFlows();
      else if (tab === 'settings') await renderSettings();
    } catch (err) {
      content.innerHTML = '<div class="card err">' + esc(err.message) + '</div>';
    }
  }

  async function renderOverview() {
    const data = await api('/admin/overview');
    const k = data.kpis;
    const pb = data.paymentBreakdown || {
      daily: { amountGhs: 0, count: 0 },
      weekly: { amountGhs: 0, count: 0 },
      monthly: { amountGhs: 0, count: 0 },
      total: { amountGhs: k.subscriptionRevenueGhs, count: k.successfulPaymentsCount }
    };

    $('tabContent').innerHTML = \`
      <div class="grid-4">
        <div class="kpi-card">
          <div class="kpi-label">Total Agents</div>
          <div class="kpi-val num">\${k.totalAgents}</div>
          <div class="kpi-sub">\${k.activeAgents} active • \${k.suspendedAgents} suspended</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Subscriptions</div>
          <div class="kpi-val num">\${k.paidCount}</div>
          <div class="kpi-sub">\${k.trialCount} on trial • \${k.expiredCount} expired</div>
        </div>
        <div class="kpi-card clickable" id="ovGoTx">
          <div class="kpi-label">Agent Transactions</div>
          <div class="kpi-val num">\${fmtMoney(k.successfulTransactionVolumeGhs)}</div>
          <div class="kpi-sub">\${k.successfulTransactions} successful / \${k.totalTransactions} total</div>
        </div>
        <div class="kpi-card clickable" id="ovGoPay">
          <div class="kpi-label">All-Time Paystack Revenue</div>
          <div class="kpi-val num" style="color:var(--primary)">\${fmtMoney(pb.total.amountGhs)}</div>
          <div class="kpi-sub">\${pb.total.count} paid subscriptions</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Subscription Revenue Breakdown (Click to inspect)</h3>
          <button class="btn btn-outline btn-sm" id="ovViewPaymentsBtn">Open Payments Page</button>
        </div>
        <div class="grid-4" style="margin-bottom:0;">
          <div class="kpi-card clickable" data-jump-pay="daily">
            <div class="kpi-label">Today (Daily)</div>
            <div class="kpi-val num">\${fmtMoney(pb.daily.amountGhs)}</div>
            <div class="kpi-sub">\${pb.daily.count} payment(s)</div>
          </div>
          <div class="kpi-card clickable" data-jump-pay="weekly">
            <div class="kpi-label">This Week (7d)</div>
            <div class="kpi-val num">\${fmtMoney(pb.weekly.amountGhs)}</div>
            <div class="kpi-sub">\${pb.weekly.count} payment(s)</div>
          </div>
          <div class="kpi-card clickable" data-jump-pay="monthly">
            <div class="kpi-label">This Month</div>
            <div class="kpi-val num">\${fmtMoney(pb.monthly.amountGhs)}</div>
            <div class="kpi-sub">\${pb.monthly.count} payment(s)</div>
          </div>
          <div class="kpi-card clickable" data-jump-pay="all">
            <div class="kpi-label">All-Time Total</div>
            <div class="kpi-val num" style="color:var(--primary)">\${fmtMoney(pb.total.amountGhs)}</div>
            <div class="kpi-sub">\${pb.total.count} payment(s)</div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card" style="margin-bottom:0;">
          <div class="card-header">
            <h3 class="card-title">Recent Agents</h3>
            <button class="btn btn-outline btn-sm" id="ovViewUsersBtn">All Agents</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Agent</th><th>Plan</th><th>Joined</th></tr></thead>
              <tbody>
                \${data.recentUsers.map(u => \`
                  <tr>
                    <td><strong>\${esc(u.fullName)}</strong><div class="muted">\${esc(u.phone)}</div></td>
                    <td>\${statusPill(u.entitlement?.status)}</td>
                    <td class="muted">\${fmtDate(u.createdAt)}</td>
                  </tr>
                \`).join('') || '<tr><td colspan="3" class="muted">No agents yet</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card" style="margin-bottom:0;">
          <div class="card-header">
            <h3 class="card-title">Recent Transactions</h3>
            <button class="btn btn-outline btn-sm" id="ovViewTxBtn">All Transactions</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Agent</th><th>Type</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                \${data.recentTransactions.map(t => \`
                  <tr>
                    <td><strong>\${esc(t.user?.fullName || 'Agent')}</strong><div class="muted">\${esc(t.recipientNumber)}</div></td>
                    <td>\${networkPill(t.network)} <span class="muted">\${esc(t.transactionType)}</span></td>
                    <td class="num"><strong>\${fmtMoney(t.amount)}</strong></td>
                    <td>\${statusPill(t.status)}</td>
                  </tr>
                \`).join('') || '<tr><td colspan="4" class="muted">No transactions yet</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    \`;

    $('ovGoTx').onclick = () => switchTab('transactions');
    $('ovViewTxBtn').onclick = () => switchTab('transactions');
    $('ovGoPay').onclick = () => switchTab('payments');
    $('ovViewPaymentsBtn').onclick = () => switchTab('payments');
    $('ovViewUsersBtn').onclick = () => switchTab('users');
    document.querySelectorAll('[data-jump-pay]').forEach((card) => {
      card.onclick = () => {
        paymentFilter.period = card.dataset.jumpPay;
        switchTab('payments');
      };
    });
  }

  async function renderPayments() {
    const qs = new URLSearchParams({ period: paymentFilter.period, page: String(paymentFilter.page), limit: '25' });
    if (paymentFilter.status) qs.set('status', paymentFilter.status);
    if (paymentFilter.from) qs.set('from', paymentFilter.from);
    if (paymentFilter.to) qs.set('to', paymentFilter.to);
    if (paymentFilter.q) qs.set('q', paymentFilter.q);

    const data = await api('/admin/payments?' + qs.toString());
    const s = data.summary || {
      daily: { amountGhs: 0, count: 0 },
      weekly: { amountGhs: 0, count: 0 },
      monthly: { amountGhs: 0, count: 0 },
      total: { amountGhs: 0, count: 0 },
      filteredAmountGhs: 0,
      filteredSuccessCount: 0
    };
    const payments = data.payments || [];

    $('tabContent').innerHTML = \`
      <div class="grid-4">
        <div class="kpi-card clickable \${paymentFilter.period === 'daily' ? 'selected' : ''}" data-pay-period="daily">
          <div class="kpi-label">Daily Revenue (Today)</div>
          <div class="kpi-val num">\${fmtMoney(s.daily.amountGhs)}</div>
          <div class="kpi-sub">\${s.daily.count} successful payment(s)</div>
        </div>
        <div class="kpi-card clickable \${paymentFilter.period === 'weekly' ? 'selected' : ''}" data-pay-period="weekly">
          <div class="kpi-label">Weekly Revenue (7d)</div>
          <div class="kpi-val num">\${fmtMoney(s.weekly.amountGhs)}</div>
          <div class="kpi-sub">\${s.weekly.count} successful payment(s)</div>
        </div>
        <div class="kpi-card clickable \${paymentFilter.period === 'monthly' ? 'selected' : ''}" data-pay-period="monthly">
          <div class="kpi-label">Monthly Revenue</div>
          <div class="kpi-val num">\${fmtMoney(s.monthly.amountGhs)}</div>
          <div class="kpi-sub">\${s.monthly.count} successful payment(s)</div>
        </div>
        <div class="kpi-card clickable \${paymentFilter.period === 'all' ? 'selected' : ''}" data-pay-period="all">
          <div class="kpi-label">All-Time Revenue</div>
          <div class="kpi-val num" style="color:var(--primary)">\${fmtMoney(s.total.amountGhs)}</div>
          <div class="kpi-sub">\${s.total.count} total payment(s)</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Subscription Payments</h3>
            <div class="muted">Filtered successful total: <strong class="num">\${fmtMoney(s.filteredAmountGhs)}</strong> (\${s.filteredSuccessCount} paid)</div>
          </div>
          <button class="btn btn-outline btn-sm" id="exportPayCsvBtn">Export CSV</button>
        </div>

        <div class="toolbar">
          <div class="period-pills">
            <button class="period-pill \${paymentFilter.period === 'daily' ? 'active' : ''}" data-pay-period="daily">Today</button>
            <button class="period-pill \${paymentFilter.period === 'weekly' ? 'active' : ''}" data-pay-period="weekly">This Week</button>
            <button class="period-pill \${paymentFilter.period === 'monthly' ? 'active' : ''}" data-pay-period="monthly">This Month</button>
            <button class="period-pill \${paymentFilter.period === 'all' ? 'active' : ''}" data-pay-period="all">All Time</button>
            <button class="period-pill \${paymentFilter.period === 'custom' ? 'active' : ''}" data-pay-period="custom">Custom</button>
          </div>
          <input id="paySearchInput" class="grow" placeholder="Search agent, email, or Paystack ref..." value="\${esc(paymentFilter.q)}" />
          <select id="payStatusSelect" class="w-auto">
            <option value="">All Statuses</option>
            <option value="SUCCESS" \${paymentFilter.status === 'SUCCESS' ? 'selected' : ''}>Success</option>
            <option value="PENDING" \${paymentFilter.status === 'PENDING' ? 'selected' : ''}>Pending</option>
            <option value="FAILED" \${paymentFilter.status === 'FAILED' ? 'selected' : ''}>Failed</option>
          </select>
          <button id="payFilterBtn" class="btn btn-sm">Apply</button>
        </div>

        <div id="payCustomDates" class="toolbar \${paymentFilter.period === 'custom' ? '' : 'hidden'}">
          <label style="margin:0;">From</label>
          <input id="payFromDate" type="date" class="w-auto" value="\${esc(paymentFilter.from)}" />
          <label style="margin:0;">To</label>
          <input id="payToDate" type="date" class="w-auto" value="\${esc(paymentFilter.to)}" />
          <button id="payCustomApplyBtn" class="btn btn-sm">Apply Dates</button>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Agent</th><th>Plan</th><th>Reference</th><th>Channel</th><th>Amount</th><th>Status</th></tr>
            </thead>
            <tbody>
              \${payments.map(p => \`
                <tr>
                  <td class="muted">\${fmtDate(p.paidAt || p.createdAt)}</td>
                  <td><strong>\${esc(p.user?.fullName || '—')}</strong><div class="muted">\${esc(p.user?.email || p.user?.phone || '')}</div></td>
                  <td>\${esc(p.plan?.name || p.plan?.code || '—')}</td>
                  <td class="muted num">\${esc(p.reference)}</td>
                  <td>\${esc(p.channel || 'Paystack')}</td>
                  <td class="num"><strong>\${esc(p.currency)} \${Number(p.amount).toFixed(2)}</strong></td>
                  <td>\${statusPill(p.status)}</td>
                </tr>
              \`).join('') || '<tr><td colspan="7" class="muted">No payments match the selected filters.</td></tr>'}
            </tbody>
          </table>
        </div>
        \${renderPagination(data.pagination, 'pay')}
      </div>
    \`;

    bindPagination(data.pagination, 'pay', paymentFilter, renderPayments);
    document.querySelectorAll('[data-pay-period]').forEach((el) => {
      el.onclick = () => {
        paymentFilter.period = el.dataset.payPeriod;
        paymentFilter.page = 1;
        if (paymentFilter.period === 'custom' && !paymentFilter.from) {
          const today = new Date().toISOString().slice(0, 10);
          paymentFilter.from = today;
          paymentFilter.to = today;
        }
        renderPayments();
      };
    });
    const applyPayFilters = () => {
      paymentFilter.q = $('paySearchInput').value.trim();
      paymentFilter.status = $('payStatusSelect').value;
      paymentFilter.page = 1;
      if (paymentFilter.period === 'custom') {
        paymentFilter.from = $('payFromDate').value;
        paymentFilter.to = $('payToDate').value;
      }
      renderPayments();
    };
    $('payFilterBtn').onclick = applyPayFilters;
    $('payCustomApplyBtn').onclick = applyPayFilters;
    $('exportPayCsvBtn').onclick = () => {
      const rows = [['Date', 'Agent', 'Email', 'Plan', 'Reference', 'Channel', 'Currency', 'Amount', 'Status']];
      payments.forEach(p => rows.push([
        p.paidAt || p.createdAt, p.user?.fullName || '', p.user?.email || '', p.plan?.name || '',
        p.reference, p.channel || 'Paystack', p.currency, Number(p.amount).toFixed(2), p.status
      ]));
      downloadCsv('easymomo-payments-' + paymentFilter.period + '.csv', rows);
    };
  }

  async function renderTransactions() {
    const qs = new URLSearchParams({ period: txFilter.period, page: String(txFilter.page), limit: '25' });
    if (txFilter.network) qs.set('network', txFilter.network);
    if (txFilter.type) qs.set('type', txFilter.type);
    if (txFilter.status) qs.set('status', txFilter.status);
    if (txFilter.from) qs.set('from', txFilter.from);
    if (txFilter.to) qs.set('to', txFilter.to);
    if (txFilter.q) qs.set('q', txFilter.q);

    const data = await api('/admin/transactions?' + qs.toString());
    const s = data.summary || {
      totalCount: 0, successfulCount: 0, totalVolumeGhs: 0,
      mtnVolumeGhs: 0, mtnCount: 0, telecelVolumeGhs: 0, telecelCount: 0, atVolumeGhs: 0, atCount: 0
    };
    const transactions = data.transactions || [];

    $('tabContent').innerHTML = \`
      <div class="grid-4">
        <div class="kpi-card">
          <div class="kpi-label">Successful Volume</div>
          <div class="kpi-val num" style="color:var(--primary)">\${fmtMoney(s.totalVolumeGhs)}</div>
          <div class="kpi-sub">\${s.successfulCount} successful / \${s.totalCount} total</div>
        </div>
        <div class="kpi-card clickable \${txFilter.network === 'MTN' ? 'selected' : ''}" data-tx-net="MTN">
          <div class="kpi-label">MTN MoMo</div>
          <div class="kpi-val num" style="color:#b45309">\${fmtMoney(s.mtnVolumeGhs)}</div>
          <div class="kpi-sub">\${s.mtnCount} successful tx</div>
        </div>
        <div class="kpi-card clickable \${txFilter.network === 'TELECEL' ? 'selected' : ''}" data-tx-net="TELECEL">
          <div class="kpi-label">Telecel Cash</div>
          <div class="kpi-val num" style="color:var(--telecel)">\${fmtMoney(s.telecelVolumeGhs)}</div>
          <div class="kpi-sub">\${s.telecelCount} successful tx</div>
        </div>
        <div class="kpi-card clickable \${txFilter.network === 'AT' ? 'selected' : ''}" data-tx-net="AT">
          <div class="kpi-label">AT Money</div>
          <div class="kpi-val num" style="color:var(--at)">\${fmtMoney(s.atVolumeGhs)}</div>
          <div class="kpi-sub">\${s.atCount} successful tx</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Agent Transactions</h3>
            <div class="muted">Paginated agent transaction ledger</div>
          </div>
          <button class="btn btn-outline btn-sm" id="exportTxCsvBtn">Export CSV</button>
        </div>

        <div class="toolbar">
          <div class="period-pills">
            <button class="period-pill \${txFilter.period === 'daily' ? 'active' : ''}" data-tx-period="daily">Today</button>
            <button class="period-pill \${txFilter.period === 'weekly' ? 'active' : ''}" data-tx-period="weekly">This Week</button>
            <button class="period-pill \${txFilter.period === 'monthly' ? 'active' : ''}" data-tx-period="monthly">This Month</button>
            <button class="period-pill \${txFilter.period === 'all' ? 'active' : ''}" data-tx-period="all">All Time</button>
            <button class="period-pill \${txFilter.period === 'custom' ? 'active' : ''}" data-tx-period="custom">Custom</button>
          </div>
          <input id="txSearchInput" class="grow" placeholder="Search agent, recipient, or reference..." value="\${esc(txFilter.q)}" />
          <select id="txNetSelect" class="w-auto">
            <option value="">All Networks</option>
            <option value="MTN" \${txFilter.network === 'MTN' ? 'selected' : ''}>MTN</option>
            <option value="TELECEL" \${txFilter.network === 'TELECEL' ? 'selected' : ''}>Telecel</option>
            <option value="AT" \${txFilter.network === 'AT' ? 'selected' : ''}>AT</option>
          </select>
          <select id="txTypeSelect" class="w-auto">
            <option value="">All Types</option>
            <option value="CASH_IN" \${txFilter.type === 'CASH_IN' ? 'selected' : ''}>Cash In</option>
            <option value="CASH_OUT" \${txFilter.type === 'CASH_OUT' ? 'selected' : ''}>Cash Out</option>
            <option value="DATA" \${txFilter.type === 'DATA' ? 'selected' : ''}>Data</option>
            <option value="AIRTIME" \${txFilter.type === 'AIRTIME' ? 'selected' : ''}>Airtime</option>
            <option value="EVD_AIRTIME" \${txFilter.type === 'EVD_AIRTIME' ? 'selected' : ''}>EVD Airtime</option>
            <option value="EVD_BUNDLE" \${txFilter.type === 'EVD_BUNDLE' ? 'selected' : ''}>EVD Bundle</option>
            <option value="GIG" \${txFilter.type === 'GIG' ? 'selected' : ''}>GIG</option>
            <option value="MERCHANT_PAY" \${txFilter.type === 'MERCHANT_PAY' ? 'selected' : ''}>Merchant Pay</option>
          </select>
          <select id="txStatusSelect" class="w-auto">
            <option value="">All Statuses</option>
            <option value="SUCCESSFUL" \${txFilter.status === 'SUCCESSFUL' ? 'selected' : ''}>Successful</option>
            <option value="FAILED" \${txFilter.status === 'FAILED' ? 'selected' : ''}>Failed</option>
            <option value="UNKNOWN" \${txFilter.status === 'UNKNOWN' ? 'selected' : ''}>Pending / Unknown</option>
            <option value="CANCELLED" \${txFilter.status === 'CANCELLED' ? 'selected' : ''}>Cancelled</option>
          </select>
          <button id="txFilterBtn" class="btn btn-sm">Apply</button>
        </div>

        <div id="txCustomDates" class="toolbar \${txFilter.period === 'custom' ? '' : 'hidden'}">
          <label style="margin:0;">From</label>
          <input id="txFromDate" type="date" class="w-auto" value="\${esc(txFilter.from)}" />
          <label style="margin:0;">To</label>
          <input id="txToDate" type="date" class="w-auto" value="\${esc(txFilter.to)}" />
          <button id="txCustomApplyBtn" class="btn btn-sm">Apply Dates</button>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Agent</th><th>Network</th><th>Type</th><th>Recipient</th><th>Reference</th><th>Amount</th><th>Status</th></tr>
            </thead>
            <tbody>
              \${transactions.map(t => \`
                <tr>
                  <td class="muted">\${fmtDate(t.createdAt)}</td>
                  <td><strong>\${esc(t.user?.fullName || 'Agent')}</strong><div class="muted">\${esc(t.user?.phone || '')}</div></td>
                  <td>\${networkPill(t.network)}</td>
                  <td>\${esc(t.transactionType)}</td>
                  <td class="num">\${esc(t.recipientNumber)}</td>
                  <td class="muted num">\${esc(t.providerReference || '—')}</td>
                  <td class="num"><strong>\${fmtMoney(t.amount)}</strong></td>
                  <td>\${statusPill(t.status)}</td>
                </tr>
              \`).join('') || '<tr><td colspan="8" class="muted">No transactions match the selected filters.</td></tr>'}
            </tbody>
          </table>
        </div>
        \${renderPagination(data.pagination, 'tx')}
      </div>
    \`;

    bindPagination(data.pagination, 'tx', txFilter, renderTransactions);
    document.querySelectorAll('[data-tx-period]').forEach((el) => {
      el.onclick = () => {
        txFilter.period = el.dataset.txPeriod;
        txFilter.page = 1;
        if (txFilter.period === 'custom' && !txFilter.from) {
          const today = new Date().toISOString().slice(0, 10);
          txFilter.from = today;
          txFilter.to = today;
        }
        renderTransactions();
      };
    });
    document.querySelectorAll('[data-tx-net]').forEach((el) => {
      el.onclick = () => {
        txFilter.network = txFilter.network === el.dataset.txNet ? '' : el.dataset.txNet;
        txFilter.page = 1;
        renderTransactions();
      };
    });
    const applyTxFilters = () => {
      txFilter.q = $('txSearchInput').value.trim();
      txFilter.network = $('txNetSelect').value;
      txFilter.type = $('txTypeSelect').value;
      txFilter.status = $('txStatusSelect').value;
      txFilter.page = 1;
      if (txFilter.period === 'custom') {
        txFilter.from = $('txFromDate').value;
        txFilter.to = $('txToDate').value;
      }
      renderTransactions();
    };
    $('txFilterBtn').onclick = applyTxFilters;
    $('txCustomApplyBtn').onclick = applyTxFilters;
    $('exportTxCsvBtn').onclick = () => {
      const rows = [['Date', 'Agent', 'Agent Phone', 'Network', 'Type', 'Recipient', 'Reference', 'Amount', 'Status']];
      transactions.forEach(t => rows.push([
        t.createdAt, t.user?.fullName || '', t.user?.phone || '', t.network,
        t.transactionType, t.recipientNumber, t.providerReference || '', Number(t.amount).toFixed(2), t.status
      ]));
      downloadCsv('easymomo-transactions-' + txFilter.period + '.csv', rows);
    };
  }

  async function renderUsers() {
    const qs = new URLSearchParams({ page: String(userFilter.page), limit: '25' });
    if (userFilter.q) qs.set('q', userFilter.q);
    if (userFilter.status) qs.set('status', userFilter.status);
    const data = await api('/admin/users?' + qs.toString());
    const users = data.users || [];

    $('tabContent').innerHTML = \`
      <div class="card">
        <div class="card-header"><h3 class="card-title">Registered Agents &amp; Entitlements</h3></div>
        <div class="toolbar">
          <input id="userSearchInput" class="grow" placeholder="Search name, email, or phone..." value="\${esc(userFilter.q)}" />
          <select id="userStatusSelect" class="w-auto">
            <option value="">All Statuses</option>
            <option value="ACTIVE" \${userFilter.status === 'ACTIVE' ? 'selected' : ''}>Active</option>
            <option value="SUSPENDED" \${userFilter.status === 'SUSPENDED' ? 'selected' : ''}>Suspended</option>
          </select>
          <button id="userFilterBtn" class="btn btn-sm">Filter</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Agent</th><th>Role</th><th>Account</th><th>Entitlement</th><th>Activity</th><th>Actions</th></tr></thead>
            <tbody>
              \${users.map(u => \`
                <tr class="user-row" data-open-user="\${u.id}">
                  <td><strong>\${esc(u.fullName)}</strong><div class="muted">\${esc(u.email)} • \${esc(u.phone)}</div></td>
                  <td><span class="pill \${u.role === 'ADMIN' ? 'pill-amber' : 'pill-gray'}">\${esc(u.role)}</span></td>
                  <td>\${statusPill(u.accountStatus)}</td>
                  <td>\${statusPill(u.entitlement?.status)}<div class="muted">\${u.entitlement?.paidUntil ? 'Paid until ' + fmtDate(u.entitlement.paidUntil) : (u.entitlement?.trialExpiresAt ? 'Trial ends ' + fmtDate(u.entitlement.trialExpiresAt) : '')}</div></td>
                  <td class="muted">\${u._count.transactions} tx • \${u._count.payments} pay</td>
                  <td>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                      <button class="btn btn-sm" data-manage-user="\${u.id}">Manage</button>
                      <button class="btn btn-outline btn-sm" data-extend-trial="\${u.id}">+30d Sub</button>
                      <button class="btn btn-danger btn-sm" data-delete-user="\${u.id}" data-user-email="\${esc(u.email)}">Delete</button>
                    </div>
                  </td>
                </tr>
              \`).join('') || '<tr><td colspan="6" class="muted">No matching agents</td></tr>'}
            </tbody>
          </table>
        </div>
        \${renderPagination(data.pagination, 'user')}
      </div>
    \`;

    const usersById = new Map(users.map(u => [u.id, u]));

    function closeUserModal() {
      $('userModal').classList.add('hidden');
    }

    $('userModalClose').onclick = closeUserModal;
    $('userModal').onclick = (e) => {
      if (e.target === $('userModal')) closeUserModal();
    };

    function openUserModal(u) {
      if (!u) return;
      $('userModalTitle').textContent = u.fullName;
      $('userModalSub').textContent = u.email + ' • ' + u.phone;
      const ent = u.entitlement;
      const expiryText = ent?.paidUntil
        ? 'Paid until ' + fmtDate(ent.paidUntil)
        : (ent?.trialExpiresAt ? 'Trial ends ' + fmtDate(ent.trialExpiresAt) : 'No active expiry');

      $('userModalBody').innerHTML = \`
        <div class="info-grid">
          <div><div class="info-label">Account Status</div><div style="margin-top:4px;">\${statusPill(u.accountStatus)}</div></div>
          <div><div class="info-label">Role</div><div style="margin-top:4px;"><span class="pill \${u.role === 'ADMIN' ? 'pill-amber' : 'pill-gray'}">\${esc(u.role)}</span></div></div>
          <div><div class="info-label">Entitlement</div><div style="margin-top:4px;">\${statusPill(ent?.status)} <span class="muted">\${esc(expiryText)}</span></div></div>
          <div><div class="info-label">Activity</div><div style="margin-top:4px;">\${u._count.transactions} tx • \${u._count.payments} payments</div></div>
        </div>

        <div class="modal-section">
          <h4>Grant Subscription / Days</h4>
          <div class="quick-grid">
            <button class="btn btn-outline btn-sm" data-grant-days="7" data-grant-mode="ACTIVE">+7 Days</button>
            <button class="btn btn-sm" data-grant-days="30" data-grant-mode="ACTIVE">+30 Days (1 Mo)</button>
            <button class="btn btn-sm" data-grant-days="90" data-grant-mode="ACTIVE">+90 Days (3 Mos)</button>
            <button class="btn btn-outline btn-sm" data-grant-days="180" data-grant-mode="ACTIVE">+180 Days (6 Mos)</button>
            <button class="btn btn-outline btn-sm" data-grant-days="365" data-grant-mode="ACTIVE">+365 Days (1 Yr)</button>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <input id="modalSubDays" type="number" min="1" max="3650" value="30" style="width:95px;" />
            <select id="modalSubMode" style="flex:1; min-width:170px;">
              <option value="ACTIVE">Paid Subscription (ACTIVE)</option>
              <option value="TRIAL">Trial Extension (TRIAL)</option>
            </select>
            <button id="modalApplyDaysBtn" class="btn btn-sm">Apply Days</button>
          </div>
        </div>

        <div class="modal-section">
          <h4>Account Controls</h4>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button id="modalToggleStatusBtn" class="btn btn-sm \${u.accountStatus === 'ACTIVE' ? 'btn-amber' : ''}">
              \${u.accountStatus === 'ACTIVE' ? 'Suspend Account' : 'Activate Account'}
            </button>
            <button id="modalToggleRoleBtn" class="btn btn-outline btn-sm">
              \${u.role === 'ADMIN' ? 'Demote to Agent' : 'Promote to Admin'}
            </button>
            <button id="modalDeleteBtn" class="btn btn-danger btn-sm">Delete Account</button>
          </div>
        </div>
      \`;

      $('userModal').classList.remove('hidden');

      async function applyDays(days, mode) {
        const parsed = Number(days);
        if (!Number.isInteger(parsed) || parsed < 1 || parsed > 3650) {
          showToast('Enter a valid number of days (1 - 3650)');
          return;
        }
        try {
          await api('/admin/users/' + u.id + '/subscription', {
            method: 'POST',
            body: JSON.stringify({ days: parsed, mode }),
          });
          showToast((mode === 'ACTIVE' ? 'Added ' + parsed + ' subscription days' : 'Extended trial by ' + parsed + ' days') + ' for ' + u.fullName);
          closeUserModal();
          renderUsers();
        } catch (err) {
          showToast(err.message || 'Failed to update subscription');
        }
      }

      document.querySelectorAll('#userModalBody [data-grant-days]').forEach((b) => {
        b.onclick = () => applyDays(b.dataset.grantDays, b.dataset.grantMode || 'ACTIVE');
      });

      $('modalApplyDaysBtn').onclick = () => {
        applyDays($('modalSubDays').value, $('modalSubMode').value);
      };

      $('modalToggleStatusBtn').onclick = async () => {
        const nextStatus = u.accountStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        try {
          await api('/admin/users/' + u.id + '/status', {
            method: 'PATCH',
            body: JSON.stringify({ accountStatus: nextStatus }),
          });
          showToast('Account ' + (nextStatus === 'SUSPENDED' ? 'suspended' : 'activated'));
          closeUserModal();
          renderUsers();
        } catch (err) {
          showToast(err.message || 'Failed to update status');
        }
      };

      $('modalToggleRoleBtn').onclick = async () => {
        const nextRole = u.role === 'ADMIN' ? 'AGENT' : 'ADMIN';
        try {
          await api('/admin/users/' + u.id + '/role', {
            method: 'PATCH',
            body: JSON.stringify({ role: nextRole }),
          });
          showToast('Updated role to ' + nextRole);
          closeUserModal();
          renderUsers();
        } catch (err) {
          showToast(err.message || 'Failed to update role');
        }
      };

      $('modalDeleteBtn').onclick = async () => {
        if (!confirm('Permanently delete account "' + u.email + '"? This will remove their profile, transactions, and payment records.')) {
          return;
        }
        try {
          await api('/admin/users/' + u.id, { method: 'DELETE' });
          showToast('Deleted account ' + u.email);
          closeUserModal();
          renderUsers();
        } catch (err) {
          showToast(err.message || 'Failed to delete account');
        }
      };
    }

    bindPagination(data.pagination, 'user', userFilter, renderUsers);
    $('userFilterBtn').onclick = () => {
      userFilter.q = $('userSearchInput').value.trim();
      userFilter.status = $('userStatusSelect').value;
      userFilter.page = 1;
      renderUsers();
    };
    document.querySelectorAll('[data-open-user]').forEach((row) => {
      row.onclick = (e) => {
        if (e.target.closest('button')) return;
        openUserModal(usersById.get(row.dataset.openUser));
      };
    });
    document.querySelectorAll('[data-manage-user]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        openUserModal(usersById.get(btn.dataset.manageUser));
      };
    });
    document.querySelectorAll('[data-extend-trial]').forEach((btn) => {
      btn.onclick = async (e) => {
        e.stopPropagation();
        try {
          await api('/admin/users/' + btn.dataset.extendTrial + '/subscription', {
            method: 'POST',
            body: JSON.stringify({ days: 30, mode: 'ACTIVE' }),
          });
          showToast('Added 30 subscription days');
          renderUsers();
        } catch (err) {
          showToast(err.message || 'Failed to add subscription days');
        }
      };
    });
    document.querySelectorAll('[data-delete-user]').forEach((btn) => {
      btn.onclick = async (e) => {
        e.stopPropagation();
        const email = btn.dataset.userEmail || 'this user';
        if (!confirm('Permanently delete account "' + email + '"? This will remove their profile, transactions, and payment records.')) {
          return;
        }
        try {
          await api('/admin/users/' + btn.dataset.deleteUser, { method: 'DELETE' });
          showToast('Deleted account ' + email);
          renderUsers();
        } catch (err) {
          showToast(err.message);
        }
      };
    });
  }

  async function renderPlansAndBundles() {
    const [{ plans }, { bundles }] = await Promise.all([api('/admin/plans'), api('/admin/bundles')]);
    $('tabContent').innerHTML = \`
      <div class="card">
        <div class="card-header"><h3 class="card-title">Subscription Plans</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Code</th><th>Name</th><th>Interval</th><th>Days</th><th>Price (GHS)</th><th>Active</th><th>Save</th></tr></thead>
            <tbody>
              \${plans.map(p => \`
                <tr>
                  <td><strong>\${esc(p.code)}</strong></td>
                  <td><input id="pname_\${p.id}" value="\${esc(p.name)}" /></td>
                  <td>\${esc(p.billingInterval)}</td>
                  <td><input id="pdays_\${p.id}" type="number" value="\${p.durationDays}" style="width:90px" /></td>
                  <td><input id="pprice_\${p.id}" type="number" step="0.01" value="\${Number(p.price).toFixed(2)}" style="width:110px" /></td>
                  <td><select id="pact_\${p.id}" style="width:90px"><option value="true" \${p.active ? 'selected' : ''}>Yes</option><option value="false" \${!p.active ? 'selected' : ''}>No</option></select></td>
                  <td><button class="btn btn-sm" data-save-plan="\${p.id}" data-code="\${esc(p.code)}" data-interval="\${esc(p.billingInterval)}" data-currency="\${esc(p.currency)}">Save</button></td>
                </tr>
              \`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3 class="card-title">Data Bundles</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Network</th><th>Bundle</th><th>Allowance</th><th>Price</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              \${bundles.map(b => \`
                <tr>
                  <td>\${networkPill(b.network)}</td>
                  <td><strong>\${esc(b.name)}</strong></td>
                  <td>\${esc(b.allowance)}</td>
                  <td class="num">GHS \${Number(b.price).toFixed(2)}</td>
                  <td>\${b.active ? statusPill('ACTIVE') : statusPill('SUSPENDED')}</td>
                  <td><button class="btn btn-outline btn-sm" data-toggle-bundle="\${b.id}" data-next-active="\${!b.active}">\${b.active ? 'Disable' : 'Enable'}</button></td>
                </tr>
              \`).join('') || '<tr><td colspan="6" class="muted">No bundles configured</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    \`;

    document.querySelectorAll('[data-save-plan]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.dataset.savePlan;
        try {
          await api('/admin/plans', {
            method: 'PUT',
            body: JSON.stringify({
              code: btn.dataset.code,
              name: $('pname_' + id).value.trim(),
              billingInterval: btn.dataset.interval,
              currency: btn.dataset.currency,
              durationDays: Number($('pdays_' + id).value),
              price: Number($('pprice_' + id).value),
              active: $('pact_' + id).value === 'true',
            }),
          });
          showToast('Subscription plan saved');
          renderPlansAndBundles();
        } catch (err) {
          showToast(err.message || 'Failed to save plan');
        }
      };
    });

    document.querySelectorAll('[data-toggle-bundle]').forEach((btn) => {
      btn.onclick = async () => {
        await api('/admin/bundles/' + btn.dataset.toggleBundle, {
          method: 'PATCH',
          body: JSON.stringify({ active: btn.dataset.nextActive === 'true' }),
        });
        showToast('Updated bundle status');
        renderPlansAndBundles();
      };
    });
  }

  async function renderFlows() {
    const { flows } = await api('/admin/ussd-flows');
    $('tabContent').innerHTML = \`
      <div class="card">
        <div class="card-header"><h3 class="card-title">USSD Flow Profiles</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Network</th><th>Type</th><th>Version</th><th>Entry Code</th><th>Verified</th><th>Enabled</th></tr></thead>
            <tbody>
              \${flows.map(f => \`
                <tr>
                  <td>\${networkPill(f.network)}</td>
                  <td><strong>\${esc(f.transactionType)}</strong></td>
                  <td class="num">v\${f.version}</td>
                  <td><code>\${esc(f.configuration?.entryCode || f.configuration?.entry_code || '—')}</code></td>
                  <td>\${f.verifiedWithSim ? statusPill('ACTIVE') : statusPill('PENDING')}</td>
                  <td>\${f.enabled ? statusPill('ACTIVE') : statusPill('SUSPENDED')}</td>
                </tr>
              \`).join('') || '<tr><td colspan="6" class="muted">No USSD flows found in database</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    \`;
  }

  async function renderSettings() {
    const { settings } = await api('/admin/settings');
    const paystackKeys = settings.filter(s => s.key.startsWith('PAYSTACK_'));
    const platformKeys = settings.filter(s => !s.key.startsWith('PAYSTACK_'));

    function renderGroup(title, items) {
      return \`
        <div class="card">
          <div class="card-header"><h3 class="card-title">\${title}</h3></div>
          \${items.map(item => \`
            <div style="margin-bottom:14px;">
              <label for="set_\${item.key}">\${esc(item.label)} <span class="muted">(\${esc(item.key)})</span></label>
              <input id="set_\${item.key}" type="\${item.isSecret ? 'password' : 'text'}" data-setting-key="\${esc(item.key)}" data-is-secret="\${item.isSecret}" placeholder="\${item.isSecret && item.hasValue ? 'Configured (' + esc(item.maskedValue) + ') — leave blank to keep' : 'Enter value'}" value="\${item.isSecret ? '' : esc(item.value)}" />
              <div class="muted" style="margin-top:4px;">\${esc(item.description)}</div>
            </div>
          \`).join('')}
        </div>
      \`;
    }

    $('tabContent').innerHTML = \`
      \${renderGroup('Paystack Configuration', paystackKeys)}
      \${renderGroup('Platform &amp; Auth Settings', platformKeys)}
      <button id="saveSettingsBtn" class="btn">Save All Settings</button>
    \`;

    $('saveSettingsBtn').onclick = async () => {
      const payload = [];
      document.querySelectorAll('[data-setting-key]').forEach((input) => {
        const key = input.dataset.settingKey;
        const isSecret = input.dataset.isSecret === 'true';
        const val = input.value;
        if (isSecret && !val.trim()) return;
        payload.push({ key, value: val });
      });
      await api('/admin/settings', { method: 'PUT', body: JSON.stringify({ settings: payload }) });
      showToast('Settings saved successfully');
      renderSettings();
    };
  }

  if (token) {
    enterApp(null);
  }
})();
`;

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b6e4f"/>
      <stop offset="100%" stop-color="#10986d"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="16" fill="url(#g)"/>
  <circle cx="50" cy="14" r="6" fill="#ffcc00"/>
  <text x="32" y="42" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="26" font-weight="800" fill="#ffffff">EM</text>
</svg>`;

router.get('/favicon.svg', (_req, res) => {
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.status(200).send(FAVICON_SVG);
});

router.get('/favicon.ico', (_req, res) => {
  res.redirect(302, '/favicon.svg');
});

router.get('/', (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(ADMIN_HTML);
});

router.get('/admin', (_req, res) => {
  res.redirect('/');
});

router.get('/admin.js', (_req, res) => {
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.status(200).send(ADMIN_JS);
});

export default router;
