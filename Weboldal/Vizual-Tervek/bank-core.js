/*
 * Tölgy Bank – közös demo logika (csak böngésző, nincs szerver, nincs adatbázis)
 * - createDb():  demo adatok generálása (fix seed, mindig ugyanaz)
 * - handlers:    minden művelet (utalás, kártyatiltás, admin műveletek...) validációval
 * - connect():   egy helyi "kliens", amin keresztül az oldalak a handlereket hívják
 * Az adatok a lap memóriájában élnek: újratöltéskor visszaállnak az alapállapotra.
 */
window.BankCore = (function () {
  'use strict';

  /* ---------- segédek ---------- */
  const W = [9, 7, 3, 1];
  const digits = s => String(s || '').replace(/\D/g, '');
  const chk = b => [...b].reduce((a, x, i) => a + x * W[i % 4], 0) % 10 === 0;
  /** Magyar GIRO számlaszám ellenőrzése (16 vagy 24 jegy, 9-7-3-1 súlyozás blokkonként). */
  const giroOk = s => { const d = digits(s); return (d.length === 16 || d.length === 24) && chk(d.slice(0, 8)) && chk(d.slice(8)); };
  const fmtGiro = s => (digits(s).slice(0, 24).match(/.{1,8}/g) || []).join('-');
  const withCheck = d => { const s = [...d].reduce((a, x, i) => a + x * W[i % 4], 0); return d + ((10 - s % 10) % 10); };
  const giro = (bank7, rest15) => { const a = withCheck(bank7), b = withCheck(rest15); return `${a}-${b.slice(0, 8)}-${b.slice(8)}`; };
  const pad = n => String(n).padStart(2, '0');
  const stamp = () => { const d = new Date(); return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, time: `${pad(d.getHours())}:${pad(d.getMinutes())}` }; };
  const huf = n => new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 0 }).format(n) + ' Ft';
  const fail = (msg, status = 400) => { const e = new Error(msg); e.status = status; throw e; };
  const clone = o => JSON.parse(JSON.stringify(o));
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const daysBefore = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

  const TODAY = '2026-12-02';
  const STATUS = { AKTIV: 'Aktív', FELFUGGESZTETT: 'Felfüggesztett', LEZART: 'Lezárt' };
  const CARD_STATUS = { AKTIV: 'Aktív', IDEIGLENES: 'Ideiglenesen tiltva', VEGLEGES: 'Véglegesen tiltva' };
  const defSettings = () => ({ push: true, email: true, sms: false, smsMin: 50000, dayLimit: 1000000 });

  /** Költési kategóriák csoportosítása – a fánkdiagramok mindhárom felületen ezt használják. */
  const GROUPS = ['Lakhatás', 'Élelmiszer, étterem', 'Rezsi', 'Közlekedés', 'Szórakozás', 'Egyéb'];
  const GROUP_OF = { Lakhatás: 'Lakhatás', Élelmiszer: 'Élelmiszer, étterem', Étterem: 'Élelmiszer, étterem', Rezsi: 'Rezsi', Közlekedés: 'Közlekedés', Szórakozás: 'Szórakozás' };
  const NOT_SPENDING = new Set(['Átvezetés', 'Fizetés', 'Kamat']);
  function spendByGroup(txs, fromDate) {
    const m = {};
    txs.filter(t => t.amt < 0 && !t.pending && t.date >= fromDate && !NOT_SPENDING.has(t.cat) && t.cur !== 'EUR')
      .forEach(t => { const g = GROUP_OF[t.cat] || 'Egyéb'; m[g] = (m[g] || 0) - t.amt; });
    return GROUPS.map((n, i) => ({ n, v: m[n] || 0, i })).filter(x => x.v > 0);
  }

  /* ---------- demo adatbázis ---------- */
  function createDb() {
    const r = rng(42), pick = a => a[Math.floor(r() * a.length)], int = (a, b) => a + Math.floor(r() * (b - a + 1));
    const db = { customers: [], accounts: [], tx: [], cards: [], bens: [], settings: {}, audit: [], logins: {}, seq: { tx: 1, card: 1, ben: 1 } };
    const addTx = (no, date, time, partner, cat, amt, note, flagged = false) => db.tx.push({ id: db.seq.tx++, no, date, time, partner, cat, amt, note, flagged, pending: false });
    const mainNo = id => giro('9990001', String(10000000 + id * 137) + '0000000');

    // 1. ügyfél: a netbank / mobilapp demo felhasználója
    db.customers.push({ id: 1, name: 'Szabó Péter', email: 'szabo.peter@example.hu', phone: '+36 30 123 4567', city: 'Budapest', addr: '1111 Budapest, Minta utca 12.', registered: '2019-04-15', status: 'AKTIV' });
    const A1 = '99900016-12345678-00000008', A2 = '99900016-12345678-10000016', A3 = '99900016-12345678-20000024';
    db.accounts.push({ no: A1, cid: 1, name: 'Tölgy Számla', type: 'Lakossági bankszámla', cur: 'HUF', bal: 1248350, frozen: false },
      { no: A2, cid: 1, name: 'Megtakarítás', type: 'Megtakarítási számla', cur: 'HUF', bal: 3500000, frozen: false },
      { no: A3, cid: 1, name: 'Euro számla', type: 'Devizaszámla', cur: 'EUR', bal: 842.5, frozen: false });

    // 2. ügyfél: Kovács Bence – a mi bankunkban van, így a Péter → Bence utalás nála is megjelenik
    db.customers.push({ id: 2, name: 'Kovács Bence', email: 'kovacs.bence2@example.hu', phone: '+36 20 555 1234', city: 'Tatabánya', addr: '2800 Tatabánya, Minta tér 3.', registered: '2021-09-01', status: 'AKTIV' });
    const B1 = mainNo(2);
    db.accounts.push({ no: B1, cid: 2, name: 'Tölgy Számla', type: 'Lakossági bankszámla', cur: 'HUF', bal: 284500, frozen: false });

    [['2026-12-02', '08:12', A1, 'Spar Market', 'Élelmiszer', -8740, 'Kártyás vásárlás'], ['2026-12-01', '17:40', A1, 'MOL töltőállomás', 'Közlekedés', -21500, 'Kártyás vásárlás'],
     ['2026-12-01', '09:00', A1, 'Nagy Éva', 'Lakhatás', -160000, 'Albérlet 2026/12'], ['2026-11-30', '06:00', A1, 'Minta Informatikai Kft.', 'Fizetés', 485000, 'Munkabér 2026/11'],
     ['2026-11-29', '19:22', A1, 'Wolt', 'Étterem', -6890, 'Online vásárlás'], ['2026-11-28', '18:05', A1, 'Tesco Hipermarket', 'Élelmiszer', -23410, 'Kártyás vásárlás'],
     ['2026-11-27', '03:10', A1, 'Áramszolgáltató Zrt.', 'Rezsi', -14320, 'Csoportos beszedés'], ['2026-11-26', '21:14', A1, 'Kovács Bence', 'Egyéb', 12000, 'Koncertjegy fele'],
     ['2026-11-25', '22:41', A1, 'Steam', 'Szórakozás', -9990, 'Online vásárlás'], ['2026-11-24', '07:30', A1, 'BKV bérlet', 'Közlekedés', -8950, 'Online vásárlás'],
     ['2026-11-23', '11:02', A1, 'Patika Plusz', 'Egészség', -4380, 'Kártyás vásárlás'], ['2026-11-22', '10:00', A1, 'Megtakarítás', 'Átvezetés', -50000, 'Havi félretevés'],
     ['2026-11-21', '17:48', A1, 'Lidl', 'Élelmiszer', -15620, 'Kártyás vásárlás'], ['2026-11-20', '03:10', A1, 'Telefonszolgáltató Nyrt.', 'Rezsi', -7990, 'Csoportos beszedés'],
     ['2026-11-18', '15:33', A1, 'Decathlon', 'Vásárlás', -18990, 'Kártyás vásárlás'], ['2026-11-16', '20:10', A1, 'Mozi Center', 'Szórakozás', -5600, 'Kártyás vásárlás'],
     ['2026-11-15', '19:47', A1, 'Pizza Forte', 'Étterem', -11200, 'Kártyás vásárlás'], ['2026-11-12', '13:20', A1, 'ATM készpénzfelvétel', 'Egyéb', -30000, 'Tölgy Bank ATM, Budapest'],
     ['2026-11-10', '03:10', A1, 'Gázszolgáltató Zrt.', 'Rezsi', -9870, 'Csoportos beszedés'], ['2026-11-08', '16:55', A1, 'Aldi', 'Élelmiszer', -12340, 'Kártyás vásárlás'],
     ['2026-11-05', '00:05', A1, 'Streaming előfizetés', 'Szórakozás', -3990, 'Ismétlődő kártyás fizetés'], ['2026-11-03', '08:40', A1, 'Spar Market', 'Élelmiszer', -6420, 'Kártyás vásárlás'],
     ['2026-11-22', '10:00', A2, 'Tölgy Számla', 'Átvezetés', 50000, 'Havi félretevés'], ['2026-11-01', '00:10', A2, 'Tölgy Bank', 'Kamat', 11980, 'Kamatjóváírás 2026/10'],
     ['2026-11-28', '14:02', A3, 'Booking.com', 'Utazás', -212.4, 'Szállásfoglalás'], ['2026-11-14', '09:00', A3, 'Saját átváltás', 'Átvezetés', 300, 'HUF → EUR'],
     ['2026-11-26', '21:14', B1, 'Szabó Péter', 'Utalás', -12000, 'Koncertjegy fele'], ['2026-11-30', '06:00', B1, 'Munkáltató Kft.', 'Fizetés', 342000, 'Munkabér 2026/11']
    ].forEach(t => addTx(t[2], t[0], t[1], t[3], t[4], t[5], t[6]));

    db.cards.push({ id: db.seq.card++, cid: 1, no: A1, last4: '4417', exp: '09/29', status: 'AKTIV', online: true, abroad: false, nfc: true, pos: 300000, atm: 150000 },
      { id: db.seq.card++, cid: 2, no: B1, last4: '8120', exp: '03/28', status: 'AKTIV', online: true, abroad: false, nfc: true, pos: 300000, atm: 150000 });
    db.bens.push({ id: db.seq.ben++, cid: 1, name: 'Nagy Éva', no: '99800026-44556677-00000002', note: 'Albérlet' },
      { id: db.seq.ben++, cid: 1, name: 'Kovács Bence', no: B1, note: 'Barát – szintén Tölgy Bankos' },
      { id: db.seq.ben++, cid: 1, name: 'Társasház Közös Képviselet', no: '99600046-11223344-00000002', note: 'Közös költség' });
    db.settings[1] = defSettings();
    db.settings[2] = defSettings();
    db.logins[1] = [['2026-12-02 08:14', 'Chrome / Windows', '192.0.2.14', 'Sikeres'], ['2026-11-30 19:42', 'Tölgy app / Android', '198.51.100.7', 'Sikeres'],
      ['2026-11-28 07:55', 'Chrome / Windows', '192.0.2.14', 'Sikeres'], ['2026-11-27 22:10', 'Firefox / Linux', '203.0.113.90', 'Hibás jelszó']];

    // további generált ügyfelek az admin panelhez
    const LAST = ['Nagy', 'Kovács', 'Tóth', 'Szabó', 'Horváth', 'Varga', 'Kiss', 'Molnár', 'Németh', 'Farkas', 'Balogh', 'Papp', 'Takács', 'Juhász', 'Lakatos', 'Mészáros', 'Oláh', 'Simon', 'Rácz', 'Fekete'];
    const FIRST = ['Anna', 'Bence', 'Eszter', 'Gábor', 'Zsófia', 'Dávid', 'Réka', 'Tamás', 'Katalin', 'Máté', 'Lilla', 'Ádám', 'Dóra', 'Balázs', 'Nóra', 'Levente', 'Vivien', 'Zoltán', 'Petra', 'Márton'];
    const CITY = ['Budapest', 'Debrecen', 'Szeged', 'Pécs', 'Győr', 'Tatabánya', 'Székesfehérvár', 'Miskolc', 'Esztergom', 'Sopron'];
    const MER = [['Spar Market', 'Élelmiszer'], ['Tesco Hipermarket', 'Élelmiszer'], ['Lidl', 'Élelmiszer'], ['MOL töltőállomás', 'Közlekedés'], ['BKV bérlet', 'Közlekedés'],
      ['Áramszolgáltató Zrt.', 'Rezsi'], ['Gázszolgáltató Zrt.', 'Rezsi'], ['Wolt', 'Étterem'], ['Pizza Forte', 'Étterem'], ['Steam', 'Szórakozás'], ['Mozi Center', 'Szórakozás'],
      ['Decathlon', 'Vásárlás'], ['Patika Plusz', 'Egészség'], ['Albérlet', 'Lakhatás'], ['ATM készpénzfelvétel', 'Egyéb']];
    const deacc = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    for (let id = 3; id <= 48; id++) {
      const f = pick(FIRST), l = pick(LAST), city = pick(CITY);
      db.customers.push({ id, name: `${l} ${f}`, email: `${deacc(f)}.${deacc(l)}${id}@example.hu`, phone: `+36 ${pick([20, 30, 70])} ${String(int(100, 999))} ${String(int(1000, 9999))}`,
        city, addr: `${city}, Minta utca ${int(1, 99)}.`, registered: daysBefore(TODAY, int(30, 2500)), status: id % 17 === 0 ? 'FELFUGGESZTETT' : id % 23 === 0 ? 'LEZART' : 'AKTIV' });
      const no = mainNo(id);
      db.accounts.push({ no, cid: id, name: 'Tölgy Számla', type: 'Lakossági bankszámla', cur: 'HUF', bal: int(50, 2500) * 1000, frozen: false });
      if (r() < 0.35) db.accounts.push({ no: giro('9990001', String(10000000 + id * 137) + '1000000'), cid: id, name: 'Megtakarítás', type: 'Megtakarítási számla', cur: 'HUF', bal: int(200, 8000) * 1000, frozen: false });
      if (r() < 0.2) db.accounts.push({ no: giro('9990001', String(10000000 + id * 137) + '2000000'), cid: id, name: 'Euro számla', type: 'Devizaszámla', cur: 'EUR', bal: int(100, 5000), frozen: false });
      db.cards.push({ id: db.seq.card++, cid: id, no, last4: String(int(1000, 9999)), exp: `${pad(int(1, 12))}/${int(27, 30)}`, status: id % 11 === 0 ? 'IDEIGLENES' : 'AKTIV', online: true, abroad: r() < 0.3, nfc: true, pos: 300000, atm: 150000 });
      db.settings[id] = defSettings();
      for (const d of ['2026-11-01', '2026-12-01']) addTx(no, d, '06:00', 'Munkáltató Kft.', 'Fizetés', int(300, 700) * 1000, 'Munkabér');
      for (let k = int(6, 14); k > 0; k--) {
        const m = pick(MER), date = daysBefore(TODAY, int(0, 44));
        addTx(no, date, `${pad(date === TODAY ? int(6, 9) : int(7, 22))}:${pad(int(0, 59))}`, m[0], m[1], m[1] === 'Lakhatás' ? -int(120, 220) * 1000 : -int(1, 40) * 1000 - int(0, 999), 'Kártyás vásárlás');
      }
    }
    // gyanús, nagy összegű tételek
    const huAccs = db.accounts.filter(a => a.cur === 'HUF' && a.cid > 2);
    for (let k = 0; k < 6; k++) {
      const a = pick(huAccs);
      addTx(a.no, daysBefore(TODAY, int(0, 9)), `0${int(1, 4)}:${pad(int(0, 59))}`, 'Ismeretlen külföldi kedvezményezett', 'Utalás', -int(1500, 4500) * 1000, 'Nemzetközi utalás', k % 2 === 0);
    }
    db.audit.push({ time: '2026-12-02 07:58', who: 'rendszer', action: 'Napi zárás lefutott', target: '–' },
      { time: '2026-12-01 16:12', who: 'kiss.reka', action: 'Kártya ideiglenesen tiltva', target: 'Kártya #12' },
      { time: '2026-12-01 10:03', who: 'kiss.reka', action: 'Ügyfél felfüggesztve', target: 'Ügyfél #17' });
    return db;
  }

  /* ---------- műveletek ---------- */
  const custOf = (db, cid) => db.customers.find(c => c.id === Number(cid)) || fail('Nincs ilyen ügyfél.', 404);
  const log = (db, who, action, target) => { const s = stamp(); db.audit.push({ time: `${s.date} ${s.time}`, who, action, target }); };
  const curOf = (db, no) => (db.accounts.find(a => a.no === no) || {}).cur || 'HUF';

  function customerView(db, cid) {
    const c = custOf(db, cid), accs = db.accounts.filter(a => a.cid === c.id), nos = new Set(accs.map(a => a.no));
    return {
      user: { id: c.id, name: c.name, email: c.email, phone: c.phone, addr: c.addr, status: c.status },
      accounts: accs, tx: db.tx.filter(t => nos.has(t.no)).map(t => ({ ...t, cur: curOf(db, t.no) })),
      cards: db.cards.filter(k => k.cid === c.id && k.status !== 'VEGLEGES'), bens: db.bens.filter(b => b.cid === c.id),
      set: db.settings[c.id] || defSettings(), logins: db.logins[c.id] || []
    };
  }

  const handlers = {
    /* ---- ügyfél (netbank, mobilapp) ---- */
    login(db, ctx, p, b) {
      if (b.user !== 'demo' || b.pass !== 'demo1234') fail('Hibás azonosító vagy jelszó.', 401);
      const c = custOf(db, ctx.cid);
      if (c.status !== 'AKTIV') fail('A hozzáférésed fel van függesztve. Keresd az ügyfélszolgálatot.', 403);
      const s = stamp();
      (db.logins[c.id] = db.logins[c.id] || []).unshift([`${s.date} ${s.time}`, b.device || 'Böngésző', b.ip || '–', 'Sikeres']);
      return { name: c.name };
    },
    pinLogin(db, ctx, p, b) {
      if (b.pin !== '1234') fail('Hibás PIN-kód.', 401);
      const c = custOf(db, ctx.cid);
      if (c.status !== 'AKTIV') fail('A hozzáférésed fel van függesztve.', 403);
      return { name: c.name };
    },
    me: (db, ctx) => customerView(db, ctx.cid),

    transfer(db, ctx, p, b) {
      const c = custOf(db, ctx.cid);
      if (c.status !== 'AKTIV') fail('A hozzáférésed fel van függesztve, utalás nem indítható.', 403);
      const src = db.accounts.find(a => a.no === b.from && a.cid === c.id) || fail('Ismeretlen terhelendő számla.');
      if (src.frozen) fail('A számla zárolva van, utalás nem indítható. Keresd az ügyfélszolgálatot.', 403);
      if (src.cur !== 'HUF') fail('Devizaszámláról a demóban nem lehet utalni.');
      const amt = Math.round(Number(b.amt));
      if (!b.name || !String(b.name).trim()) fail('Add meg a kedvezményezett nevét.');
      if (!giroOk(b.no)) fail('A számlaszám érvénytelen.');
      const no = fmtGiro(b.no);
      if (no === src.no) fail('A terhelendő és a jóváírandó számla nem lehet ugyanaz.');
      if (!(amt > 0)) fail('Add meg az összeget.');
      if (amt > src.bal) fail('Nincs elég fedezet.');
      const set = db.settings[c.id] || defSettings();
      if (amt > set.dayLimit) fail(`Az összeg meghaladja a napi utalási limitet (${huf(set.dayLimit)}).`);
      const s = stamp(), later = b.when === 'later' && b.date && b.date > s.date;
      const dst = db.accounts.find(a => a.no === no), own = !!dst && dst.cid === c.id;
      const note = String(b.note || '').trim().slice(0, 140) || (own ? 'Átvezetés' : 'Átutalás');
      const t = { id: db.seq.tx++, no: src.no, date: later ? b.date : s.date, time: later ? '00:00' : s.time, partner: String(b.name).trim().slice(0, 70),
        cat: own ? 'Átvezetés' : 'Utalás', amt: -amt, note, flagged: !own && amt >= 1000000, pending: !!later, to: no };
      db.tx.push(t);
      if (!later) {
        src.bal -= amt;
        if (dst) {
          dst.bal += amt;
          db.tx.push({ id: db.seq.tx++, no: dst.no, date: s.date, time: s.time, partner: own ? src.name : c.name, cat: own ? 'Átvezetés' : 'Utalás', amt, note, flagged: false, pending: false });
        }
      }
      if (b.save && !own && !db.bens.some(x => x.cid === c.id && x.no === no)) db.bens.push({ id: db.seq.ben++, cid: c.id, name: t.partner, no, note: '' });
      if (t.flagged) log(db, 'rendszer', `Nagy összegű utalás automatikusan megjelölve (${huf(amt)})`, `Tétel #${t.id}`);
      return { tx: t, internal: !!dst };
    },

    setCard(db, ctx, p, b) {
      const c = custOf(db, ctx.cid), card = db.cards.find(k => k.id === Number(p.id) && k.cid === c.id) || fail('Nincs ilyen kártya.', 404);
      if (card.status === 'VEGLEGES') fail('Ez a kártya véglegesen le van tiltva.');
      if ('blocked' in b) { card.status = b.blocked ? 'IDEIGLENES' : 'AKTIV'; log(db, `ügyfél: ${c.name}`, b.blocked ? 'Kártya ideiglenesen tiltva (netbank)' : 'Kártya tiltás feloldva (netbank)', `Kártya #${card.id}`); }
      for (const k of ['online', 'abroad', 'nfc']) if (k in b) card[k] = !!b[k];
      if ('pos' in b) card.pos = Math.max(0, Math.min(1000000, Math.round(b.pos)));
      if ('atm' in b) card.atm = Math.max(0, Math.min(500000, Math.round(b.atm)));
      if (b.lost) {
        card.status = 'VEGLEGES';
        const n = { ...card, id: db.seq.card++, last4: String(1000 + Math.floor(Math.random() * 9000)), exp: '12/30', status: 'AKTIV' };
        db.cards.push(n);
        log(db, `ügyfél: ${c.name}`, 'Elveszett kártya bejelentve, pótkártya rendelve', `Kártya #${card.id} → #${n.id}`);
        return { card: n };
      }
      return { card };
    },
    addBen(db, ctx, p, b) {
      const c = custOf(db, ctx.cid);
      if (!b.name || !String(b.name).trim()) fail('Add meg a nevet.');
      if (!giroOk(b.no)) fail('Érvénytelen számlaszám.');
      const ben = { id: db.seq.ben++, cid: c.id, name: String(b.name).trim().slice(0, 70), no: fmtGiro(b.no), note: String(b.note || '').trim().slice(0, 40) };
      db.bens.push(ben);
      return ben;
    },
    delBen(db, ctx, p) {
      const i = db.bens.findIndex(x => x.id === Number(p.id) && x.cid === ctx.cid);
      if (i < 0) fail('Nincs ilyen kedvezményezett.', 404);
      db.bens.splice(i, 1);
      return { ok: true };
    },
    setSettings(db, ctx, p, b) {
      const s = db.settings[ctx.cid] = db.settings[ctx.cid] || defSettings();
      for (const k of ['push', 'email', 'sms']) if (k in b) s[k] = !!b[k];
      for (const k of ['smsMin', 'dayLimit']) if (k in b) { const v = Math.round(Number(b[k])); if (!(v >= 0)) fail('Érvénytelen összeg.'); s[k] = v; }
      return s;
    },

    /* ---- admin panel ---- */
    adminLogin(db, ctx, p, b) {
      if (b.user !== 'admin' || b.pass !== 'admin123') fail('Hibás felhasználónév vagy jelszó.', 401);
      log(db, 'admin', 'Bejelentkezés', 'admin felület');
      return { name: 'Demo Adminisztrátor', user: 'admin' };
    },
    overview: db => ({ customers: db.customers, accounts: db.accounts, tx: db.tx.map(t => ({ ...t, cur: curOf(db, t.no) })), cards: db.cards, audit: [...db.audit].sort((a, b) => b.time.localeCompare(a.time)) }),
    saveCustomer(db, ctx, p, b) {
      const name = String(b.name || '').trim(), email = String(b.email || '').trim(), phone = String(b.phone || '').trim(), city = String(b.city || '').trim();
      if (name.split(/\s+/).length < 2) fail('Add meg a teljes nevet (vezeték- és keresztnév).');
      if (!/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(email)) fail('Érvénytelen e-mail cím.');
      if (!/^\+36\d{8,9}$/.test(phone.replace(/\s/g, ''))) fail('A telefonszám formátuma: +36 30 123 4567');
      if (!city) fail('Add meg a várost.');
      if (db.customers.some(c => c.email === email && c.id !== Number(b.id))) fail('Ezzel az e-mail címmel már van ügyfél.');
      if (b.id) {
        const c = custOf(db, b.id);
        Object.assign(c, { name, email, phone, city });
        log(db, ctx.who, 'Ügyféladatok módosítva', `Ügyfél #${c.id}`);
        return c;
      }
      const id = Math.max(...db.customers.map(c => c.id)) + 1, no = giro('9990001', String(10000000 + id * 137) + '0000000');
      const c = { id, name, email, phone, city, addr: city, registered: stamp().date, status: 'AKTIV' };
      db.customers.push(c);
      db.accounts.push({ no, cid: id, name: 'Tölgy Számla', type: 'Lakossági bankszámla', cur: 'HUF', bal: 0, frozen: false });
      db.cards.push({ id: db.seq.card++, cid: id, no, last4: String(1000 + Math.floor(Math.random() * 9000)), exp: '12/30', status: 'AKTIV', online: true, abroad: false, nfc: true, pos: 300000, atm: 150000 });
      db.settings[id] = defSettings();
      log(db, ctx.who, 'Új ügyfél felvéve, számla és kártya nyitva', `Ügyfél #${id}`);
      return c;
    },
    setCustomerStatus(db, ctx, p, b) {
      const c = custOf(db, p.id);
      if (!STATUS[b.status]) fail('Érvénytelen státusz.');
      c.status = b.status;
      log(db, ctx.who, `Ügyfél státusza: ${STATUS[b.status]}`, `Ügyfél #${c.id}`);
      return c;
    },
    setFrozen(db, ctx, p, b) {
      const a = db.accounts.find(x => x.no === p.id) || fail('Nincs ilyen számla.', 404);
      a.frozen = !!b.frozen;
      log(db, ctx.who, a.frozen ? 'Számla zárolva' : 'Számla zárolása feloldva', a.no);
      return a;
    },
    setFlag(db, ctx, p, b) {
      const t = db.tx.find(x => x.id === Number(p.id)) || fail('Nincs ilyen tétel.', 404);
      t.flagged = !!b.flagged;
      log(db, ctx.who, t.flagged ? 'Tétel gyanúsnak jelölve' : 'Gyanús jelölés törölve', `Tétel #${t.id}`);
      return t;
    },
    setCardStatus(db, ctx, p, b) {
      const k = db.cards.find(x => x.id === Number(p.id)) || fail('Nincs ilyen kártya.', 404);
      if (!CARD_STATUS[b.status]) fail('Érvénytelen státusz.');
      if (k.status === 'VEGLEGES') fail('Véglegesen tiltott kártyán nem lehet módosítani.');
      k.status = b.status;
      log(db, ctx.who, `Kártya státusza: ${CARD_STATUS[b.status]}`, `Kártya #${k.id}`);
      return k;
    }
  };

  /* ---------- kliens az oldalaknak ---------- */
  function connect() {
    const db = createDb();
    return Promise.resolve({
      call(name, params = {}, body) {
        try { return Promise.resolve(clone(handlers[name](db, { cid: 1, who: 'admin' }, params, body || {}) ?? { ok: true })); }
        catch (e) { return Promise.reject(e); }
      }
    });
  }

  return { TODAY, STATUS, CARD_STATUS, GROUPS, giroOk, fmtGiro, giro, spendByGroup, createDb, handlers, connect, customerView };
})();
