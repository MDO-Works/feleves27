(() => {
  'use strict';

  const STORAGE_KEY = 'fityma-demo-state-hu-v1';
  const page = document.body.dataset.page || 'web';
  const app = document.getElementById('app');
  const modalRoot = document.getElementById('modal-root');
  const toastRoot = document.getElementById('toast-root');

  const ICONS = {
    bank: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M3 10h18"/><path d="M5 6l7-3 7 3"/><path d="M4 10v11"/><path d="M20 10v11"/><path d="M8 14v3"/><path d="M12 14v3"/><path d="M16 14v3"/></svg>`,
    home: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    send: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>`,
    plus: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    card: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
    activity: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    user: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    shield: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    bell: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    arrowDown: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>`,
    arrowUp: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
    bag: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    food: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>`,
    car: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`,
    receipt: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    check: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    alert: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    search: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    lock: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    grid: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`
  };

  const money = (value) => new Intl.NumberFormat('hu-HU', {
    style: 'currency',
    currency: 'HUF',
    maximumFractionDigits: 0
  }).format(value).replace(/\u00a0/g, ' ');

  const dateAgo = (days, hours = 12, minutes = 0) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(hours, minutes, 0, 0);
    return d.toISOString();
  };

  const shortDate = (iso) => new Intl.DateTimeFormat('hu-HU', {
    month: 'short',
    day: '2-digit'
  }).format(new Date(iso));

  const dateTime = (iso) => new Intl.DateTimeFormat('hu-HU', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(iso));

  const fullHeaderDate = () => new Intl.DateTimeFormat('hu-HU', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date()).toUpperCase();

  const greetingText = () => {
    const hour = new Date().getHours();
    if (hour < 10) return 'Jó reggelt, Imre!';
    if (hour < 18) return 'Szép napot, Imre!';
    return 'Szép estét, Imre!';
  };

  const seedState = () => ({
    balance: 2845620,
    cardFrozen: false,
    cardLimit: 250000,
    spending: {
      Vásárlás: 42500,
      Étkezés: 28000,
      Közlekedés: 22400,
      Számlák: 19000
    },
    transactions: [
      { id: 'TX-73019', name: 'Tesco Szupermarket', category: 'Vásárlás', amount: -12450, date: dateAgo(0, 11, 32), detail: 'Kártyás fizetés · Budapest' },
      { id: 'TX-73018', name: 'Havi munkabér', category: 'Bevétel', amount: 485000, date: dateAgo(0, 8, 15), detail: 'Bejövő átutalás' },
      { id: 'TX-73017', name: 'Shell Üzemanyag', category: 'Közlekedés', amount: -18200, date: dateAgo(1, 17, 20), detail: 'Kártyás fizetés · Budapest' },
      { id: 'TX-73016', name: 'Netflix', category: 'Számlák', amount: -3990, date: dateAgo(2, 9, 10), detail: 'Ismétlődő előfizetés' },
      { id: 'TX-73015', name: 'Ebédlő 21', category: 'Étkezés', amount: -6850, date: dateAgo(2, 13, 5), detail: 'Kártyás fizetés · Budapest' },
      { id: 'TX-73014', name: 'Kovács Anna', category: 'Bevétel', amount: 25000, date: dateAgo(3, 18, 44), detail: 'Bejövő átutalás' },
      { id: 'TX-73013', name: 'MediaMarkt', category: 'Vásárlás', amount: -45990, date: dateAgo(4, 15, 20), detail: 'Kártyás fizetés · Esztergom' },
      { id: 'TX-73012', name: 'BKK Budapest', category: 'Közlekedés', amount: -9500, date: dateAgo(5, 7, 42), detail: 'Havi bérlet' },
      { id: 'TX-73011', name: 'Spar', category: 'Étkezés', amount: -11200, date: dateAgo(6, 16, 11), detail: 'Kártyás fizetés · Gyermely' }
    ],
    users: [
      { id: 'USR-10482', name: 'Füty Imre', email: 'futy.imre@fityma.test', status: 'Aktív', tier: 'Lakossági', joined: '2025. febr. 12.', lastSeen: 'Ma, 12:42' },
      { id: 'USR-10483', name: 'Kovács Anna', email: 'kovacs.anna@fityma.test', status: 'Aktív', tier: 'Lakossági', joined: '2025. márc. 03.', lastSeen: 'Ma, 11:58' },
      { id: 'USR-10484', name: 'Balogh Martin', email: 'balogh.martin@fityma.test', status: 'Zárolt', tier: 'Vállalati', joined: '2025. márc. 18.', lastSeen: 'Tegnap, 19:14' },
      { id: 'USR-10485', name: 'Nagy Eszter', email: 'nagy.eszter@fityma.test', status: 'Aktív', tier: 'Lakossági', joined: '2025. ápr. 22.', lastSeen: 'Ma, 09:31' },
      { id: 'USR-10486', name: 'Tóth Bence', email: 'toth.bence@fityma.test', status: 'Függőben', tier: 'Lakossági', joined: '2025. ápr. 29.', lastSeen: 'Soha' }
    ],
    audit: [
      { id: 'AU-9113', event: 'Sikeres adminisztrátori belépés', actor: 'it.admin@fityma.test', detail: 'Belső hálózat · MFA ellenőrizve', date: dateAgo(0, 12, 42), level: 'Info' },
      { id: 'AU-9112', event: 'Jogosultsági kör felülvizsgálva', actor: 'security.operator@fityma.test', detail: 'Szerepkör: Ügyfélszolgálati munkatárs', date: dateAgo(0, 11, 58), level: 'Info' },
      { id: 'AU-9111', event: 'API-kulcs rotálva', actor: 'rendszer', detail: 'Fizetési átjáró · Teszt szimulátor', date: dateAgo(0, 10, 21), level: 'Figyelmeztetés' },
      { id: 'AU-9110', event: 'Sikertelen belépési küszöb ellenőrizve', actor: 'security.monitor', detail: '27 próbálkozás átvizsgálva · Demó környezet', date: dateAgo(0, 9, 14), level: 'Figyelmeztetés' }
    ]
  });

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.users)) {
          return parsed;
        }
      }
    } catch (error) {
      console.warn('Nem sikerült betölteni a Fityma demó állapotot:', error);
    }
    const fresh = seedState();
    persist(fresh);
    return fresh;
  }

  function persist(nextState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (error) {
      console.warn('Nem sikerült menteni a Fityma demó állapotot:', error);
      toast('A böngésző tárhelye nem érhető el. A módosítások nem biztos, hogy megmaradnak.', true);
    }
  }

  let state = loadState();
  let webTab = 'dashboard';
  let mobileTab = 'home';
  let adminTab = 'overview';
  let selectedCategory = null;
  let balanceHidden = false;

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);

  function toast(message, error = false) {
    if (!toastRoot) return;
    const node = document.createElement('div');
    node.className = `toast${error ? ' error' : ''}`;
    node.textContent = message;
    toastRoot.appendChild(node);
    window.setTimeout(() => node.remove(), 3400);
  }

  function addAudit(event, detail, level = 'Info') {
    state.audit.unshift({
      id: `AU-${Math.floor(1000 + Math.random() * 9000)}`,
      event,
      actor: page === 'admin' ? 'it.admin@fityma.test' : 'futy.imre@fityma.test',
      detail,
      date: new Date().toISOString(),
      level
    });
    state.audit = state.audit.slice(0, 60);
  }

  function switcher(active) {
    return `<nav class="app-switcher" aria-label="Demó felület választó">
      <a href="index.html" class="${active === 'web' ? 'active' : ''}">Web</a>
      <a href="mobile.html" class="${active === 'mobile' ? 'active' : ''}">Mobil</a>
      <a href="admin.html" class="${active === 'admin' ? 'active' : ''}">Admin</a>
    </nav>`;
  }

  function brand(admin = false) {
    return `<div class="brand">
      <span class="brand-mark">${ICONS.bank}</span>
      <span>fityma<small>${admin ? 'BELSŐ RENDSZEREK' : 'DIGITÁLIS BANK'}</small></span>
    </div>`;
  }

  function sidebar(active, admin = false) {
    const links = admin ? [
      ['overview', ICONS.grid, 'Áttekintés'],
      ['users', ICONS.user, 'Felhasználók'],
      ['security', ICONS.shield, 'Biztonság'],
      ['audit', ICONS.activity, 'Audit napló']
    ] : [
      ['dashboard', ICONS.home, 'Áttekintés'],
      ['payments', ICONS.send, 'Utalások'],
      ['cards', ICONS.card, 'Kártyáim'],
      ['activity', ICONS.activity, 'Tranzakciók']
    ];
    return `
    <aside class="sidebar">
      ${brand(admin)}
      <div class="side-label">${admin ? 'ÜZEMELTETÉS' : 'PÉNZÜGYEID'}</div>
      <nav class="side-nav">
        ${links.map(([key, icon, label]) => `
          <a href="#${key}" class="${active === key ? 'active' : ''}" ${admin ? `data-admin-tab="${key}"` : `data-side-tab="${key}"`}>
            <span class="side-icon">${icon}</span>${label}
          </a>`).join('')}
      </nav>
      <div class="sidebar-bottom">
        <div class="help-card">
          <div class="eyebrow" style="color:#a7bacd">${admin ? 'RENDSZERKÖRNYEZET' : 'SEGÍTSÉG KELL?'}</div>
          <p>${admin ? 'Helyi demó környezetet látsz. Élő banki rendszerek nincsenek csatlakoztatva.' : 'Demó ügyfélszolgálatunk a nap 24 órájában rendelkezésre áll.'}</p>
          <button class="btn ghost small-btn" data-action="${admin ? 'show-environment' : 'support'}">${admin ? 'Környezet adatai' : 'Ügyfélszolgálat'}</button>
        </div>
      </div>
    </aside>`;
  }

  function categoryStats() {
    const entries = Object.entries(state.spending || {}).filter(([, value]) => Number(value) > 0);
    const total = entries.reduce((sum, [, value]) => sum + Number(value), 0) || 1;
    const palette = {
      Vásárlás: '#39c6a0',
      Étkezés: '#5c8df6',
      Közlekedés: '#9b77eb',
      Számlák: '#e5a04b',
      Egyéb: '#df5f6c'
    };
    return entries.map(([name, value]) => ({
      name,
      value: Number(value),
      percent: Math.round(Number(value) / total * 100),
      color: palette[name] || '#95a5b8'
    })).sort((a, b) => b.value - a.value);
  }

  function donutMarkup() {
    const stats = categoryStats();
    const circumference = 2 * Math.PI * 47;
    const total = stats.reduce((sum, item) => sum + item.value, 0) || 1;
    const active = stats.find((item) => item.name === selectedCategory) || stats[0] || {
      name: 'Nincs kiadás',
      value: 0,
      percent: 0,
      color: '#dce4e9'
    };
    let offset = 0;
    const segments = stats.map((item) => {
      const length = item.value / total * circumference;
      const dash = Math.max(0.1, length - 2.2);
      const segment = `<circle class="donut-segment ${item.name === active.name ? 'selected' : ''}" data-category="${escapeHtml(item.name)}" cx="60" cy="60" r="47" fill="none" stroke="${item.color}" stroke-width="14" stroke-dasharray="${dash} ${circumference - dash}" stroke-dashoffset="-${offset}" transform="rotate(-90 60 60)" tabindex="0" role="button" aria-label="${escapeHtml(item.name)}: ${item.percent} százalék" />`;
      offset += length;
      return segment;
    }).join('');

    return `<div class="donut-layout">
      <div class="donut" role="group" aria-label="Interaktív kiadási bontás">
        <svg viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="47" fill="none" stroke="#edf1f5" stroke-width="14" />
          ${segments}
        </svg>
        <div class="donut-center">
          <strong data-donut-value>${money(active.value)}</strong>
          <span data-donut-label>${escapeHtml(active.name.toUpperCase())}</span>
        </div>
      </div>
      <div class="legend">
        ${stats.map((item) => `<button type="button" data-category="${escapeHtml(item.name)}" class="${item.name === active.name ? 'selected' : ''}" aria-pressed="${item.name === active.name}">
          <span class="legend-swatch" style="background:${item.color}"></span>
          <span>${escapeHtml(item.name)}</span>
          <strong>${item.percent}%</strong>
        </button>`).join('')}
      </div>
    </div>`;
  }

  function selectCategory(name) {
    const item = categoryStats().find((entry) => entry.name === name);
    if (!item) return;
    selectedCategory = name;
    document.querySelectorAll('[data-category]').forEach((node) => {
      const selected = node.dataset.category === name;
      if (node.tagName === 'BUTTON') {
        node.classList.toggle('selected', selected);
        node.setAttribute('aria-pressed', String(selected));
      } else {
        node.classList.toggle('selected', selected);
      }
    });
    document.querySelectorAll('[data-donut-value]').forEach((node) => { node.textContent = money(item.value); });
    document.querySelectorAll('[data-donut-label]').forEach((node) => { node.textContent = item.name.toUpperCase(); });
  }

  function transactionIcon(category) {
    return ({
      Vásárlás: ICONS.bag,
      Étkezés: ICONS.food,
      Közlekedés: ICONS.car,
      Számlák: ICONS.receipt,
      Bevétel: ICONS.arrowDown,
      Egyéb: ICONS.send
    })[category] || ICONS.activity;
  }

  function transactionRow(tx) {
    const positive = tx.amount > 0;
    return `<div class="transaction-row" data-tx-search="${escapeHtml(`${tx.name} ${tx.category} ${tx.detail} ${tx.id}`.toLowerCase())}">
      <div class="tx-left">
        <div class="tx-icon">${transactionIcon(tx.category)}</div>
        <div style="min-width:0">
          <div class="tx-name">${escapeHtml(tx.name)}</div>
          <div class="tx-meta">${escapeHtml(tx.detail || tx.category)} · ${shortDate(tx.date)}</div>
        </div>
      </div>
      <div class="tx-amount ${positive ? 'positive' : ''}">${positive ? '+' : '−'}${money(Math.abs(tx.amount))}</div>
    </div>`;
  }

  function webHeader() {
    return `<header class="topbar">
      <div>
        <p class="greeting">${fullHeaderDate()}</p>
        <h1 class="page-title">${greetingText()}</h1>
      </div>
      <div class="topbar-right">
        ${switcher('web')}
        <button class="icon-btn" data-action="notifications" aria-label="Értesítések">
          ${ICONS.bell}
          <span class="notif-dot"></span>
        </button>
        <div class="avatar" title="Füty Imre">FI</div>
      </div>
    </header>`;
  }

  function webOverviewContent() {
    const balanceDisplay = balanceHidden ? '••••••••••' : money(state.balance);
    const txs = state.transactions.slice(0, 5);
    const income = state.transactions.filter((tx) => tx.amount > 0).reduce((sum, tx) => sum + tx.amount, 0);
    const outgoing = state.transactions.filter((tx) => tx.amount < 0).reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

    return `
      <section class="dashboard-grid">
        <div>
          <div class="balance-card">
            <div class="balance-top">
              <span class="eyebrow">ELÉRHETŐ EGYENLEG</span>
              <button class="btn ghost small-btn" data-action="toggle-balance">${balanceHidden ? 'Egyenleg mutatása' : 'Egyenleg elrejtése'}</button>
            </div>
            <div class="balance-number" data-balance>${balanceDisplay}</div>
            <div class="balance-change">↗ +8,4% <span style="color:#b8ccdc;font-weight:500">az előző hónaphoz képest</span></div>
            <div class="balance-bottom">
              <div>
                <div class="eyebrow">LAKOSSÁGI FOLYÓSZÁMLA</div>
                <div class="account-number">HU42 •••• •••• •••• •••• •••• 4829</div>
              </div>
              <div class="quick-actions">
                <button class="btn primary" data-action="transfer">${ICONS.send} Utalás</button>
                <button class="btn ghost" data-action="deposit">${ICONS.plus} Feltöltés</button>
                <button class="btn ghost" data-side-tab="cards">${ICONS.card} Kártyám</button>
              </div>
            </div>
          </div>
          <div class="mini-stats">
            <div class="mini-stat">
              <span class="stat-icon">${ICONS.arrowDown}</span>
              <div><span>Bejövő jóváírások</span><strong>${money(income)}</strong></div>
            </div>
            <div class="mini-stat">
              <span class="stat-icon" style="color:#b17930;background:#fff3df">${ICONS.arrowUp}</span>
              <div><span>Kimenő költések</span><strong>${money(outgoing)}</strong></div>
            </div>
          </div>
        </div>
        <section class="card spending-card">
          <div class="section-heading">
            <div>
              <div class="eyebrow">PÉNZÜGYI BONTÁS</div>
              <h2 style="margin-top:4px">Kiadások áttekintése</h2>
            </div>
            <span class="pill">Ez a hónap</span>
          </div>
          ${donutMarkup()}
          <div class="muted tiny" style="margin-top:14px">Válassz ki egy kategóriát a részletek megtekintéséhez.</div>
        </section>
      </section>
      <section class="content-row">
        <section class="card">
          <div class="section-heading">
            <div>
              <div class="eyebrow">SZÁMLATÖRTÉNET</div>
              <h2 style="margin-top:4px">Legutóbbi tranzakciók</h2>
            </div>
            <button class="text-link" data-side-tab="activity">Összes megtekintése →</button>
          </div>
          <div class="transaction-list">${txs.map((tx) => transactionRow(tx)).join('')}</div>
        </section>
        <section class="card">
          <div class="section-heading">
            <div>
              <div class="eyebrow">FIZETÉSI ESZKÖZÖK</div>
              <h2 style="margin-top:4px">Bankkártyád</h2>
            </div>
            <button class="text-link" data-side-tab="cards">Kezelés</button>
          </div>
          <div class="card-preview ${state.cardFrozen ? 'frozen' : ''}">
            <div class="eyebrow" style="color:#c4d2df">FITYMA BETÉTI KÁRTYA</div>
            <div class="card-chip"></div>
            <div class="card-digits">•••• &nbsp;•••• &nbsp;•••• &nbsp;4829</div>
            <div class="card-foot"><span>FÜTY IMRE</span><span>VISA</span></div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px">
            <div>
              <div class="tx-name">Fizikai betéti kártya</div>
              <div class="tx-meta">${state.cardFrozen ? 'Ideiglenesen zárolva' : 'Aktív · Lejár: 08/29'}</div>
            </div>
            <span class="pill ${state.cardFrozen ? 'warning' : ''}">${state.cardFrozen ? 'Zárolva' : 'Aktív'}</span>
          </div>
          <button class="btn light full" style="margin-top:14px" data-action="freeze-card">
            ${state.cardFrozen ? 'Kártya feloldása' : 'Kártya zárolása'}
          </button>
        </section>
      </section>`;
  }

  function webPaymentsContent() {
    const outgoing = state.transactions.filter((tx) => tx.amount < 0);
    return `
      <div class="admin-two-col">
        <section class="card">
          <div class="section-heading">
            <div>
              <div class="eyebrow">Átutalás indítása</div>
              <h2 style="margin-top:4px">Új belföldi utalás</h2>
            </div>
            <span class="pill">Azonnali (AFR)</span>
          </div>
          <p class="muted small" style="line-height:1.55;margin-top:0">Indíts szimulált forint átutalást egy másik Fityma ügyfélnek vagy külső számlaszámra. A művelet csak ebben a böngészőben tárolódik.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
            <button class="btn primary" data-action="transfer">${ICONS.send} Új átutalás indítása</button>
            <button class="btn light" data-action="deposit">${ICONS.plus} Demó egyenleg feltöltése</button>
          </div>
        </section>
        <section class="card">
          <div class="section-heading">
            <div>
              <div class="eyebrow">SZÁMLAADATOK</div>
              <h2 style="margin-top:4px">Fogadáshoz szükséges adatok</h2>
            </div>
          </div>
          <div class="status-list">
            <div class="status-row"><span>Kedvezményezett</span><strong>Füty Imre</strong></div>
            <div class="status-row"><span>Számlaszám</span><strong>11773016-00482911</strong></div>
            <div class="status-row"><span>IBAN</span><strong>HU42 1177 3016 0048 2911 0000 4829</strong></div>
            <div class="status-row"><span>Elérhető keret</span><strong>${money(state.balance)}</strong></div>
          </div>
        </section>
      </div>
      <section class="card" style="margin-top:20px">
        <div class="section-heading">
          <div>
            <div class="eyebrow">KIMENŐ TÉTELEK</div>
            <h2 style="margin-top:4px">Utalások és kártyás fizetések</h2>
          </div>
        </div>
        <div class="transaction-list">
          ${outgoing.length ? outgoing.map((tx) => transactionRow(tx)).join('') : '<div class="empty-state">Még nincs rögzített kimenő tranzakció.</div>'}
        </div>
      </section>`;
  }

  function webCardsContent() {
    return `
      <div class="admin-two-col">
        <section class="card">
          <div class="section-heading">
            <div>
              <div class="eyebrow">KÁRTYAKEZELÉS</div>
              <h2 style="margin-top:4px">Fizikai betéti kártya</h2>
            </div>
            <span class="pill ${state.cardFrozen ? 'warning' : ''}">${state.cardFrozen ? 'Zárolva' : 'Aktív'}</span>
          </div>
          <div style="max-width:360px">
            <div class="card-preview ${state.cardFrozen ? 'frozen' : ''}">
              <div class="eyebrow" style="color:#c4d2df">FITYMA BETÉTI KÁRTYA</div>
              <div class="card-chip"></div>
              <div class="card-digits">•••• &nbsp;•••• &nbsp;•••• &nbsp;4829</div>
              <div class="card-foot"><span>FÜTY IMRE</span><span>VISA</span></div>
            </div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">
            <button class="btn ${state.cardFrozen ? 'primary' : 'light'}" data-action="freeze-card">
              ${state.cardFrozen ? 'Kártya feloldása' : 'Kártya ideiglenes zárolása'}
            </button>
          </div>
        </section>
        <section class="card">
          <div class="section-heading">
            <div>
              <div class="eyebrow">BIZTONSÁG ÉS LIMITEK</div>
              <h2 style="margin-top:4px">Kártya beállítások</h2>
            </div>
          </div>
          <div class="status-list">
            <div class="status-row"><span>Kártyabirtokos</span><strong>Füty Imre</strong></div>
            <div class="status-row"><span>Kártyaszám</span><strong>•••• •••• •••• 4829</strong></div>
            <div class="status-row"><span>Lejárati dátum</span><strong>08/29</strong></div>
            <div class="status-row"><span>Napi vásárlási limit</span><strong>${money(state.cardLimit)}</strong></div>
            <div class="status-row"><span>Érintéses fizetés (NFC)</span><span class="status-ok">Engedélyezve</span></div>
            <div class="status-row"><span>Online kártyás fizetés</span><span class="status-ok">Engedélyezve</span></div>
          </div>
        </section>
      </div>`;
  }

  function webActivityContent() {
    return `
      <section class="card">
        <div class="admin-toolbar">
          <div>
            <div class="eyebrow">TELJES KIVONAT</div>
            <h2 style="margin:4px 0 0;font-size:19px">Összes tranzakció (${state.transactions.length} db)</h2>
          </div>
          <label class="searchbox">
            ${ICONS.search}
            <input id="tx-search" type="search" placeholder="Keresés név, kategória vagy azonosító alapján…" autocomplete="off">
          </label>
        </div>
        <div class="transaction-list" id="full-tx-list">
          ${state.transactions.map((tx) => transactionRow(tx)).join('')}
        </div>
      </section>`;
  }

  function webDashboard() {
    const content = webTab === 'payments'
      ? webPaymentsContent()
      : webTab === 'cards'
        ? webCardsContent()
        : webTab === 'activity'
          ? webActivityContent()
          : webOverviewContent();

    return `<div class="web-shell">
      ${sidebar(webTab)}
      <main class="main-area">
        ${webHeader()}
        ${content}
      </main>
    </div>`;
  }

  function mobileHome() {
    const txs = state.transactions.slice(0, 4);
    return `<p class="eyebrow">LAKOSSÁGI SZÁMLA</p>
      <h1 class="mobile-greeting">${greetingText()}</h1>
      <section class="mobile-balance">
        <div class="eyebrow">ELÉRHETŐ EGYENLEG</div>
        <div class="balance-number" data-balance>${money(state.balance)}</div>
        <div class="balance-change">↗ +8,4% <span style="color:#bdd0db;font-weight:500">ebben a hónapban</span></div>
        <div style="display:flex;justify-content:space-between;margin-top:20px;color:#c4d5df;font-size:11px">
          <span>FÜTY IMRE</span><span>•••• 4829</span>
        </div>
      </section>
      <div class="mobile-actions">
        <button class="mobile-action" data-action="transfer"><span>${ICONS.send}</span>Utalás</button>
        <button class="mobile-action" data-action="deposit"><span>${ICONS.plus}</span>Feltöltés</button>
        <button class="mobile-action" data-action="go-cards"><span>${ICONS.card}</span>Kártyák</button>
      </div>
      <section class="mobile-section">
        <div class="section-heading">
          <h2>Legutóbbi mozgások</h2>
          <button class="text-link" data-action="show-all-tx">Összes</button>
        </div>
        <div class="card transaction-list">${txs.map((tx) => transactionRow(tx)).join('')}</div>
      </section>
      <section class="mobile-section">
        <div class="section-heading">
          <h2>Havi kiadások</h2>
          <span class="muted tiny">Ez a hónap</span>
        </div>
        <div class="card">${donutMarkup()}</div>
      </section>`;
  }

  function mobilePayments() {
    return `<p class="eyebrow">PÉNZKÜLDÉS</p>
      <h1 class="mobile-greeting">Utalások</h1>
      <section class="card">
        <div class="section-heading"><h2>Új átutalás</h2><span class="pill">Demó mód</span></div>
        <p class="muted small" style="line-height:1.55;margin-top:0">Indíts szimulált forint utalást. Valódi pénzmozgás nem történik.</p>
        <button class="btn primary full" data-action="transfer">${ICONS.send} Új utalás indítása</button>
        <button class="btn light full" style="margin-top:9px" data-action="deposit">${ICONS.plus} Demó egyenleg feltöltése</button>
      </section>
      <section class="mobile-section">
        <div class="section-heading"><h2>Legutóbbi kifizetések</h2></div>
        <div class="card transaction-list">${state.transactions.filter((tx) => tx.amount < 0).slice(0, 7).map((tx) => transactionRow(tx)).join('')}</div>
      </section>`;
  }

  function mobileCards() {
    return `<p class="eyebrow">FIZETÉSI ESZKÖZÖK</p>
      <h1 class="mobile-greeting">Bankkártyáim</h1>
      <div class="mobile-card ${state.cardFrozen ? 'frozen' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <strong style="letter-spacing:.12em">FITYMA</strong>
          <span>NFC</span>
        </div>
        <div class="card-chip"></div>
        <div class="card-digits">•••• &nbsp;•••• &nbsp;•••• &nbsp;4829</div>
        <div class="card-foot"><span>FÜTY IMRE</span><span>VISA</span></div>
      </div>
      <section class="mobile-section card">
        <div class="section-heading">
          <h2>Fizikai betéti kártya</h2>
          <span class="pill ${state.cardFrozen ? 'warning' : ''}">${state.cardFrozen ? 'Zárolva' : 'Aktív'}</span>
        </div>
        <p class="muted small">Ideiglenesen zárolhatod a kártyádat, ha nem találod. A demóban ez csak a helyi kártyaállapotot módosítja.</p>
        <button class="btn ${state.cardFrozen ? 'primary' : 'light'} full" data-action="freeze-card">
          ${state.cardFrozen ? 'Kártya feloldása' : 'Kártya zárolása'}
        </button>
      </section>
      <section class="mobile-section card">
        <div class="eyebrow" style="margin-bottom:8px">KÁRTYA ADATOK</div>
        <div class="status-row"><span>Kártyaszám</span><strong>•••• 4829</strong></div>
        <div class="status-row"><span>Lejárat</span><strong>08/29</strong></div>
        <div class="status-row"><span>Napi limit</span><strong>${money(state.cardLimit)}</strong></div>
      </section>`;
  }

  function mobileProfile() {
    return `<p class="eyebrow">SZEMÉLYES ADATOK</p>
      <h1 class="mobile-greeting">Profil</h1>
      <section class="card" style="text-align:center;padding:24px">
        <div class="avatar" style="width:58px;height:58px;margin:0 auto 12px;font-size:17px">FI</div>
        <h2 style="margin:0 0 4px;font-size:18px">Füty Imre</h2>
        <div class="muted small">futy.imre@fityma.test</div>
        <span class="pill" style="margin-top:12px">Lakossági számlacsomag</span>
      </section>
      <section class="mobile-section card">
        <div class="section-heading"><h2>Biztonság és beállítások</h2></div>
        <div class="status-row"><span>Kétfaktoros hitelesítés</span><span class="pill">Bekapcsolva</span></div>
        <div class="status-row"><span>Biometrikus belépés</span><span class="pill">Bekapcsolva</span></div>
        <div class="status-row"><span>Nyelv</span><strong>Magyar</strong></div>
        <div class="status-row"><span>Pénznem</span><strong>HUF · Ft</strong></div>
      </section>
      <button class="btn light full" style="margin-top:14px" data-action="notifications">Értesítési beállítások</button>`;
  }

  function mobilePage() {
    const tabs = [
      ['home', ICONS.home, 'Kezdőlap'],
      ['payments', ICONS.send, 'Utalás'],
      ['cards', ICONS.card, 'Kártyák'],
      ['profile', ICONS.user, 'Profil']
    ];
    const content = mobileTab === 'payments'
      ? mobilePayments()
      : mobileTab === 'cards'
        ? mobileCards()
        : mobileTab === 'profile'
          ? mobileProfile()
          : mobileHome();

    return `<div class="mobile-stage">
      <div class="mobile-top-switch">${switcher('mobile')}</div>
      <main class="mobile-device">
        <header class="mobile-header">
          ${brand()}
          <button class="icon-btn" data-action="notifications" aria-label="Értesítések">
            ${ICONS.bell}
            <span class="notif-dot"></span>
          </button>
        </header>
        <div class="mobile-content">${content}</div>
        <nav class="mobile-bottom-nav" aria-label="Mobil navigáció">
          ${tabs.map(([key, icon, label]) => `
            <button class="${mobileTab === key ? 'active' : ''}" data-action="mobile-tab" data-tab="${key}">
              <span>${icon}</span>${label}
            </button>`).join('')}
        </nav>
      </main>
      <p class="muted tiny" style="text-align:center;line-height:1.5;padding:12px 16px">Fityma Mobil demó · Mintaadatok · Nem valódi banki szolgáltatás</p>
    </div>`;
  }

  function kpi(label, value, note, icon) {
    return `<div class="kpi-card">
      <div class="kpi-top"><span>${label}</span><span class="kpi-symbol">${icon}</span></div>
      <div class="kpi-value">${value}</div>
      <div class="kpi-foot">${note}</div>
    </div>`;
  }

  function auditRows(limit = 4) {
    return state.audit.slice(0, limit).map((item) => `
      <div class="audit-item">
        <div class="audit-icon">${item.level === 'Figyelmeztetés' ? ICONS.alert : ICONS.check}</div>
        <div>
          <strong>${escapeHtml(item.event)}</strong>
          <span>${escapeHtml(item.detail)} · ${dateTime(item.date)}</span>
        </div>
      </div>`).join('') || '<div class="empty-state">Nincs rögzített audit esemény.</div>';
  }

  function adminOverview() {
    const active = state.users.filter((user) => user.status === 'Aktív').length;
    const locked = state.users.filter((user) => user.status === 'Zárolt').length;
    return `
      <div class="admin-kpis">
        ${kpi('ÜGYFÉLSZÁMLÁK', '24 831', '+2,4% ebben a hónapban', ICONS.user)}
        ${kpi('AKTÍV MUNKAMENETEK', '1 284', 'Demó környezetben', ICONS.activity)}
        ${kpi('RENDSZER RENDELKEZÉSRE ÁLLÁS', '99,98%', 'Elmúlt 30 nap · szimulált', ICONS.check)}
        ${kpi('NYITOTT INCIDENSEK', '03', '1 magas prioritású', ICONS.alert)}
      </div>
      <div class="admin-two-col">
        <section class="card">
          <div class="section-heading">
            <div><div class="eyebrow">INFRASTRUKTÚRA</div><h2 style="margin-top:4px">Szolgáltatások állapota</h2></div>
            <span class="pill">Minden rendszer üzemel</span>
          </div>
          <div class="status-list">
            ${[
              ['Alapbanki API (Core Banking)', 'Üzemel'],
              ['Fizetési átjáró (AFR)', 'Üzemel'],
              ['Hitelesítési szolgáltatás', 'Üzemel'],
              ['Adatbázis klaszter', 'Üzemel'],
              ['Értesítési szolgáltatás', 'Üzemel']
            ].map(([name, status]) => `<div class="status-row"><span>${name}</span><span class="status-ok">${status}</span></div>`).join('')}
          </div>
        </section>
        <section class="card">
          <div class="section-heading">
            <div><div class="eyebrow">BIZTONSÁG ÉS MEGFELELŐSÉG</div><h2 style="margin-top:4px">Legutóbbi audit események</h2></div>
            <button class="text-link" data-admin-tab="audit">Napló megnyitása →</button>
          </div>
          ${auditRows(4)}
        </section>
      </div>
      <div class="admin-kpis" style="margin-top:18px;grid-template-columns:repeat(2,minmax(0,1fr))">
        ${kpi('AKTÍV DEMÓ FELHASZNÁLÓK', String(active), 'Ebben a böngésző adatkészletben', ICONS.check)}
        ${kpi('ZÁROLT DEMÓ FELHASZNÁLÓK', String(locked), 'Manuális felülvizsgálat szükséges', ICONS.lock)}
      </div>`;
  }

  function adminUsers() {
    return `
      <div class="admin-banner">
        <strong>FELHASZNÁLÓI CÍMTÁR</strong>
        <span>Az itt végzett műveletek kizárólag a böngészőben tárolt minta-felhasználókat módosítják.</span>
      </div>
      <div class="admin-toolbar">
        <div>
          <div class="eyebrow">ÜGYFÉLMŰVELETEK</div>
          <h2 style="margin:4px 0 0;font-size:19px">Felhasználókezelés</h2>
        </div>
        <label class="searchbox">
          ${ICONS.search}
          <input id="user-search" type="search" placeholder="Keresés név, e-mail vagy azonosító alapján…" autocomplete="off">
        </label>
      </div>
      <section class="card" style="padding:8px 18px 18px">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ügyfél</th>
                <th>Ügyfél-azonosító</th>
                <th>Számlatípus</th>
                <th>Állapot</th>
                <th>Utoljára aktív</th>
                <th>Művelet</th>
              </tr>
            </thead>
            <tbody id="user-table-body">${state.users.map(userRow).join('')}</tbody>
          </table>
        </div>
      </section>`;
  }

  function userRow(user) {
    const badge = user.status === 'Aktív' ? 'pill' : user.status === 'Zárolt' ? 'pill danger' : 'pill warning';
    return `<tr data-user-search="${escapeHtml(`${user.name} ${user.email} ${user.id}`.toLowerCase())}">
      <td>
        <strong>${escapeHtml(user.name)}</strong>
        <div class="muted tiny" style="margin-top:2px">${escapeHtml(user.email)}</div>
      </td>
      <td>${escapeHtml(user.id)}</td>
      <td>${escapeHtml(user.tier)}</td>
      <td><span class="${badge}">${escapeHtml(user.status)}</span></td>
      <td>${escapeHtml(user.lastSeen)}</td>
      <td>
        <button class="btn small-btn ${user.status === 'Zárolt' ? 'primary' : 'light'}" data-action="toggle-user" data-user-id="${escapeHtml(user.id)}">
          ${user.status === 'Zárolt' ? 'Feloldás' : 'Zárolás'}
        </button>
      </td>
    </tr>`;
  }

  function adminSecurity() {
    return `
      <div class="admin-banner">
        <strong>BIZTONSÁGI MONITORING</strong>
        <span>Szemléltető számlálók és biztonsági események. Nem valós fenyegetés-észlelésből származnak.</span>
      </div>
      <div class="admin-kpis">
        ${kpi('SIKERTELEN BELÉPÉSEK', '27', 'Elmúlt 24 óra · mintaadat', ICONS.alert)}
        ${kpi('BLOKKOLT IP-CÍMEK', '14', 'Szimulált tiltólista', ICONS.lock)}
        ${kpi('AKTÍV RIASZTÁSOK', '03', '1 magas · 2 közepes', ICONS.shield)}
        ${kpi('MFA LEFEDETTSÉG', '98,7%', 'Minta ügyfélállomány', ICONS.check)}
      </div>
      <div class="admin-two-col">
        <section class="card">
          <div class="section-heading">
            <div><div class="eyebrow">HOZZÁFÉRÉS-VEZÉRLÉS</div><h2 style="margin-top:4px">Biztonsági ellenőrzések</h2></div>
            <span class="pill">Védett</span>
          </div>
          <div class="status-list">
            ${[
              ['Adminisztrátori MFA', 'Kötelező'],
              ['Kiemelt jogosultságok felülvizsgálata', 'Elvégezve'],
              ['Adatbázis titkosítás', 'Engedélyezve'],
              ['Audit nyomvonal', 'Rögzítés alatt'],
              ['Munkamenet időkorlát', '15 perc']
            ].map(([label, value]) => `<div class="status-row"><span>${label}</span><span class="status-ok">${value}</span></div>`).join('')}
          </div>
        </section>
        <section class="card">
          <div class="section-heading">
            <div><div class="eyebrow">LEGUTÓBBI JELZÉSEK</div><h2 style="margin-top:4px">Biztonsági események</h2></div>
          </div>
          ${[
            ['Szokatlan belépési mintázat', '27 próbálkozás · teszt riasztás', 'warning'],
            ['Új adminisztrátori munkamenet', 'MFA hitelesítés sikeres', 'success'],
            ['API hitelesítő adatok cseréje', 'Szimulátor kulcs frissítve', 'success']
          ].map(([title, desc, kind]) => `
            <div class="audit-item">
              <div class="audit-icon">${kind === 'warning' ? ICONS.alert : ICONS.check}</div>
              <div><strong>${title}</strong><span>${desc}</span></div>
            </div>`).join('')}
        </section>
      </div>`;
  }

  function adminAudit() {
    return `
      <div class="admin-banner">
        <strong>MÓDOSÍTHATATLAN AUDIT NÉZET · DEMÓ</strong>
        <span>Valódi bankban az audit naplók csak hozzáfűzhetők és védettek az adminisztrátori módosítás ellen.</span>
      </div>
      <div class="admin-toolbar">
        <div>
          <div class="eyebrow">BIZTONSÁG ÉS MEGFELELŐSÉG</div>
          <h2 style="margin:4px 0 0;font-size:19px">Audit napló</h2>
        </div>
        <button class="btn light small-btn" data-action="refresh-audit">↻ Nézet frissítése</button>
      </div>
      <section class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Esemény</th>
                <th>Végrehajtó</th>
                <th>Részletek</th>
                <th>Súlyosság</th>
                <th>Időbélyeg</th>
              </tr>
            </thead>
            <tbody>
              ${state.audit.map((item) => `
                <tr>
                  <td><strong>${escapeHtml(item.event)}</strong><div class="muted tiny">${escapeHtml(item.id)}</div></td>
                  <td>${escapeHtml(item.actor)}</td>
                  <td>${escapeHtml(item.detail)}</td>
                  <td><span class="pill ${item.level === 'Figyelmeztetés' ? 'warning' : ''}">${escapeHtml(item.level)}</span></td>
                  <td>${dateTime(item.date)}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </section>`;
  }

  function adminPage() {
    const titles = {
      overview: 'Vezérlőközpont',
      users: 'Felhasználókezelés',
      security: 'Biztonsági monitoring',
      audit: 'Audit naplók'
    };
    const content = adminTab === 'users'
      ? adminUsers()
      : adminTab === 'security'
        ? adminSecurity()
        : adminTab === 'audit'
          ? adminAudit()
          : adminOverview();

    return `<div class="admin-shell">
      ${sidebar(adminTab, true)}
      <main class="admin-main">
        <header class="topbar">
          <div>
            <p class="greeting">FITYMA BELSŐ RENDSZEREK / ${titles[adminTab].toUpperCase()}</p>
            <h1 class="page-title">${titles[adminTab]}</h1>
          </div>
          <div class="topbar-right">
            ${switcher('admin')}
            <div class="avatar" style="color:#21455c;background:#ddecf4" title="IT Admin">IT</div>
          </div>
        </header>
        ${content}
      </main>
    </div>`;
  }

  function render() {
    if (!app) return;
    if (page === 'mobile') app.innerHTML = mobilePage();
    else if (page === 'admin') app.innerHTML = adminPage();
    else app.innerHTML = webDashboard();
  }

  function showModal(title, description, body) {
    modalRoot.innerHTML = `<div class="modal-backdrop" data-action="backdrop-close">
      <section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-head">
          <div>
            <h2 id="modal-title">${title}</h2>
            <p>${description}</p>
          </div>
          <button class="close-modal" data-action="close-modal" aria-label="Bezárás">×</button>
        </div>
        ${body}
      </section>
    </div>`;
    const firstInput = modalRoot.querySelector('input');
    if (firstInput) firstInput.focus();
  }

  function closeModal() {
    modalRoot.innerHTML = '';
  }

  function openTransfer() {
    showModal('Pénzküldés', 'Szimulált átutalás indítása. Valódi pénzmozgás nem történik.', `
      <form id="transfer-form" class="form-grid">
        <div class="field">
          <label for="recipient">KEDVEZMÉNYEZETT NEVE VAGY SZÁMLASZÁMA</label>
          <input id="recipient" name="recipient" required maxlength="70" placeholder="pl. Kovács Anna" autocomplete="off">
        </div>
        <div class="field">
          <label for="amount">ÖSSZEG (HUF)</label>
          <input id="amount" name="amount" type="number" min="1" max="${Math.max(1, state.balance)}" step="1" required placeholder="25000">
        </div>
        <div class="field">
          <label for="reference">KÖZLEMÉNY (OPCIONÁLIS)</label>
          <input id="reference" name="reference" maxlength="60" placeholder="pl. Közös vacsora">
        </div>
        <div class="form-note">Elérhető demó egyenleg: <strong>${money(state.balance)}</strong>. Az átutalások csak ebben a böngészőben tárolódnak.</div>
        <button class="btn primary full" type="submit">Demó átutalás jóváhagyása →</button>
      </form>`);
  }

  function openDeposit() {
    showModal('Demó egyenleg feltöltése', 'Szimulálj egy bejövő jóváírást a felület teszteléséhez.', `
      <form id="deposit-form" class="form-grid">
        <div class="field">
          <label for="deposit-amount">ÖSSZEG (HUF)</label>
          <input id="deposit-amount" name="amount" type="number" min="1" max="100000000" step="1" required placeholder="100000">
        </div>
        <div class="form-note">Ez egy kitalált egyenlegmódosítás tesztelési célra. Nem indul valódi banki átutalás.</div>
        <button class="btn primary full" type="submit">Egyenleg jóváírása</button>
      </form>`);
  }

  function action(actionName, target) {
    switch (actionName) {
      case 'transfer':
        openTransfer();
        break;
      case 'deposit':
        openDeposit();
        break;
      case 'close-modal':
        closeModal();
        break;
      case 'backdrop-close':
        if (target.classList.contains('modal-backdrop')) closeModal();
        break;
      case 'toggle-balance': {
        balanceHidden = !balanceHidden;
        const node = document.querySelector('[data-balance]');
        if (node) {
          node.textContent = balanceHidden ? '••••••••••' : money(state.balance);
        }
        target.textContent = balanceHidden ? 'Egyenleg mutatása' : 'Egyenleg elrejtése';
        break;
      }
      case 'freeze-card':
        state.cardFrozen = !state.cardFrozen;
        addAudit(
          state.cardFrozen ? 'Demó kártya zárolva' : 'Demó kártya feloldva',
          '4829 végű kártya · Ügyfél önkiszolgáló felület'
        );
        persist(state);
        render();
        toast(state.cardFrozen ? 'A kártya zárolva lett a demóban.' : 'A kártya feloldva a demóban.');
        break;
      case 'go-cards':
        if (page === 'mobile') {
          mobileTab = 'cards';
          render();
        } else {
          webTab = 'cards';
          render();
        }
        break;
      case 'show-all-tx':
        showModal('Összes tranzakció', 'A számlán rögzített összes demó művelet.', `
          <div class="transaction-list">
            ${state.transactions.map((tx) => transactionRow(tx)).join('')}
          </div>
          <button class="btn light full" data-action="close-modal" style="margin-top:16px">Bezárás</button>
        `);
        break;
      case 'mobile-tab':
        mobileTab = target.dataset.tab || 'home';
        render();
        break;
      case 'toggle-user':
        toggleUser(target.dataset.userId);
        break;
      case 'refresh-audit':
        render();
        toast('Audit nézet frissítve.');
        break;
      case 'show-environment':
        showModal('Demó környezet', 'Ez a projekt egy kizárólag frontend alapú prototípus.', `
          <div class="form-grid">
            <div class="form-note">Nincs háttérszerver, valódi ügyfélnyilvántartás, hitelesítés vagy fizetési rendszer csatlakoztatva. Az adatok a böngésző localStorage tárhelyében élnek.</div>
            <div class="field">
              <label>LOCAL STORAGE KULCS</label>
              <input readonly value="${STORAGE_KEY}">
            </div>
            <button class="btn light full" data-action="reset-demo">Összes demó adat visszaállítása</button>
          </div>`);
        break;
      case 'reset-demo':
        state = seedState();
        persist(state);
        closeModal();
        render();
        toast('A demó adatok visszaálltak az alapértelmezett értékekre.');
        break;
      case 'notifications':
        showModal('Értesítések', 'A kitalált számládhoz tartozó értesítések.', `
          <div class="form-grid">
            <div class="audit-item">
              <div class="audit-icon">${ICONS.check}</div>
              <div><strong>Havi számlakivonat elkészült</strong><span>A legutóbbi demó kivonatod elérhető.</span></div>
            </div>
            <div class="audit-item">
              <div class="audit-icon">${ICONS.shield}</div>
              <div><strong>Biztonsági ellenőrzés rendben</strong><span>Nincs szükség további biztonsági teendőre.</span></div>
            </div>
            <button class="btn light full" data-action="close-modal">Bezárás</button>
          </div>`);
        break;
      case 'support':
        showModal('Fityma demó ügyfélszolgálat', 'Ez egy prototípus ügyfélszolgálati panel.', `
          <div class="form-note">Ebben a demóban nincs élő ügyfélszolgálat vagy üzenetküldő rendszer csatlakoztatva.</div>
          <button class="btn light full" data-action="close-modal" style="margin-top:14px">Bezárás</button>`);
        break;
      default:
        break;
    }
  }

  function toggleUser(userId) {
    const user = state.users.find((item) => item.id === userId);
    if (!user) return;
    if (user.status === 'Függőben') {
      toast('A függőben lévő felhasználók nem zárolhatók ebben a demóban. Előbb hagyd jóvá a regisztrációt.', true);
      return;
    }
    user.status = user.status === 'Zárolt' ? 'Aktív' : 'Zárolt';
    addAudit(
      user.status === 'Zárolt' ? 'Ügyfélszámla zárolva' : 'Ügyfélszámla feloldva',
      `${user.id} · ${user.name}`,
      user.status === 'Zárolt' ? 'Figyelmeztetés' : 'Info'
    );
    persist(state);
    render();
    toast(`${user.name} demó fiókja mostantól: ${user.status.toLowerCase()}.`);
  }

  function submitTransfer(form) {
    const formData = new FormData(form);
    const recipient = String(formData.get('recipient') || '').trim();
    const amount = Math.floor(Number(formData.get('amount')));
    const reference = String(formData.get('reference') || '').trim();
    if (!recipient) return toast('Add meg a kedvezményezett nevét vagy számlaszámát.', true);
    if (!Number.isSafeInteger(amount) || amount <= 0) return toast('Adj meg nullánál nagyobb érvényes összeget.', true);
    if (amount > state.balance) return toast('Nincs elegendő demó egyenleg az átutaláshoz.', true);

    state.balance -= amount;
    state.transactions.unshift({
      id: `TX-${Date.now().toString().slice(-6)}`,
      name: recipient,
      category: 'Egyéb',
      amount: -amount,
      date: new Date().toISOString(),
      detail: reference ? `Demó utalás · ${reference}` : 'Demó banki átutalás'
    });
    state.spending.Egyéb = (state.spending.Egyéb || 0) + amount;
    addAudit('Ügyfél demó átutalás létrehozva', `${money(amount)} → ${recipient}`);
    persist(state);
    closeModal();
    render();
    toast(`${money(amount)} összegű demó átutalás elküldve (${recipient}).`);
  }

  function submitDeposit(form) {
    const amount = Math.floor(Number(new FormData(form).get('amount')));
    if (!Number.isSafeInteger(amount) || amount <= 0 || amount > 100000000) {
      return toast('Adj meg 1 és 100 000 000 Ft közötti érvényes összeget.', true);
    }
    state.balance += amount;
    state.transactions.unshift({
      id: `TX-${Date.now().toString().slice(-6)}`,
      name: 'Demó egyenleg feltöltés',
      category: 'Bevétel',
      amount,
      date: new Date().toISOString(),
      detail: 'Helyi demó jóváírás'
    });
    addAudit('Demó egyenleg feltöltve', money(amount));
    persist(state);
    closeModal();
    render();
    toast(`${money(amount)} jóváírva a demó egyenlegen.`);
  }

  document.addEventListener('click', (event) => {
    const actionTarget = event.target.closest('[data-action]');
    if (actionTarget) {
      event.preventDefault();
      action(actionTarget.dataset.action, actionTarget);
      return;
    }
    const categoryTarget = event.target.closest('[data-category]');
    if (categoryTarget) {
      selectCategory(categoryTarget.dataset.category);
      return;
    }
    const adminTarget = event.target.closest('[data-admin-tab]');
    if (adminTarget) {
      event.preventDefault();
      adminTab = adminTarget.dataset.adminTab;
      render();
      return;
    }
    const sideTarget = event.target.closest('[data-side-tab]');
    if (sideTarget && page === 'web') {
      event.preventDefault();
      webTab = sideTarget.dataset.sideTab;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  document.addEventListener('pointerover', (event) => {
    const categoryTarget = event.target.closest('[data-category]');
    if (categoryTarget) selectCategory(categoryTarget.dataset.category);
  });

  document.addEventListener('focusin', (event) => {
    const categoryTarget = event.target.closest('[data-category]');
    if (categoryTarget) selectCategory(categoryTarget.dataset.category);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modalRoot.innerHTML) {
      closeModal();
    }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.donut-segment')) {
      event.preventDefault();
      selectCategory(event.target.dataset.category);
    }
  });

  document.addEventListener('submit', (event) => {
    if (event.target.id === 'transfer-form') {
      event.preventDefault();
      submitTransfer(event.target);
    }
    if (event.target.id === 'deposit-form') {
      event.preventDefault();
      submitDeposit(event.target);
    }
  });

  document.addEventListener('input', (event) => {
    if (event.target.id === 'user-search') {
      const query = event.target.value.trim().toLowerCase();
      document.querySelectorAll('#user-table-body tr').forEach((row) => {
        row.hidden = !row.dataset.userSearch.includes(query);
      });
    }
    if (event.target.id === 'tx-search') {
      const query = event.target.value.trim().toLowerCase();
      document.querySelectorAll('#full-tx-list .transaction-row').forEach((row) => {
        row.hidden = !row.dataset.txSearch.includes(query);
      });
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        state = JSON.parse(event.newValue);
        render();
      } catch (_) {
        /* figyelmen kívül hagyjuk a hibás írást */
      }
    }
  });

  render();
})();