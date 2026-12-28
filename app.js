/* ==========================================================================
   BB-komentokeskus — Pure Web App Engine (GitHub Pages + Automated Briefs)
   ========================================================================== */

(() => {
  const STATE_KEY = 'bb_komentokeskus_web_2026_v1';
  const THEME_KEY = 'bb_komentokeskus_theme';
  const LIVE_FORUMS_URL = './data/live-forums.json';
  const FORUM_DIGESTS_URL = './data/forum-digests.json';
  const CAST_URL = './data/cast.json';

  const AVATAR_PALETTE = [
    '#0284c7', '#0d9488', '#d97706', '#dc2626',
    '#2563eb', '#059669', '#ea580c', '#e11d48',
    '#0891b2', '#65a30d', '#ca8a04', '#475569'
  ];

  const STATUS_META = {
    active: { label: 'Talossa', cls: 'status-active' },
    nominated: { label: 'Häätöäänestyksessä', cls: 'status-nominated' },
    candidate: { label: '14. asukas -ehdokas', cls: 'status-candidate' },
    evicted: { label: 'Häädetty', cls: 'status-evicted' }
  };

  const REL_META = {
    ally: { label: 'Liittolainen', color: '#22c55e', dash: '' },
    spark: { label: 'Kipinöi', color: '#f59e0b', dash: '' },
    conflict: { label: 'Kitkaa / riita', color: '#ef4444', dash: '' },
    tactical: { label: 'Taktinen', color: '#94a3b8', dash: '6 4' }
  };

  const TAG_LABELS = {
    draama: 'Draama',
    tehtava: 'Viikkotehtävä',
    bileet: 'Bileet',
    juonittelu: 'Juonittelu',
    hauska: 'Hauska',
    rikkomus: 'Sääntörikkomus',
    muu: 'Muu'
  };

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function currentHHMM() {
    return new Date().toLocaleTimeString('fi-FI', { hour: '2-digit', minute: '2-digit', hour12: false });
  }

  function circlePos(idx, total) {
    const cx = 380, cy = 245, rx = 275, ry = 180;
    const angle = (Math.PI * 2 * idx) / Math.max(1, total) - Math.PI / 2;
    return {
      x: Math.round(cx + rx * Math.cos(angle)),
      y: Math.round(cy + ry * Math.sin(angle))
    };
  }

  const OFFICIAL_CAST_FALLBACK = [
    { id: 'hm_emma', name: 'Emma', age: '23', city: 'Tampere', tags: ['ryhmä 1', 'sisäpuutarha'], color: '#0284c7', note: 'Media-alan opiskelija kimppakämpässä. Feministi, puhelias ja setämieshuumorin ystävä — ei viihdy hiljaisissa hetkissä.' },
    { id: 'hm_kristofer', name: 'Kristofer', age: '28', city: 'Espoo', tags: ['ryhmä 1', 'sisäpuutarha'], color: '#0d9488', note: 'Virolaissyntyinen rakennusmies. Tarkat terveys- ja liikuntarutiinit, jakaa mielellään elämänohjeita ja arvostaa suorapuheisuutta.' },
    { id: 'hm_zinna', name: 'Zinna', age: '36', city: 'Helsinki', tags: ['ryhmä 1', 'sisäpuutarha'], color: '#d97706', note: 'Irlantilainen, Lappeenrannasta lähtöisin oleva vaatekaupan työntekijä. Persoonallinen musta tyyli, lepakko- ja Disney-Pahatar-fani.' },
    { id: 'hm_tuulia', name: 'Tuulia', age: '39', city: 'Helsinki', tags: ['ryhmä 1', 'sisäpuutarha'], color: '#dc2626', note: 'Myyntipäällikkö ja kolmen lapsen äiti. Lestadiolaistaustainen shamaanirumpua soittava noitasielu — tunteet näkyvät heti päällepäin.' },
    { id: 'hm_luka', name: 'Luka', age: '22', city: 'Jyväskylä', tags: ['ryhmä 1', 'sisäpuutarha'], color: '#2563eb', note: 'Liikuntapedagogiikan opiskelija ja apulaisvuoropäällikkö. Luonteva johtaja, taitava lukemaan ihmisiä, vahvat kristilliset arvot.' },
    { id: 'hm_essi', name: 'Essi', age: '37', city: 'Kouvola', tags: ['ryhmä 1', 'sisäpuutarha'], color: '#059669', note: 'Insinööri kahden kissan kanssa. Räväkkä ja mustan huumorin ystävä, mutta ironisen pinnan alla herkkä ja innostuva prinsessa.' },
    { id: 'hm_ari_jussi', name: 'Ari-Jussi', age: '30', city: 'Espoo', tags: ['ryhmä 1', 'sisäpuutarha'], color: '#ea580c', note: 'Kuhmosta kotoisin oleva ex-turvallisuusalan ammattilainen ja shakkistriimaaja. Itseään hämmentäjäksi kutsuva tarinankertoja ja provosoija.' },
    { id: 'hm_nooa', name: 'Nooa', age: '22', city: 'Jyväskylä', tags: ['ryhmä 2', 'talo'], color: '#e11d48', note: 'Päiväkodin työntekijä, lastenhoitajaopiskelija, taiteilija ja nuortenohjelman juontaja. Pyörremyrskyn energia, tauoton puhe ja musta pipo.' },
    { id: 'hm_ville_markus', name: 'Ville-Markus', age: '26', city: 'Turku', tags: ['ryhmä 2', 'talo'], color: '#0891b2', note: 'Uudestakaupungista kotoisin oleva myyntineuvottelija, laulaja ja DJ ("tuleva tangokuningas"). Voimakkaat tunteet ja suorat mielipiteet.' },
    { id: 'hm_antti', name: 'Antti', age: '45', city: 'Sodankylä', tags: ['ryhmä 2', 'talo'], color: '#65a30d', note: 'Reservin kapteeni ja monialayrittäjä Sattasen kylästä. Kaksi lastenlasta, remppaa vanhaa varuskuntaa — haaveena kultakaivaus.' },
    { id: 'hm_elsa', name: 'Elsa', age: '25', city: 'Valkeakoski', tags: ['ryhmä 2', 'talo'], color: '#ca8a04', note: 'Kauneusalan yrittäjä. Vauhdikas ja suorasanainen — yhdistelmä porukan pelleä ja huolehtivaa äitihahmoa ("joko voittaja tai meemi").' },
    { id: 'hm_cherno', name: 'Cherno', age: '30', city: 'Helsinki', tags: ['ryhmä 2', 'talo'], color: '#475569', note: 'Radiotuottaja ja "Höpöheikki". Puhelias salaisuuksien kuuntelija, jonka tunnelma voi vaihdella nopeasti — draaman ystävä popcornit kädessä.' },
    { id: 'hm_heidi', name: 'Heidi', age: '44', city: 'Syri', tags: ['ryhmä 2', 'talo'], color: '#0284c7', note: 'Hoitaja, sisustaja ja 7 lapsen äiti. Polyamorisessa suhteessa elävä anarkisti, joka ei kestä auktoriteetteja — asuu vanhalla kyläkoululla rescue-eläinten kanssa.' },
    { id: 'hm_iris', name: 'Iris', age: '68', city: 'Seinäjoki', tags: ['ryhmä 2', 'talo', '14. asukas (47%)'], color: '#d97706', note: 'Katsojaäänestyksen voittaja (47 % äänistä!). Kauneusalan eläkeläinen, innostuva seikkailija ja runotyttö — arvostaa oikeudenmukaisuutta ja siveellistä käytöstä.' }
  ];

  function defaultState() {
    return {
      seasonStart: '2026-12-27',
      currentDay: 0,
      appliedCastVersion: '2026-12-27-kickoff',
      housemates: OFFICIAL_CAST_FALLBACK.map((h, i) => ({
        id: h.id,
        name: h.name,
        age: h.age,
        city: h.city,
        status: 'active',
        score: 6,
        photo: '',
        evictedWeek: '',
        tags: [...h.tags],
        note: h.note,
        color: h.color,
        pos: circlePos(i, OFFICIAL_CAST_FALLBACK.length)
      })),
      rankingSnapshots: [],
      relations: [],
      events: [
        {
          id: 'ev_kickoff_split', day: 1, time: '21:30', tag: 'draama', stream: 'Suora lähetys',
          housemates: ['Iris', 'Emma', 'Kristofer', 'Zinna', 'Tuulia', 'Luka', 'Essi', 'Ari-Jussi'],
          text: 'Kickoff-käänne! BB jakoi 14 asukasta kahteen ryhmään ennen kuin kaikki ehtivät tavata: Emma, Kristofer, Zinna, Tuulia, Luka, Essi ja Ari-Jussi passitettiin sisäpuutarhaan ennen muiden tuloa. Iris voitti katsojaäänestyksen 14. asukkaaksi 47 % ääniosuudella!'
        }
      ],
      weeks: [
        {
          number: 1, title: 'Viikko 1 — Talvikauden avaus',
          taskName: 'Uudenvuoden juhlinta — jopa 12 juhlaseremoniaa',
          taskStatus: 'kesken', budget: '', nominations: [], nominees: [], evicted: '', evictionPct: ''
        }
      ],
      briefs: [
        {
          id: 'br_kickoff_result',
          title: 'Kickoff-katsaus — Kaikki 14 asukasta talossa & jako kahtia!',
          slot: 'Kickoff 27.12.',
          date: '27.12.2026',
          body: [
            '• 14. asukas ratkesi: Iris (68, Seinäjoki) äänestettiin taloon 47 % ääniosuudella (Lotta ja Aksu jäivät ulkopuolelle).',
            '• Avausillan käänne: Big Brother jakoi asukkaat kahteen 7 hengen ryhmään — Ryhmä 1 (Emma, Kristofer, Zinna, Tuulia, Luka, Essi, Ari-Jussi) sisäpuutarhaan, Ryhmä 2 (Nooa, Ville-Markus, Antti, Elsa, Cherno, Heidi, Iris) taloon.',
            '• Viikko 1 -tehtävä: Asukkaat valmistautuvat torstain uudenvuoden juhlintaan — tai peräti kahteentoista juhlaseremoniaan.',
            '• Kauden tiedot: 8 viikkoa (57 päivää), finaali 21.2.2027, voittopotti 30 000 €.'
          ].join('\n')
        }
      ],
      savedForumGems: [],
      forumClips: [],
      lastSeenForumIso: ''
    };
  }

  let state = (() => {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        ...defaultState(),
        ...parsed,
        appliedCastVersion: parsed.appliedCastVersion || '',
        savedForumGems: Array.isArray(parsed.savedForumGems) ? parsed.savedForumGems : [],
        forumClips: Array.isArray(parsed.forumClips) ? parsed.forumClips : []
      };
    } catch {
      return defaultState();
    }
  })();

  let viewMode = 'wall';
  let weeksViewMode = 'week';
  let matrixWeekFilter = 'all';
  let chartScope = 'top6';
  let hmFilter = 'all';
  let hmQuery = '';
  let eventTagFilter = 'all';
  let eventQuery = '';
  let selectedWeekNum = state.weeks[0]?.number || 1;

  let forumDigestsData = null;
  let selectedDigestId = null;
  let forumKindFilter = 'all';
  let forumSourceFilter = 'all';
  let forumSort = 'newest';
  let forumHmFilterId = '';
  let forumQuery = '';
  let forumVisibleLimit = 30;
  let timelineDayFilter = 'all';
  let timelineChronological = false;
  let buzzWindow = '24h';
  let buzzShowAll = false;
  const expandedForumIds = new Set();
  const clipSelectedHmIds = new Set();

  let hoveredHmId = null;
  let dragHmId = null;
  let graphConnectMode = false;
  let graphConnectFromId = null;
  let graphFocusNodeId = null;
  let graphShowNoms = false;
  let activeDrawerHmId = null;
  let lastLiveForums = null;

  function saveState() {
    updateCounts();
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {
      showToast('Selaimen tallennustila täynnä — poista vanhoja kuvia tai ota JSON-varmuuskopio.');
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initials(name) {
    return (name || '?').trim().slice(0, 2).toUpperCase();
  }

  function computeSeasonDay() {
    if (state.currentDay && Number(state.currentDay) > 0) return `Päivä ${state.currentDay}`;
    const start = new Date(`${state.seasonStart}T20:00:00+02:00`);
    const now = new Date();
    if (now < start) return 'Startti 27.12.';
    return `Päivä ${Math.floor((now - start) / 86400000) + 1}`;
  }

  function getCurrentDayNumber() {
    if (state.currentDay && Number(state.currentDay) > 0) return Number(state.currentDay);
    const start = new Date(`${state.seasonStart}T20:00:00+02:00`);
    const now = new Date();
    if (now < start) return 1;
    return Math.max(1, Math.floor((now - start) / 86400000) + 1);
  }

  function updateCounts() {
    document.getElementById('count-housemates').textContent = state.housemates.length;
    const fCount = (forumDigestsData?.items?.length || 0) + (state.forumClips?.length || 0);
    const fCountEl = document.getElementById('count-forums');
    if (fCountEl) fCountEl.textContent = fCount;
    const unreadDot = document.getElementById('forums-unread-dot');
    if (unreadDot) {
      const hasNew = Boolean(
        forumDigestsData?.isoTimestamp &&
        (!state.lastSeenForumIso || forumDigestsData.isoTimestamp > state.lastSeenForumIso)
      );
      unreadDot.classList.toggle('hidden', !hasNew);
    }
    document.getElementById('count-relations').textContent = state.relations.length;
    document.getElementById('count-events').textContent = state.events.length;
    document.getElementById('count-weeks').textContent = state.weeks.length;
    document.getElementById('count-briefs').textContent = state.briefs.length;
    document.getElementById('season-day-display').textContent = computeSeasonDay();
  }

  /* ======================== ID-BASED NOMINATION & SURVIVAL ======================== */
  function hmByIdOrName(idOrName) {
    if (!idOrName) return null;
    const byId = state.housemates.find(h => h.id === idOrName);
    if (byId) return byId;
    const lower = String(idOrName).trim().toLowerCase();
    return state.housemates.find(h => h.name.toLowerCase() === lower) || null;
  }

  function resolveNomEntry(n) {
    const voterHm = hmByIdOrName(n.voterId || n.voter);
    const twoHm = hmByIdOrName(n.twoPtsId || n.twoPts);
    const oneHm = hmByIdOrName(n.onePtId || n.onePt);
    return {
      voterId: voterHm?.id || n.voterId || '',
      voterName: voterHm?.name || n.voter || '?',
      twoPtsId: twoHm?.id || n.twoPtsId || '',
      twoPtsName: twoHm?.name || n.twoPts || '?',
      onePtId: oneHm?.id || n.onePtId || '',
      onePtName: oneHm?.name || n.onePt || '?'
    };
  }

  function getNominationStats(activeOnly = false) {
    const activeIds = new Set(state.housemates.filter(h => h.status !== 'evicted').map(h => h.id));
    const received = {};
    const given = {};
    for (const w of state.weeks) {
      for (const raw of w.nominations || []) {
        const r = resolveNomEntry(raw);
        if (r.twoPtsId && (!activeOnly || activeIds.has(r.twoPtsId))) {
          received[r.twoPtsId] = (received[r.twoPtsId] || 0) + 2;
        }
        if (r.onePtId && (!activeOnly || activeIds.has(r.onePtId))) {
          received[r.onePtId] = (received[r.onePtId] || 0) + 1;
        }
        if (r.voterId) {
          given[r.voterId] = (given[r.voterId] || 0) + (r.twoPtsId ? 2 : 0) + (r.onePtId ? 1 : 0);
        }
      }
    }
    return { received, given };
  }

  function getSurvivalStats(hm) {
    let nominatedCount = 0, survivedCount = 0, evictedWeek = hm.evictedWeek || '';
    for (const w of state.weeks) {
      const nomIds = (w.nominees || []).map(x => hmByIdOrName(x)?.id || x);
      const evHm = hmByIdOrName(w.evicted);
      const wasNominated = nomIds.includes(hm.id) || (w.nominees || []).some(n => String(n).toLowerCase() === hm.name.toLowerCase());
      if (wasNominated) {
        nominatedCount++;
        if (evHm && evHm.id === hm.id) evictedWeek = String(w.number);
        else if (w.evicted) survivedCount++;
      }
    }
    return { nominatedCount, survivedCount, evictedWeek };
  }

  /* ======================== IMAGE COMPRESSION + DIRECT CTRL+V ======================== */
  function compressImageToAvatar(blobOrFile, maxSize = 220) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Kuvan luku epäonnistui'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Kuvaa ei voitu purkaa'));
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = maxSize; canvas.height = maxSize;
          const side = Math.min(img.width, img.height);
          canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, maxSize, maxSize);
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(blobOrFile);
    });
  }

  window.addEventListener('paste', async (e) => {
    if (!modalBackdrop.classList.contains('hidden')) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const targetId = hoveredHmId || activeDrawerHmId;
    if (!targetId) return;
    const hm = state.housemates.find(h => h.id === targetId);
    if (!hm) return;

    for (const item of e.clipboardData?.items || []) {
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        try {
          hm.photo = await compressImageToAvatar(item.getAsFile(), 220);
          saveState();
          renderHousemates();
          renderRelations();
          if (activeDrawerHmId === hm.id) renderProfileDrawer(hm.id);
          showToast(`📷 Kuva liitetty: ${hm.name}!`);
        } catch {
          showToast('Kuvan liittäminen epäonnistui.');
        }
        break;
      }
    }
  });

  /* ======================== SPARKLINE & DELTA ======================== */
  function getHousemateHistory(hm) {
    const pts = (state.rankingSnapshots || []).map(s => s.scores?.[hm.id]).filter(v => v != null);
    pts.push(Number(hm.score) || 5);
    return pts;
  }

  function getScoreDelta(hm) {
    const snaps = state.rankingSnapshots || [];
    if (!snaps.length) return null;
    const prev = snaps[snaps.length - 1]?.scores?.[hm.id];
    return prev == null ? null : (Number(hm.score) || 5) - Number(prev);
  }

  function renderDeltaBadge(delta) {
    if (delta === null || delta === undefined) return '';
    if (delta > 0) return `<span class="delta-pill delta-up">▲+${delta}</span>`;
    if (delta < 0) return `<span class="delta-pill delta-down">▼${delta}</span>`;
    return `<span class="delta-pill delta-flat">•0</span>`;
  }

  function renderSparklineSvg(values, color = '#38bdf8') {
    if (!values || values.length < 2) return '';
    const w = 50, h = 18, pad = 2;
    const coords = values.map((v, i) => [
      (pad + (i / (values.length - 1)) * (w - pad * 2)).toFixed(1),
      (h - pad - ((Math.max(1, Math.min(10, v)) - 1) / 9) * (h - pad * 2)).toFixed(1)
    ]);
    const d = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c[0]},${c[1]}`).join(' ');
    const last = coords[coords.length - 1];
    return `<svg class="sparkline-svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="${esc(color)}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /><circle cx="${last[0]}" cy="${last[1]}" r="2.2" fill="${esc(color)}" /></svg>`;
  }

  /* ======================== MODAL ======================== */
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  let modalCleanup = null;

  function openModal(title, htmlContent, onReady) {
    if (modalCleanup) { modalCleanup(); modalCleanup = null; }
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlContent;
    modalBackdrop.classList.remove('hidden');
    if (onReady) {
      const cleanup = onReady(modalBody);
      if (typeof cleanup === 'function') modalCleanup = cleanup;
    }
  }

  function closeModal() {
    if (modalCleanup) { modalCleanup(); modalCleanup = null; }
    modalBackdrop.classList.add('hidden');
    modalBody.innerHTML = '';
  }

  document.getElementById('modal-close').addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });

  /* ======================== PROFILE DRAWER ======================== */
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerBody = document.getElementById('drawer-body');
  const drawerTitle = document.getElementById('drawer-title');

  function openProfileDrawer(hmId) {
    activeDrawerHmId = hmId;
    renderProfileDrawer(hmId);
    drawerBackdrop.classList.remove('hidden');
  }

  function closeProfileDrawer() {
    activeDrawerHmId = null;
    drawerBackdrop.classList.add('hidden');
  }

  document.getElementById('drawer-close').addEventListener('click', closeProfileDrawer);
  drawerBackdrop.addEventListener('click', (e) => { if (e.target === drawerBackdrop) closeProfileDrawer(); });
  document.getElementById('drawer-edit-btn').addEventListener('click', () => {
    if (activeDrawerHmId) openHousemateModal(activeDrawerHmId);
  });

  function renderProfileDrawer(hmId) {
    const idx = state.housemates.findIndex(h => h.id === hmId);
    const hm = state.housemates[idx];
    if (!hm) { closeProfileDrawer(); return; }

    drawerTitle.textContent = `${hm.name} — Sija #${idx + 1}`;
    const st = STATUS_META[hm.status] || STATUS_META.active;
    const metaBits = [hm.age ? `${hm.age} v` : '', hm.city].filter(Boolean).join(' · ');
    const surv = getSurvivalStats(hm);
    const allMap = Object.fromEntries(state.housemates.map(h => [h.id, h]));
    const myRels = state.relations.filter(r => r.from === hm.id || r.to === hm.id);

    const receivedNoms = [], givenNoms = [];
    let recTotal = 0;
    state.weeks.forEach(w => {
      (w.nominations || []).forEach(raw => {
        const r = resolveNomEntry(raw);
        if (r.twoPtsId === hm.id) { recTotal += 2; receivedNoms.push({ week: w.number, voter: r.voterName, pts: 2 }); }
        if (r.onePtId === hm.id) { recTotal += 1; receivedNoms.push({ week: w.number, voter: r.voterName, pts: 1 }); }
        if (r.voterId === hm.id) { givenNoms.push({ week: w.number, two: r.twoPtsName, one: r.onePtName }); }
      });
    });

    const myEvents = state.events.filter(ev =>
      (ev.housemates || []).some(n => n.toLowerCase() === hm.name.toLowerCase()) ||
      (ev.text || '').toLowerCase().includes(hm.name.toLowerCase())
    );

    const survText = hm.status === 'evicted'
      ? `Häädetty${surv.evictedWeek ? ` Vk ${surv.evictedWeek}` : ''} (selvisi ${surv.survivedCount}/${surv.nominatedCount})`
      : surv.nominatedCount > 0
        ? `Selvinnyt ${surv.survivedCount}/${surv.nominatedCount} häätöäänestyksestä`
        : 'Ei vielä häätöäänestyksessä';

    drawerBody.innerHTML = `
      <div class="drawer-hero">
        <div class="drawer-avatar" id="drawer-photo-trigger" style="background:${esc(hm.color || '#0284c7')}" title="Klikkaa vaihtaaksesi tai paina Ctrl+V">
          ${hm.photo ? `<img src="${esc(hm.photo)}" alt="${esc(hm.name)}" />` : esc(initials(hm.name))}
          <span class="drawer-avatar-hint">Ctrl+V / vaihda</span>
        </div>
        <div style="min-width:0;flex:1">
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
            <strong style="font-size:17px">${esc(hm.name)}</strong>
            <span class="status-badge ${st.cls}">${st.label}</span>
          </div>
          ${metaBits ? `<div class="muted text-xs" style="margin-top:2px">${esc(metaBits)}</div>` : ''}
          <div style="margin-top:5px"><span class="survival-pill">🛡 ${esc(survText)}</span></div>
          <div class="score-pill" style="margin-top:7px">
            <input type="range" min="1" max="10" value="${Number(hm.score) || 5}" class="score-slider" id="drawer-score-slider" style="width:118px" />
            <span class="score-val" id="drawer-score-val">${Number(hm.score) || 5}/10</span>
            ${renderDeltaBadge(getScoreDelta(hm))}
          </div>
        </div>
      </div>

      ${hm.note ? `<div class="surface-box" style="padding:10px"><p style="margin:0;font-size:12.5px">${esc(hm.note)}</p></div>` : ''}

      <div class="drawer-sec">
        <h4>Suosikkikehitys</h4>
        <canvas id="drawer-chart" width="380" height="100" style="width:100%;height:auto;border-radius:8px;background:var(--surface-subtle)"></canvas>
      </div>

      <div class="drawer-sec">
        <h4>Suhteet (${myRels.length})</h4>
        ${myRels.length ? `<div style="display:flex;flex-direction:column;gap:5px">${myRels.map(r => {
          const otherId = r.from === hm.id ? r.to : r.from;
          const other = allMap[otherId];
          const m = REL_META[r.type] || REL_META.ally;
          return `<div class="rel-item rel-item-clickable" data-jump-hm="${esc(otherId)}"><div><div class="rel-names"><span class="dot" style="background:${m.color};margin-right:6px"></span>${esc(other?.name || '?')}</div><div class="rel-note">${m.label}${r.note ? ` · ${esc(r.note)}` : ''}</div></div><span class="muted text-xs">→</span></div>`;
        }).join('')}</div>` : `<p class="muted text-xs" style="margin:0">Ei vielä kirjattuja suhteita.</p>`}
      </div>

      <div class="drawer-sec">
        <h4>Saadut nimeämispisteet (yht. ${recTotal} p)</h4>
        ${receivedNoms.length ? `<div style="display:flex;flex-direction:column;gap:4px">${receivedNoms.map(n => `<div class="rel-item"><span>Vk ${n.week} · <strong>${esc(n.voter)}</strong></span><span class="pts-badge">+${n.pts} p</span></div>`).join('')}</div>` : `<p class="muted text-xs" style="margin:0">Ei saatuja nimeämispisteitä.</p>`}
      </div>

      <div class="drawer-sec">
        <h4>Annetut nimeämisäänet (${givenNoms.length} vk)</h4>
        ${givenNoms.length ? `<div style="display:flex;flex-direction:column;gap:4px">${givenNoms.map(g => `<div class="rel-item"><span><strong>Vk ${g.week}</strong></span><span>2p: <strong>${esc(g.two)}</strong> · 1p: ${esc(g.one)}</span></div>`).join('')}</div>` : `<p class="muted text-xs" style="margin:0">Ei kirjattuja annettuja nimeämisiä.</p>`}
      </div>

      ${(() => {
        const myForumHits = getAllForumItems().filter(it =>
          (it.housemates || []).includes(hm.id) ||
          (it.housemateNames || []).some(n => n.toLowerCase() === hm.name.toLowerCase())
        );
        return `
          <div class="drawer-sec">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:7px">
              <h4 style="margin:0">Foorumimaininnat (${myForumHits.length})</h4>
              ${myForumHits.length ? `<button type="button" class="btn btn-ghost btn-xs" id="drawer-jump-forums">Avaa Foorumissa →</button>` : ''}
            </div>
            ${myForumHits.length ? `<div style="display:flex;flex-direction:column;gap:6px">${myForumHits.slice(0, 3).map(it => `
              <div class="drawer-forum-item">
                <div class="muted text-xs" style="margin-bottom:2px"><strong>${esc(it.sourceName)}</strong> · ${esc(it.author || 'Foorumi')} ${it.displayTime ? `· ${esc(it.displayTime)}` : ''}</div>
                <div>${esc((it.excerpt || it.title || '').slice(0, 150))}${(it.excerpt || '').length > 150 ? '…' : ''}</div>
              </div>
            `).join('')}</div>` : `<p class="muted text-xs" style="margin:0">Ei vielä foorumimainintoja.</p>`}
          </div>
        `;
      })()}

      <div class="drawer-sec">
        <h4>Tapahtumaloki (${myEvents.length})</h4>
        <form id="drawer-quick-ev" style="display:flex;gap:6px;margin-bottom:8px">
          <input id="drawer-ev-input" class="input" placeholder="Lisää nopea huomio (${esc(hm.name)})..." />
          <button type="submit" class="btn btn-primary btn-sm">Lisää</button>
        </form>
        ${myEvents.length ? myEvents.slice(0, 8).map(ev => `
          <div class="event-card" style="padding:8px 10px">
            <div>
              <div class="event-meta-row">
                <span class="event-tag event-tag-${esc(ev.tag)}">${TAG_LABELS[ev.tag] || 'Muu'}</span>
                <span class="muted text-xs">Pv ${ev.day}${ev.time ? ` · ${esc(ev.time)}` : ''}</span>
              </div>
              <p class="event-text" style="font-size:12.5px">${esc(ev.text)}</p>
            </div>
          </div>
        `).join('') : `<p class="muted text-xs" style="margin:0">Ei vielä merkintöjä.</p>`}
      </div>
    `;

    const dc = drawerBody.querySelector('#drawer-chart');
    const dctx = dc.getContext('2d');
    const hist = getHousemateHistory(hm);
    const muted = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim() || '#94a3b8';
    const border = getComputedStyle(document.documentElement).getPropertyValue('--border').trim() || '#263244';
    dctx.strokeStyle = border; dctx.lineWidth = 1;
    [3, 7, 10].forEach(v => {
      const y = 88 - ((v - 1) / 9) * 74;
      dctx.beginPath(); dctx.moveTo(22, y); dctx.lineTo(368, y); dctx.stroke();
      dctx.fillStyle = muted; dctx.font = '10px monospace'; dctx.fillText(String(v), 4, y + 3);
    });
    if (hist.length >= 1) {
      const col = hm.color || '#38bdf8';
      dctx.strokeStyle = col; dctx.fillStyle = col; dctx.lineWidth = 2.4;
      dctx.beginPath();
      hist.forEach((v, i) => {
        const x = hist.length === 1 ? 195 : 28 + (i / (hist.length - 1)) * 334;
        const y = 88 - ((v - 1) / 9) * 74;
        if (i === 0) dctx.moveTo(x, y); else dctx.lineTo(x, y);
      });
      dctx.stroke();
      hist.forEach((v, i) => {
        const x = hist.length === 1 ? 195 : 28 + (i / (hist.length - 1)) * 334;
        const y = 88 - ((v - 1) / 9) * 74;
        dctx.beginPath(); dctx.arc(x, y, 3.4, 0, Math.PI * 2); dctx.fill();
      });
    }

    drawerBody.querySelector('#drawer-photo-trigger').addEventListener('click', () => openHousemateModal(hm.id));
    const slider = drawerBody.querySelector('#drawer-score-slider');
    slider.addEventListener('input', () => {
      hm.score = Number(slider.value);
      drawerBody.querySelector('#drawer-score-val').textContent = `${hm.score}/10`;
      saveState(); renderHousemates();
    });
    drawerBody.querySelector('#drawer-jump-forums')?.addEventListener('click', () => {
      closeProfileDrawer();
      forumHmFilterId = hm.id;
      forumKindFilter = 'all';
      switchTab('forums');
      renderForumsTab();
    });
    drawerBody.querySelectorAll('[data-jump-hm]').forEach(el => el.addEventListener('click', () => openProfileDrawer(el.dataset.jumpHm)));
    drawerBody.querySelector('#drawer-quick-ev').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = drawerBody.querySelector('#drawer-ev-input');
      const text = inp.value.trim();
      if (!text) return;
      state.events.unshift({
        id: uid('ev'), day: getCurrentDayNumber(), time: currentHHMM(), tag: 'muu',
        stream: 'Profiili', housemates: [hm.name], text
      });
      saveState(); renderEvents(); renderProfileDrawer(hm.id);
      showToast('Merkintä lisätty!');
    });
  }

  /* ======================== TAB 1: HOUSEMATES (WALL + LIST + 14TH WINNER + KICKOFF BAR) ======================== */
  function promoteCandidateWinner(winnerId) {
    const winner = state.housemates.find(h => h.id === winnerId);
    if (!winner) return;
    winner.status = 'active';
    winner.tags = (winner.tags || []).filter(t => t.toLowerCase() !== 'ehdokas');
    if (winner.note && winner.note.includes('äänestyksessä')) {
      winner.note = 'Valittiin katsojaäänestyksellä BB-talon 14. asukkaaksi!';
    }
    // Remove other unselected candidates cleanly
    state.housemates = state.housemates.filter(h => h.id === winnerId || h.status !== 'candidate');
    autoLayoutNodes(false);
    saveState();
    renderAll();
    showToast(`🎉 ${winner.name} valittiin taloon 14. asukkaaksi!`);
  }

  function moveHousemateOrder(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return;
    const fromIdx = state.housemates.findIndex(h => h.id === fromId);
    const toIdx = state.housemates.findIndex(h => h.id === toId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = state.housemates.splice(fromIdx, 1);
    state.housemates.splice(toIdx, 0, moved);
    saveState();
    renderHousemates();
  }

  function renderHousemates() {
    const container = document.getElementById('housemates-container');
    const q = hmQuery.trim().toLowerCase();

    const filtered = state.housemates
      .map((hm, idx) => ({ hm, idx }))
      .filter(({ hm }) => {
        if (hmFilter !== 'all' && hm.status !== hmFilter) return false;
        if (!q) return true;
        return `${hm.name} ${hm.city} ${hm.note} ${(hm.tags || []).join(' ')}`.toLowerCase().includes(q);
      });

    if (!filtered.length) {
      container.innerHTML = `<div class="empty-box">Ei näytettäviä asukkaita tällä suodatuksella. Lisää asukas yllä olevasta Pikasyöttö-palkista!</div>`;
    } else if (viewMode === 'wall') {
      container.innerHTML = `<div class="wall-grid">${filtered.map(({ hm, idx }) => {
        const isLeader = idx === 0 && hm.status !== 'evicted' && hm.status !== 'candidate';
        const cls = [
          'wall-card',
          isLeader ? 'is-leader' : '',
          hm.status === 'nominated' ? 'is-nominated' : '',
          hm.status === 'evicted' ? 'is-evicted' : ''
        ].filter(Boolean).join(' ');

        const metaBits = [hm.age ? `${hm.age} v` : '', hm.city].filter(Boolean).join(' · ');
        const stamp = hm.status === 'nominated'
          ? `<div class="wall-stamp wall-stamp-nominated">Häätöäänestyksessä</div>`
          : hm.status === 'evicted'
            ? `<div class="wall-stamp wall-stamp-evicted">Häädetty${hm.evictedWeek ? ` · Vk ${esc(hm.evictedWeek)}` : ''}</div>`
            : hm.status === 'candidate'
              ? `<div class="wall-stamp wall-stamp-candidate">14. ehdokas</div>`
              : '';

        return `
          <article class="${cls}" draggable="true" data-hm-id="${esc(hm.id)}" data-open-profile="${esc(hm.id)}">
            <div class="wall-photo-wrap">
              ${hm.photo
                ? `<img src="${esc(hm.photo)}" alt="${esc(hm.name)}" />`
                : `<div class="wall-monogram" style="background:linear-gradient(145deg, ${esc(hm.color || '#0284c7')}, #0f172a)">${esc(initials(hm.name))}</div>
                   <div class="wall-paste-hint">Ctrl+V liittää kuvan</div>`}
              <span class="wall-rank-pill">${isLeader ? '👑 ' : ''}#${idx + 1}</span>
              <span class="wall-score-ctrl" data-stop-prop="1">
                <button type="button" class="micro-score-btn" data-nudge="-1" data-nid="${esc(hm.id)}" title="-1">−</button>
                <span>${Number(hm.score) || 5}</span>
                <button type="button" class="micro-score-btn" data-nudge="1" data-nid="${esc(hm.id)}" title="+1">+</button>
              </span>
              ${stamp}
            </div>
            <div class="wall-body">
              <div class="wall-title-row">
                <span class="wall-name">${esc(hm.name)}</span>
                ${renderDeltaBadge(getScoreDelta(hm))}
              </div>
              <div class="wall-sub">${metaBits ? esc(metaBits) : (hm.tags?.[0] ? `#${esc(hm.tags[0])}` : 'Raahaa tai klikkaa')}</div>
              ${hm.status === 'candidate' ? `<button type="button" class="btn btn-success candidate-win-btn" data-stop-prop="1" data-win-cand="${esc(hm.id)}">✓ Valittiin 14. asukkaaksi</button>` : ''}
              <div class="wall-foot">
                <div class="rank-arrows" data-stop-prop="1">
                  <button type="button" class="icon-btn" data-move="up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>▲</button>
                  <button type="button" class="icon-btn" data-move="down" data-idx="${idx}" ${idx === state.housemates.length - 1 ? 'disabled' : ''}>▼</button>
                </div>
                ${renderSparklineSvg(getHousemateHistory(hm), hm.color || '#38bdf8')}
              </div>
            </div>
          </article>
        `;
      }).join('')}</div>`;
    } else {
      container.innerHTML = `<div class="housemates-list">${filtered.map(({ hm, idx }) => {
        const isLeader = idx === 0 && hm.status !== 'evicted' && hm.status !== 'candidate';
        const st = STATUS_META[hm.status] || STATUS_META.active;
        const metaBits = [hm.age ? `${hm.age} v` : '', hm.city].filter(Boolean).join(' · ');
        const tagsHtml = (hm.tags || []).filter(Boolean).map(t => `<span class="tag-chip">#${esc(t)}</span>`).join('');
        const cls = ['hm-card', isLeader ? 'is-leader' : '', hm.status === 'nominated' ? 'is-nominated' : '', hm.status === 'evicted' ? 'is-evicted' : ''].filter(Boolean).join(' ');

        return `
          <article class="${cls}" draggable="true" data-hm-id="${esc(hm.id)}">
            <div class="hm-rank-col" title="Raahaa järjestykseen">
              <span class="hm-rank-num">${isLeader ? '👑' : `#${idx + 1}`}</span>
              <div class="rank-arrows">
                <button type="button" class="icon-btn" data-move="up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>▲</button>
                <button type="button" class="icon-btn" data-move="down" data-idx="${idx}" ${idx === state.housemates.length - 1 ? 'disabled' : ''}>▼</button>
              </div>
            </div>

            <div class="hm-main" data-open-profile="${esc(hm.id)}">
              <div class="hm-top-row">
                <span class="hm-avatar" style="background:${esc(hm.color || AVATAR_PALETTE[0])}">
                  ${hm.photo ? `<img src="${esc(hm.photo)}" alt="${esc(hm.name)}" />` : esc(initials(hm.name))}
                </span>
                <span class="hm-name">${esc(hm.name)}</span>
                ${renderDeltaBadge(getScoreDelta(hm))}
                ${metaBits ? `<span class="hm-meta">${esc(metaBits)}</span>` : ''}
                <span class="status-badge ${st.cls}">${st.label}</span>
              </div>
              ${hm.note ? `<p class="hm-note">${esc(hm.note)}</p>` : ''}
              ${tagsHtml ? `<div class="tag-row">${tagsHtml}</div>` : ''}
            </div>

            <div class="hm-right">
              <div class="hm-right-top">
                ${renderSparklineSvg(getHousemateHistory(hm), hm.color || '#38bdf8')}
                <div class="score-pill">
                  <input type="range" min="1" max="10" value="${Number(hm.score) || 5}" class="score-slider" data-score-id="${esc(hm.id)}" />
                  <span class="score-val">${Number(hm.score) || 5}/10</span>
                </div>
              </div>
              <div style="display:flex;gap:4px">
                ${hm.status === 'candidate' ? `<button type="button" class="btn btn-success btn-xs" data-win-cand="${esc(hm.id)}">✓ Valittiin</button>` : ''}
                <button type="button" class="btn btn-ghost btn-xs" data-open-profile="${esc(hm.id)}">Profiili</button>
                <button type="button" class="btn btn-ghost btn-xs" data-edit-hm="${esc(hm.id)}">Muokkaa</button>
              </div>
            </div>
          </article>
        `;
      }).join('')}</div>`;
    }

    container.querySelectorAll('[data-hm-id]').forEach(card => {
      const id = card.dataset.hmId;
      card.addEventListener('mouseenter', () => { hoveredHmId = id; });
      card.addEventListener('mouseleave', () => { if (hoveredHmId === id) hoveredHmId = null; });
      card.addEventListener('dragstart', (e) => { dragHmId = id; card.classList.add('is-dragging'); e.dataTransfer.effectAllowed = 'move'; });
      card.addEventListener('dragend', () => { dragHmId = null; container.querySelectorAll('.is-dragging, .is-drag-over').forEach(el => el.classList.remove('is-dragging', 'is-drag-over')); });
      card.addEventListener('dragover', (e) => { if (!dragHmId || dragHmId === id) return; e.preventDefault(); card.classList.add('is-drag-over'); });
      card.addEventListener('dragleave', () => card.classList.remove('is-drag-over'));
      card.addEventListener('drop', (e) => { e.preventDefault(); card.classList.remove('is-drag-over'); if (dragHmId && dragHmId !== id) moveHousemateOrder(dragHmId, id); });
    });

    container.querySelectorAll('[data-stop-prop]').forEach(el => el.addEventListener('click', (e) => e.stopPropagation()));
    container.querySelectorAll('[data-win-cand]').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); promoteCandidateWinner(btn.dataset.winCand); }));
    container.querySelectorAll('[data-nudge]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const hm = state.housemates.find(h => h.id === btn.dataset.nid);
        if (!hm) return;
        hm.score = Math.min(10, Math.max(1, (Number(hm.score) || 5) + Number(btn.dataset.nudge)));
        saveState(); renderHousemates();
      });
    });
    container.querySelectorAll('[data-move]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const i = Number(btn.dataset.idx), j = i + (btn.dataset.move === 'up' ? -1 : 1);
        if (j < 0 || j >= state.housemates.length) return;
        [state.housemates[i], state.housemates[j]] = [state.housemates[j], state.housemates[i]];
        saveState(); renderHousemates();
      });
    });
    container.querySelectorAll('[data-score-id]').forEach(slider => {
      slider.addEventListener('input', () => {
        const hm = state.housemates.find(h => h.id === slider.dataset.scoreId);
        if (!hm) return;
        hm.score = Number(slider.value);
        slider.nextElementSibling.textContent = `${hm.score}/10`;
        saveState(); renderQuickStats();
      });
    });
    container.querySelectorAll('[data-open-profile]').forEach(el => el.addEventListener('click', () => openProfileDrawer(el.dataset.openProfile)));
    container.querySelectorAll('[data-edit-hm]').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); openHousemateModal(btn.dataset.editHm); }));

    renderQuickStats();
    renderRankingChart();
    renderInlineEventChips();
  }

  function renderQuickStats() {
    const inHouse = state.housemates.filter(h => h.status === 'active' || h.status === 'nominated');
    const evicted = state.housemates.filter(h => h.status === 'evicted');
    document.getElementById('stat-in-house').textContent = inHouse.length;
    document.getElementById('stat-evicted').textContent = evicted.length;
    const topActive = inHouse[0] || state.housemates[0];
    document.getElementById('stat-top-pick').textContent = topActive ? topActive.name : '—';

    const { received } = getNominationStats(true);
    let maxLabel = '—', maxPts = 0;
    for (const [id, pts] of Object.entries(received)) {
      if (pts > maxPts) {
        const hm = state.housemates.find(h => h.id === id);
        if (hm) { maxPts = pts; maxLabel = `${hm.name} (${pts}p)`; }
      }
    }
    document.getElementById('stat-most-noms').textContent = maxLabel;
  }

  function renderRankingChart() {
    const canvas = document.getElementById('ranking-chart');
    const ctx = canvas.getContext('2d');
    const legendEl = document.getElementById('chart-legend');
    const metaEl = document.getElementById('snapshot-meta');
    const snaps = state.rankingSnapshots || [];

    const styles = getComputedStyle(document.documentElement);
    const textColor = styles.getPropertyValue('--text-muted').trim() || '#94a3b8';
    const borderColor = styles.getPropertyValue('--border').trim() || '#263244';
    const bgSubtle = styles.getPropertyValue('--surface-subtle').trim() || '#0e141e';

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = bgSubtle;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!snaps.length) {
      metaEl.textContent = '0 vk';
      legendEl.innerHTML = '';
      ctx.fillStyle = textColor;
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Paina "Tallenna vk" nähdäksesi suosikkikäyrän', canvas.width / 2, canvas.height / 2);
      return;
    }

    metaEl.textContent = `${snaps.length} vk`;
    const pad = { top: 18, right: 16, bottom: 26, left: 28 };
    const plotW = canvas.width - pad.left - pad.right;
    const plotH = canvas.height - pad.top - pad.bottom;

    ctx.strokeStyle = borderColor; ctx.lineWidth = 1; ctx.font = '11px monospace'; ctx.fillStyle = textColor; ctx.textAlign = 'right';
    [2, 5, 8, 10].forEach(val => {
      const y = pad.top + plotH - ((val - 1) / 9) * plotH;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(canvas.width - pad.right, y); ctx.stroke();
      ctx.fillText(String(val), pad.left - 6, y + 4);
    });

    ctx.textAlign = 'center';
    snaps.forEach((s, idx) => {
      const x = snaps.length === 1 ? pad.left + plotW / 2 : pad.left + (idx / (snaps.length - 1)) * plotW;
      ctx.fillText(s.label, x, canvas.height - 8);
    });

    const activeList = state.housemates.filter(h => h.status !== 'evicted');
    const featured = chartScope === 'all' ? state.housemates : chartScope === 'active' ? activeList : activeList.slice(0, 6);

    legendEl.innerHTML = featured.map(hm => `<span class="legend-item"><i class="legend-swatch" style="background:${esc(hm.color)}"></i>${esc(hm.name)}</span>`).join('');
    featured.forEach(hm => {
      ctx.strokeStyle = hm.color || '#38bdf8'; ctx.fillStyle = hm.color || '#38bdf8'; ctx.lineWidth = 2.1;
      ctx.beginPath(); let started = false;
      snaps.forEach((s, idx) => {
        const entry = (s.scores || {})[hm.id]; if (entry == null) return;
        const x = snaps.length === 1 ? pad.left + plotW / 2 : pad.left + (idx / (snaps.length - 1)) * plotW;
        const y = pad.top + plotH - ((entry - 1) / 9) * plotH;
        if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
      });
      ctx.stroke();
      snaps.forEach((s, idx) => {
        const entry = (s.scores || {})[hm.id]; if (entry == null) return;
        const x = snaps.length === 1 ? pad.left + plotW / 2 : pad.left + (idx / (snaps.length - 1)) * plotW;
        const y = pad.top + plotH - ((entry - 1) / 9) * plotH;
        ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
      });
    });
  }

  /* ======================== HOUSEMATE & KICKOFF MODALS ======================== */
  function openHousemateModal(editId = null) {
    const existing = editId ? state.housemates.find(h => h.id === editId) : null;
    let draftPhoto = existing?.photo || '';

    openModal(
      existing ? `Muokkaa: ${existing.name}` : 'Lisää uusi asukas',
      `
        <form id="hm-form" class="form-grid">
          <div class="photo-dropzone" id="photo-dropzone">
            <div class="photo-preview-box" id="photo-preview-box" style="background:${esc(existing?.color || '#0284c7')}">
              ${draftPhoto ? `<img src="${esc(draftPhoto)}" alt="" />` : esc(initials(existing?.name || 'BB'))}
            </div>
            <div style="flex:1;min-width:0">
              <div style="font-size:12.5px;font-weight:600">Kasvokuva</div>
              <div class="muted text-xs">Liitä <strong>Ctrl+V</strong>:llä, raahaa tai valitse tiedosto.</div>
              <div style="display:flex;gap:6px;margin-top:5px;flex-wrap:wrap">
                <label class="btn btn-secondary btn-xs" style="cursor:pointer">Valitse kuva<input type="file" id="hm-photo-file" accept="image/*" style="display:none" /></label>
                <button type="button" class="btn btn-ghost btn-xs" id="btn-clear-photo">Poista kuva</button>
              </div>
            </div>
          </div>

          <div class="field"><label for="hm-name">Nimi *</label><input id="hm-name" class="input" required value="${esc(existing?.name || '')}" /></div>
          <div class="form-row-2">
            <div class="field"><label for="hm-age">Ikä</label><input id="hm-age" class="input" value="${esc(existing?.age || '')}" /></div>
            <div class="field"><label for="hm-city">Paikkakunta</label><input id="hm-city" class="input" value="${esc(existing?.city || '')}" /></div>
          </div>
          <div class="form-row-2">
            <div class="field">
              <label for="hm-status">Tila</label>
              <select id="hm-status" class="select">${Object.entries(STATUS_META).map(([k, v]) => `<option value="${k}" ${(existing?.status || 'active') === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
            </div>
            <div class="field"><label for="hm-score">Arvosana (1–10)</label><input id="hm-score" type="number" min="1" max="10" class="input" value="${existing?.score ?? 7}" /></div>
          </div>
          <div class="form-row-2">
            <div class="field"><label for="hm-tags">Tägit (pilkulla)</label><input id="hm-tags" class="input" value="${esc((existing?.tags || []).join(', '))}" /></div>
            <div class="field"><label for="hm-ev-wk">Häädetty viikolla</label><input id="hm-ev-wk" class="input" value="${esc(existing?.evictedWeek || '')}" placeholder="esim. 2" /></div>
          </div>
          <div class="field"><label for="hm-note">Ensivaikutelma &amp; muistiinpanot</label><textarea id="hm-note" class="textarea">${esc(existing?.note || '')}</textarea></div>
          <div class="modal-footer">
            ${existing ? `<button type="button" class="btn btn-danger btn-sm" id="btn-delete-hm">Poista</button>` : ''}
            <button type="button" class="btn btn-secondary btn-sm" id="btn-cancel-hm">Peruuta</button>
            <button type="submit" class="btn btn-primary btn-sm">Tallenna</button>
          </div>
        </form>
      `,
      (root) => {
        const previewBox = root.querySelector('#photo-preview-box');
        const dropzone = root.querySelector('#photo-dropzone');
        const refreshPreview = () => { previewBox.innerHTML = draftPhoto ? `<img src="${esc(draftPhoto)}" alt="" />` : esc(initials(root.querySelector('#hm-name').value || 'BB')); };
        const handleFile = async (file) => {
          if (!file || !file.type.startsWith('image/')) return;
          try { draftPhoto = await compressImageToAvatar(file, 220); refreshPreview(); showToast('Kuva liitetty!'); }
          catch { showToast('Kuvan käsittely epäonnistui.'); }
        };
        const onPaste = (e) => {
          for (const it of e.clipboardData?.items || []) {
            if (it.type.startsWith('image/')) { handleFile(it.getAsFile()); e.preventDefault(); break; }
          }
        };
        window.addEventListener('paste', onPaste);
        dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('is-over'); });
        dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-over'));
        dropzone.addEventListener('drop', (e) => { e.preventDefault(); dropzone.classList.remove('is-over'); handleFile(e.dataTransfer?.files?.[0]); });
        root.querySelector('#hm-photo-file').addEventListener('change', (e) => handleFile(e.target.files?.[0]));
        root.querySelector('#btn-clear-photo').addEventListener('click', () => { draftPhoto = ''; refreshPreview(); });
        root.querySelector('#btn-cancel-hm').addEventListener('click', closeModal);

        const delBtn = root.querySelector('#btn-delete-hm');
        if (delBtn) {
          delBtn.addEventListener('click', () => {
            state.housemates = state.housemates.filter(h => h.id !== existing.id);
            state.relations = state.relations.filter(r => r.from !== existing.id && r.to !== existing.id);
            saveState(); closeModal(); closeProfileDrawer(); renderAll(); showToast(`${existing.name} poistettu.`);
          });
        }

        root.querySelector('#hm-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const name = root.querySelector('#hm-name').value.trim();
          if (!name) return;
          const payload = {
            name, age: root.querySelector('#hm-age').value.trim(), city: root.querySelector('#hm-city').value.trim(),
            status: root.querySelector('#hm-status').value, score: Math.min(10, Math.max(1, Number(root.querySelector('#hm-score').value) || 5)),
            tags: root.querySelector('#hm-tags').value.split(',').map(s => s.trim()).filter(Boolean),
            evictedWeek: root.querySelector('#hm-ev-wk').value.trim(), note: root.querySelector('#hm-note').value.trim(), photo: draftPhoto
          };
          if (existing) Object.assign(existing, payload);
          else {
            const idx = state.housemates.length;
            const angle = (idx / 14) * Math.PI * 2;
            state.housemates.push({ id: uid('hm'), ...payload, color: AVATAR_PALETTE[idx % AVATAR_PALETTE.length], pos: { x: Math.round(380 + Math.cos(angle) * 220), y: Math.round(245 + Math.sin(angle) * 165) } });
          }
          saveState(); closeModal(); renderAll();
          if (activeDrawerHmId) renderProfileDrawer(activeDrawerHmId);
          showToast(existing ? 'Asukas päivitetty.' : `${name} lisätty!`);
        });
        return () => window.removeEventListener('paste', onPaste);
      }
    );
  }

  function openBulkAddModal() {
    openModal(
      'Pikalisäys — Kickoff-asukkaat',
      `
        <form id="bulk-form" class="form-grid">
          <p class="muted text-xs" style="margin:0">Yksi asukas per rivi (<code>Nimi</code> tai <code>Nimi, ikä, paikkakunta</code>). Jos nimi on jo listassa, se päivitetään ilman duplikaatteja.</p>
          <textarea id="bulk-lines" class="textarea" style="min-height:175px" placeholder="Mikko, 29, Helsinki&#10;Sara, 24, Turku&#10;Lotta, 26, Espoo"></textarea>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-bulk-cancel">Peruuta</button>
            <button type="submit" class="btn btn-primary btn-sm">Lisää / päivitä</button>
          </div>
        </form>
      `,
      (root) => {
        root.querySelector('#btn-bulk-cancel').addEventListener('click', closeModal);
        root.querySelector('#bulk-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const lines = root.querySelector('#bulk-lines').value.split('\n').map(l => l.trim()).filter(Boolean);
          let added = 0, updated = 0;
          lines.forEach(line => {
            const [name, age = '', city = ''] = line.split(',').map(p => p.trim());
            if (!name) return;
            const existing = state.housemates.find(h => h.name.toLowerCase() === name.toLowerCase());
            if (existing) {
              if (age) existing.age = age;
              if (city) existing.city = city;
              if (existing.status === 'candidate') existing.status = 'active';
              updated++;
            } else {
              const idx = state.housemates.length;
              state.housemates.push({ id: uid('hm'), name, age, city, status: 'active', score: 6, photo: '', evictedWeek: '', tags: [], note: '', color: AVATAR_PALETTE[idx % AVATAR_PALETTE.length], pos: { x: 380, y: 245 } });
              added++;
            }
          });
          autoLayoutNodes(false); saveState(); closeModal(); renderAll();
          showToast(`Lisättiin ${added} uutta${updated ? `, päivitettiin ${updated}` : ''}.`);
        });
      }
    );
  }

  function openSeasonDayModal() {
    openModal(
      'Kauden päivälaskuri',
      `
        <form id="day-form" class="form-grid">
          <div class="field">
            <label for="day-num">Manuaalinen BB-päivä (0 = automaattinen 27.12.2026 klo 20 mukaan)</label>
            <input id="day-num" type="number" min="0" class="input" value="${Number(state.currentDay) || 0}" />
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-day-cancel">Peruuta</button>
            <button type="submit" class="btn btn-primary btn-sm">Tallenna</button>
          </div>
        </form>
      `,
      (root) => {
        root.querySelector('#btn-day-cancel').addEventListener('click', closeModal);
        root.querySelector('#day-form').addEventListener('submit', (e) => {
          e.preventDefault();
          state.currentDay = Math.max(0, parseInt(root.querySelector('#day-num').value, 10) || 0);
          saveState(); closeModal(); showToast(`Kauden laskuri: ${computeSeasonDay()}`);
        });
      }
    );
  }

  /* ======================== PNG RANKING CARD ======================== */
  function loadImageObj(src) {
    return new Promise((resolve) => {
      if (!src) { resolve(null); return; }
      const img = new Image(); img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = src;
    });
  }

  async function openPngShareModal() {
    const activeHms = state.housemates.filter(h => h.status !== 'evicted');
    const rows = activeHms.length ? activeHms : state.housemates;
    const W = 960, rowH = 68, headerH = 114, footerH = 46;
    const H = headerH + Math.max(1, rows.length) * rowH + footerH;

    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');

    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#0c1421'); bgGrad.addColorStop(1, '#090d13');
    ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, W, H);

    const rad = ctx.createRadialGradient(W / 2, 0, 20, W / 2, 0, 460);
    rad.addColorStop(0, 'rgba(56, 189, 248, 0.22)'); rad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = rad; ctx.fillRect(0, 0, W, 240);

    ctx.fillStyle = '#38bdf8'; ctx.font = '700 14px sans-serif';
    ctx.fillText('BIG BROTHER SUOMI 2026–2027 · TALVIKAUSI', 42, 46);
    ctx.fillStyle = '#edf2f7'; ctx.font = '700 31px sans-serif';
    ctx.fillText(`Oma suosikkilista — ${computeSeasonDay()}`, 42, 84);

    const imgs = await Promise.all(rows.map(h => loadImageObj(h.photo)));
    rows.forEach((hm, i) => {
      const y = headerH + i * rowH, isLeader = i === 0, isNom = hm.status === 'nominated';
      ctx.fillStyle = isLeader ? 'rgba(251, 191, 36, 0.11)' : isNom ? 'rgba(239, 68, 68, 0.12)' : 'rgba(20, 28, 41, 0.9)';
      ctx.strokeStyle = isLeader ? 'rgba(251, 191, 36, 0.5)' : isNom ? 'rgba(239, 68, 68, 0.55)' : 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(40, y + 4, W - 80, rowH - 10, 12); ctx.fill(); ctx.stroke();

      ctx.fillStyle = isLeader ? '#fbbf24' : '#38bdf8';
      ctx.font = '700 21px monospace'; ctx.textAlign = 'center';
      ctx.fillText(`#${i + 1}`, 78, y + 40); ctx.textAlign = 'left';

      const ax = 132, ay = y + rowH / 2 - 1, ar = 22;
      ctx.save(); ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.clip();
      if (imgs[i]) ctx.drawImage(imgs[i], ax - ar, ay - ar, ar * 2, ar * 2);
      else {
        ctx.fillStyle = hm.color || '#0284c7'; ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
        ctx.fillStyle = '#fff'; ctx.font = '700 15px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(initials(hm.name), ax, ay + 5); ctx.textAlign = 'left';
      }
      ctx.restore();

      ctx.fillStyle = '#edf2f7'; ctx.font = '700 20px sans-serif';
      ctx.fillText(hm.name, 172, y + 32);

      const delta = getScoreDelta(hm);
      if (delta !== null && delta !== 0) {
        const nameW = ctx.measureText(hm.name).width;
        ctx.fillStyle = delta > 0 ? '#22c55e' : '#ef4444';
        ctx.font = '700 13px monospace';
        ctx.fillText(delta > 0 ? `▲+${delta}` : `▼${delta}`, 182 + nameW, y + 31);
      }

      const sub = [isNom ? 'HÄÄTÖÄÄNESTYKSESSÄ' : '', hm.city, ...(hm.tags || []).slice(0, 2).map(t => `#${t}`)].filter(Boolean).join(' · ');
      if (sub) {
        ctx.fillStyle = isNom ? '#fca5a5' : '#94a3b8'; ctx.font = '500 12.5px sans-serif';
        ctx.fillText(sub.slice(0, 50), 172, y + 51);
      }

      const barX = W - 270, barY = y + 27, barW = 140, barH = 10;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
      ctx.beginPath(); ctx.roundRect(barX, barY, barW, barH, 5); ctx.fill();
      ctx.fillStyle = isLeader ? '#fbbf24' : isNom ? '#ef4444' : '#38bdf8';
      ctx.beginPath(); ctx.roundRect(barX, barY, Math.max(12, ((Number(hm.score) || 5) / 10) * barW), barH, 5); ctx.fill();

      ctx.fillStyle = '#edf2f7'; ctx.font = '700 18px monospace'; ctx.textAlign = 'right';
      ctx.fillText(`${Number(hm.score) || 5}/10`, W - 62, y + 38); ctx.textAlign = 'left';
    });

    ctx.fillStyle = '#64748b'; ctx.font = '500 13px sans-serif';
    ctx.fillText(`BB-komentokeskus · ${new Date().toLocaleDateString('fi-FI')}`, 42, H - 17);

    const dataUrl = canvas.toDataURL('image/png');
    openModal(
      'Jaettava ranking-kortti (PNG)',
      `
        <div class="form-grid">
          <img src="${dataUrl}" alt="BB-ranking" class="png-preview-img" />
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-png-close">Sulje</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-png-copy">Kopioi kuva</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-png-dl">Lataa PNG</button>
          </div>
        </div>
      `,
      (root) => {
        root.querySelector('#btn-png-close').addEventListener('click', closeModal);
        root.querySelector('#btn-png-dl').addEventListener('click', () => {
          const a = document.createElement('a'); a.href = dataUrl;
          a.download = `bb-ranking-${new Date().toISOString().slice(0, 10)}.png`; a.click();
          showToast('Ranking-kuva ladattu!');
        });
        root.querySelector('#btn-png-copy').addEventListener('click', async () => {
          try {
            const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            showToast('Kuva kopioitu — liitä Ctrl+V:llä!');
          } catch { showToast('Käytä "Lataa PNG" -nappia.'); }
        });
      }
    );
  }

  /* ======================== TAB 2: SUHDEKARTTA + BACKSTAB ======================== */
  function autoLayoutNodes(shouldSave = true) {
    state.housemates.forEach((hm, i) => {
      const a = (i / Math.max(1, state.housemates.length)) * Math.PI * 2 - Math.PI / 2;
      hm.pos = { x: Math.round(380 + Math.cos(a) * 255), y: Math.round(245 + Math.sin(a) * 180) };
    });
    if (shouldSave) { saveState(); renderRelations(); }
  }

  function detectNomEdgesAndBackstabs(nodeMap) {
    const agg = new Map();
    for (const w of state.weeks) {
      for (const raw of w.nominations || []) {
        const r = resolveNomEntry(raw);
        const add = (toId, pts) => {
          if (!r.voterId || !toId || !nodeMap[r.voterId] || !nodeMap[toId]) return;
          const key = `${r.voterId}->${toId}`;
          const cur = agg.get(key) || { from: r.voterId, to: toId, pts: 0, weeks: [] };
          cur.pts += pts; cur.weeks.push(`Vk ${w.number} (${pts}p)`);
          agg.set(key, cur);
        };
        if (r.twoPtsId) add(r.twoPtsId, 2);
        if (r.onePtId) add(r.onePtId, 1);
      }
    }
    const friendlyPairs = new Set();
    state.relations.forEach(r => { if (r.type === 'ally' || r.type === 'spark') friendlyPairs.add([r.from, r.to].sort().join('|')); });
    const nomEdges = [], backstabs = [];
    for (const edge of agg.values()) {
      edge.isBackstab = friendlyPairs.has([edge.from, edge.to].sort().join('|'));
      nomEdges.push(edge);
      if (edge.isBackstab) backstabs.push(edge);
    }
    return { nomEdges, backstabs };
  }

  function updateGraphBanners(backstabs) {
    const banner = document.getElementById('graph-status-banner');
    const bsBanner = document.getElementById('backstab-alert');
    document.getElementById('btn-connect-mode').classList.toggle('is-active', graphConnectMode);
    document.getElementById('btn-noms-overlay').classList.toggle('is-danger-active', graphShowNoms);
    document.getElementById('legend-nom-chip').classList.toggle('hidden', !graphShowNoms);

    if (graphConnectMode) {
      const fromHm = state.housemates.find(h => h.id === graphConnectFromId);
      banner.classList.remove('hidden');
      banner.innerHTML = fromHm
        ? `<span>🔗 Lähtöasukas: <strong>${esc(fromHm.name)}</strong> — klikkaa nyt kohdeasukasta.</span><button type="button" class="btn btn-secondary btn-xs" id="btn-banner-cancel">Peruuta</button>`
        : `<span>🔗 <strong>Yhdistä klikkaamalla:</strong> klikkaa asukas A → asukas B.</span><button type="button" class="btn btn-secondary btn-xs" id="btn-banner-cancel">Sulje</button>`;
      banner.querySelector('#btn-banner-cancel').addEventListener('click', () => { graphConnectMode = false; graphConnectFromId = null; renderRelations(); });
    } else if (graphFocusNodeId) {
      const hm = state.housemates.find(h => h.id === graphFocusNodeId);
      banner.classList.remove('hidden');
      banner.innerHTML = `<span>🎯 Fokus: <strong>${esc(hm?.name || '')}</strong></span><div style="display:flex;gap:6px"><button type="button" class="btn btn-primary btn-xs" id="btn-banner-prof">Avaa profiili</button><button type="button" class="btn btn-secondary btn-xs" id="btn-banner-clear">Tyhjennä</button></div>`;
      banner.querySelector('#btn-banner-prof').addEventListener('click', () => openProfileDrawer(graphFocusNodeId));
      banner.querySelector('#btn-banner-clear').addEventListener('click', () => { graphFocusNodeId = null; renderRelations(); });
    } else banner.classList.add('hidden');

    if (graphShowNoms && backstabs.length) {
      const hmMap = Object.fromEntries(state.housemates.map(h => [h.id, h.name]));
      bsBanner.classList.remove('hidden');
      bsBanner.innerHTML = `<strong>🔪 Selkäänpuukotus-hälytys (${backstabs.length}):</strong> ` +
        backstabs.map(b => `${esc(hmMap[b.from])} → ${esc(hmMap[b.to])} (${b.pts}p: ${esc(b.weeks.join(', '))})`).join(' · ');
    } else bsBanner.classList.add('hidden');
  }

  function renderRelations() {
    const svg = document.getElementById('relations-svg');
    const listEl = document.getElementById('relations-list');
    const hideEvicted = document.getElementById('toggle-hide-evicted-graph').checked;

    const nodes = state.housemates.filter(h => !hideEvicted || h.status !== 'evicted');
    const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));
    const visibleRels = state.relations.filter(r => nodeMap[r.from] && nodeMap[r.to]);
    const { nomEdges, backstabs } = detectNomEdgesAndBackstabs(nodeMap);

    updateGraphBanners(backstabs);
    document.getElementById('relations-count-label').textContent = `${state.relations.length} suhdetta`;

    const focusNeighbors = new Set();
    if (graphFocusNodeId) {
      focusNeighbors.add(graphFocusNodeId);
      visibleRels.forEach(r => { if (r.from === graphFocusNodeId) focusNeighbors.add(r.to); if (r.to === graphFocusNodeId) focusNeighbors.add(r.from); });
      if (graphShowNoms) nomEdges.forEach(e => { if (e.from === graphFocusNodeId) focusNeighbors.add(e.to); if (e.to === graphFocusNodeId) focusNeighbors.add(e.from); });
    }

    const defsSvg = `
      <defs>
        <marker id="arrow-nom" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" /></marker>
        <marker id="arrow-backstab" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" /></marker>
        ${nodes.map(n => `<clipPath id="clip-${esc(n.id)}"><circle cx="0" cy="0" r="24" /></clipPath>`).join('')}
      </defs>
    `;

    const pairCount = {};
    const edgesSvg = visibleRels.map((r) => {
      const a = nodeMap[r.from].pos || { x: 200, y: 200 }, b = nodeMap[r.to].pos || { x: 400, y: 200 };
      const key = [r.from, r.to].sort().join('_'), idx = pairCount[key] || 0; pairCount[key] = idx + 1;
      const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1;
      const curve = (idx % 2 === 0 ? 1 : -1) * (18 + Math.floor(idx / 2) * 26);
      const cx = (a.x + b.x) / 2 - (dy / dist) * curve, cy = (a.y + b.y) / 2 + (dx / dist) * curve;
      const lx = 0.25 * a.x + 0.5 * cx + 0.25 * b.x, ly = 0.25 * a.y + 0.5 * cy + 0.25 * b.y;
      const meta = REL_META[r.type] || REL_META.ally;
      const dimmed = graphFocusNodeId && r.from !== graphFocusNodeId && r.to !== graphFocusNodeId;

      return `<g opacity="${dimmed ? '0.15' : '0.9'}"><path d="M ${a.x} ${a.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}" fill="none" stroke="${meta.color}" stroke-width="${dimmed ? '1.8' : '2.7'}" ${meta.dash ? `stroke-dasharray="${meta.dash}"` : ''} />${r.note && !dimmed ? `<text x="${lx.toFixed(1)}" y="${(ly - 5).toFixed(1)}" text-anchor="middle" fill="var(--text-muted)" font-size="13">${esc(r.note.slice(0, 22))}</text>` : ''}</g>`;
    }).join('');

    const nomEdgesSvg = graphShowNoms ? nomEdges.map(e => {
      const a = nodeMap[e.from].pos || { x: 200, y: 200 }, b = nodeMap[e.to].pos || { x: 400, y: 200 };
      const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1;
      const curve = e.isBackstab ? -38 : 32;
      const cx = (a.x + b.x) / 2 - (dy / dist) * curve, cy = (a.y + b.y) / 2 + (dx / dist) * curve;
      const lx = 0.25 * a.x + 0.5 * cx + 0.25 * b.x, ly = 0.25 * a.y + 0.5 * cy + 0.25 * b.y;
      const dimmed = graphFocusNodeId && e.from !== graphFocusNodeId && e.to !== graphFocusNodeId;
      const stroke = e.isBackstab ? '#f43f5e' : '#f59e0b';
      return `<g opacity="${dimmed ? '0.14' : '0.98'}"><path d="M ${a.x} ${a.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}" fill="none" stroke="${stroke}" stroke-width="${e.isBackstab ? '3.2' : '2.2'}" stroke-dasharray="${e.isBackstab ? '7 4' : '4 4'}" marker-end="url(#${e.isBackstab ? 'arrow-backstab' : 'arrow-nom'})" />${!dimmed ? `<text x="${lx.toFixed(1)}" y="${(ly - 5).toFixed(1)}" text-anchor="middle" fill="${stroke}" font-size="13" font-weight="700">${e.isBackstab ? '🔪 ' : ''}${e.pts}p</text>` : ''}</g>`;
    }).join('') : '';

    const nodesSvg = nodes.map(n => {
      const p = n.pos || { x: 380, y: 245 };
      const dimmed = graphFocusNodeId && !focusNeighbors.has(n.id);
      const selectedRing = (graphConnectFromId === n.id || graphFocusNodeId === n.id);
      return `<g class="graph-node" data-node-id="${esc(n.id)}" transform="translate(${p.x},${p.y})" opacity="${dimmed ? '0.2' : '1'}" style="cursor:${graphConnectMode ? 'crosshair' : 'grab'}">${selectedRing ? `<circle r="31" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="4 3" />` : ''}<circle r="25" fill="${esc(n.color || '#0284c7')}" stroke="var(--bg)" stroke-width="3" />${n.photo ? `<image href="${esc(n.photo)}" x="-24" y="-24" width="48" height="48" preserveAspectRatio="xMidYMid slice" clip-path="url(#clip-${esc(n.id)})" />` : `<text y="5" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700">${esc(initials(n.name))}</text>`}<text y="43" text-anchor="middle" fill="var(--text)" font-size="14" font-weight="700">${esc(n.name)}</text></g>`;
    }).join('');

    svg.innerHTML = defsSvg + `<rect class="graph-bg-hit" x="0" y="0" width="760" height="490" fill="transparent" />` + edgesSvg + nomEdgesSvg + nodesSvg;
    svg.querySelector('.graph-bg-hit').addEventListener('click', () => { if (graphFocusNodeId) { graphFocusNodeId = null; renderRelations(); } });

    let dragId = null, startX = 0, startY = 0, moved = false;
    svg.querySelectorAll('.graph-node').forEach(g => {
      g.addEventListener('pointerdown', (e) => { dragId = g.dataset.nodeId; startX = e.clientX; startY = e.clientY; moved = false; g.setPointerCapture(e.pointerId); });
      g.addEventListener('pointermove', (e) => {
        if (!dragId || dragId !== g.dataset.nodeId) return;
        if (Math.hypot(e.clientX - startX, e.clientY - startY) > 4) moved = true;
        if (!moved || graphConnectMode) return;
        const rect = svg.getBoundingClientRect(), hm = state.housemates.find(h => h.id === dragId);
        if (!hm) return;
        hm.pos = { x: Math.round(Math.max(36, Math.min(724, ((e.clientX - rect.left) / rect.width) * 760))), y: Math.round(Math.max(36, Math.min(435, ((e.clientY - rect.top) / rect.height) * 490))) };
        renderRelations();
      });
      g.addEventListener('pointerup', () => {
        if (!dragId) return;
        const clickedId = dragId; dragId = null;
        if (moved) { saveState(); return; }
        if (graphConnectMode) {
          if (!graphConnectFromId) { graphConnectFromId = clickedId; renderRelations(); }
          else if (graphConnectFromId === clickedId) { graphConnectFromId = null; renderRelations(); }
          else { const fromId = graphConnectFromId; graphConnectFromId = null; openRelationModal(fromId, clickedId); }
        } else { graphFocusNodeId = graphFocusNodeId === clickedId ? null : clickedId; renderRelations(); }
      });
    });

    if (!state.relations.length) {
      listEl.innerHTML = `<div class="empty-box">Ei vielä suhteita. Kokeile "🔗 Yhdistä" ja klikkaa kahta asukasta kartalla!</div>`;
    } else {
      const allMap = Object.fromEntries(state.housemates.map(h => [h.id, h.name]));
      listEl.innerHTML = state.relations.map(r => {
        const meta = REL_META[r.type] || REL_META.ally;
        return `<div class="rel-item rel-item-clickable" data-edit-rel="${esc(r.id)}" title="Klikkaa muokataksesi"><div><div class="rel-names"><span class="dot" style="background:${meta.color};margin-right:5px"></span>${esc(allMap[r.from] || '?')} ↔ ${esc(allMap[r.to] || '?')}</div><div class="rel-note">${meta.label}${r.note ? ` · ${esc(r.note)}` : ''}</div></div><button type="button" class="btn btn-ghost btn-xs" data-del-rel="${esc(r.id)}">✕</button></div>`;
      }).join('');
      listEl.querySelectorAll('[data-edit-rel]').forEach(el => el.addEventListener('click', () => openRelationModal(null, null, el.dataset.editRel)));
      listEl.querySelectorAll('[data-del-rel]').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); state.relations = state.relations.filter(r => r.id !== btn.dataset.delRel); saveState(); renderRelations(); }));
    }
  }

  function openRelationModal(preFrom = null, preTo = null, editRelId = null) {
    if (state.housemates.length < 2) { showToast('Lisää vähintään 2 asukasta ensin.'); return; }
    const existing = editRelId ? state.relations.find(r => r.id === editRelId) : null;
    const opts = state.housemates.map(h => `<option value="${esc(h.id)}">${esc(h.name)}</option>`).join('');
    openModal(
      existing ? 'Muokkaa suhdetta' : 'Lisää suhde',
      `
        <form id="rel-form" class="form-grid">
          <div class="form-row-2">
            <div class="field"><label for="rel-from">Asukas A</label><select id="rel-from" class="select">${opts}</select></div>
            <div class="field"><label for="rel-to">Asukas B</label><select id="rel-to" class="select">${opts}</select></div>
          </div>
          <div class="field"><label for="rel-type">Suhteen tyyppi</label><select id="rel-type" class="select">${Object.entries(REL_META).map(([k, v]) => `<option value="${k}" ${(existing?.type || 'ally') === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></div>
          <div class="field"><label for="rel-note">Lyhyt kuvaus</label><input id="rel-note" class="input" value="${esc(existing?.note || '')}" placeholder="esim. Yökeskustelut, tiivis parivaljakko" /></div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-rel-cancel">Peruuta</button>
            <button type="submit" class="btn btn-primary btn-sm">Tallenna</button>
          </div>
        </form>
      `,
      (root) => {
        const fromSel = root.querySelector('#rel-from'), toSel = root.querySelector('#rel-to');
        if (existing) { fromSel.value = existing.from; toSel.value = existing.to; }
        else { if (preFrom) fromSel.value = preFrom; if (preTo) toSel.value = preTo; else if (toSel.options.length > 1) toSel.selectedIndex = 1; }
        root.querySelector('#btn-rel-cancel').addEventListener('click', closeModal);
        root.querySelector('#rel-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const from = fromSel.value, to = toSel.value;
          if (from === to) { showToast('Valitse kaksi eri asukasta.'); return; }
          const payload = { from, to, type: root.querySelector('#rel-type').value, note: root.querySelector('#rel-note').value.trim(), updatedAt: Date.now() };
          if (existing) Object.assign(existing, payload);
          else state.relations.push({ id: uid('rel'), ...payload });
          saveState(); closeModal(); renderRelations(); showToast('Suhde tallennettu.');
        });
      }
    );
  }

  /* ======================== TAB 3: EVENTS (INLINE COMPOSER + HH:MM + COPY) ======================== */
  function renderInlineEventChips() {
    const wrap = document.getElementById('iev-hm-chips');
    const inp = document.getElementById('iev-hms');
    if (!wrap || !inp) return;
    const activeHms = state.housemates.filter(h => h.status !== 'evicted');
    const selected = new Set(inp.value.split(',').map(s => s.trim().toLowerCase()).filter(Boolean));
    wrap.innerHTML = activeHms.map(h => `
      <button type="button" class="nominee-chip ${selected.has(h.name.toLowerCase()) ? 'is-picked' : ''}" data-iev-hm="${esc(h.name)}">${esc(h.name)}</button>
    `).join('');
    wrap.querySelectorAll('[data-iev-hm]').forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.ievHm;
        const cur = inp.value.split(',').map(s => s.trim()).filter(Boolean);
        const idx = cur.findIndex(x => x.toLowerCase() === name.toLowerCase());
        if (idx >= 0) cur.splice(idx, 1); else cur.push(name);
        inp.value = cur.join(', ');
        renderInlineEventChips();
      });
    });
  }

  function renderEvents() {
    renderInlineEventChips();
    const feedEl = document.getElementById('events-feed');
    const q = eventQuery.trim().toLowerCase();
    const filtered = state.events.filter(ev => {
      if (eventTagFilter !== 'all' && ev.tag !== eventTagFilter) return false;
      if (!q) return true;
      return `${ev.text} ${(ev.housemates || []).join(' ')} ${ev.stream || ''}`.toLowerCase().includes(q);
    });

    if (!filtered.length) {
      feedEl.innerHTML = `<div class="empty-box">Ei merkintöjä. Kirjaa ensimmäinen huomio yllä olevasta pikapalkista!</div>`;
      return;
    }

    const groups = new Map();
    [...filtered].sort((a, b) => (b.day - a.day) || (b.id > a.id ? 1 : -1)).forEach(ev => {
      const key = Number(ev.day) || 0;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(ev);
    });

    feedEl.innerHTML = [...groups.entries()].map(([day, items]) => `
      <div class="event-day-group">
        <h3 class="event-day-heading">${day === 0 ? 'Ennakko / Kickoff' : `BB-päivä ${day}`}</h3>
        ${items.map(ev => `
          <article class="event-card">
            <div style="min-width:0;flex:1">
              <div class="event-meta-row">
                ${ev.time ? `<span class="event-time">${esc(ev.time)}</span>` : ''}
                <span class="event-tag event-tag-${esc(ev.tag)}">${TAG_LABELS[ev.tag] || 'Muu'}</span>
                ${ev.stream ? `<span class="tag-chip">${esc(ev.stream)}</span>` : ''}
                ${(ev.housemates || []).map(n => `<span class="tag-chip">@${esc(n)}</span>`).join('')}
              </div>
              <p class="event-text">${esc(ev.text)}</p>
            </div>
            <div class="event-actions">
              <button type="button" class="btn btn-ghost btn-xs" data-copy-ev="${esc(ev.id)}" title="Kopioi BB Plazalle / chattiin">📋</button>
              <button type="button" class="btn btn-ghost btn-xs" data-del-ev="${esc(ev.id)}" title="Poista">✕</button>
            </div>
          </article>
        `).join('')}
      </div>
    `).join('');

    feedEl.querySelectorAll('[data-copy-ev]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const ev = state.events.find(x => x.id === btn.dataset.copyEv);
        if (!ev) return;
        const head = [ev.time || '', ev.stream || ''].filter(Boolean).join(' ');
        const hms = (ev.housemates || []).map(n => `@${n}`).join(' ');
        await navigator.clipboard.writeText(`${head ? `[${head}] ` : ''}${hms ? `${hms}: ` : ''}${ev.text}`);
        showToast('Kopioitu leikepöydälle!');
      });
    });
    feedEl.querySelectorAll('[data-del-ev]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.events = state.events.filter(ev => ev.id !== btn.dataset.delEv);
        saveState(); renderEvents();
      });
    });
  }

  function openEventModal() {
    const hmNames = state.housemates.map(h => h.name);
    openModal(
      'Lisää pikamuistiinpano',
      `
        <form id="ev-form" class="form-grid">
          <div class="form-row-2">
            <div class="field"><label for="ev-day">BB-päivä</label><input id="ev-day" type="number" min="0" class="input" value="${getCurrentDayNumber()}" /></div>
            <div class="field"><label for="ev-time">Kellonaika</label><input id="ev-time" class="input" value="${currentHHMM()}" /></div>
          </div>
          <div class="form-row-2">
            <div class="field"><label for="ev-tag">Kategoria</label><select id="ev-tag" class="select">${Object.entries(TAG_LABELS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
            <div class="field">
              <label for="ev-stream">Lähde</label>
              <select id="ev-stream" class="select">
                <option value="24/7 DC1">24/7 DC1</option>
                <option value="24/7 DC2">24/7 DC2</option>
                <option value="Suora lähetys">Sunnuntain live</option>
                <option value="Kooste">Illan kooste</option>
                <option value="Foorumi">Foorumihuomio</option>
              </select>
            </div>
          </div>
          <div class="field"><label for="ev-hms">Asukkaat (pilkulla)</label><input id="ev-hms" class="input" placeholder="${esc(hmNames.slice(0, 4).join(', '))}" /></div>
          <div class="field"><label for="ev-text">Mitä tapahtui? *</label><textarea id="ev-text" class="textarea" required></textarea></div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-ev-cancel">Peruuta</button>
            <button type="submit" class="btn btn-primary btn-sm">Tallenna</button>
          </div>
        </form>
      `,
      (root) => {
        setTimeout(() => root.querySelector('#ev-text')?.focus(), 40);
        root.querySelector('#btn-ev-cancel').addEventListener('click', closeModal);
        root.querySelector('#ev-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const text = root.querySelector('#ev-text').value.trim();
          if (!text) return;
          state.events.unshift({
            id: uid('ev'), day: Number(root.querySelector('#ev-day').value) || 0,
            time: root.querySelector('#ev-time').value.trim() || currentHHMM(),
            tag: root.querySelector('#ev-tag').value, stream: root.querySelector('#ev-stream').value,
            housemates: root.querySelector('#ev-hms').value.split(',').map(s => s.trim()).filter(Boolean), text
          });
          saveState(); closeModal(); renderEvents(); showToast('Muistiinpano tallennettu.');
        });
      }
    );
  }

  /* ======================== TAB 4: WEEKS, ID NOMINATIONS & MATRIX ======================== */
  function syncWeekStatusesToHousemates(week) {
    const nomIds = new Set((week.nominees || []).map(x => hmByIdOrName(x)?.id).filter(Boolean));
    const evHm = hmByIdOrName(week.evicted);
    state.housemates.forEach(hm => {
      if (evHm && hm.id === evHm.id) { hm.status = 'evicted'; hm.evictedWeek = String(week.number); }
      else if (nomIds.has(hm.id)) { hm.status = evHm ? 'active' : 'nominated'; }
      else if (hm.status === 'nominated' && !evHm) { hm.status = 'active'; }
    });
  }

  function renderWeeks() {
    document.getElementById('weeks-week-view').classList.toggle('hidden', weeksViewMode !== 'week');
    document.getElementById('weeks-matrix-view').classList.toggle('hidden', weeksViewMode !== 'matrix');
    if (weeksViewMode === 'matrix') { renderNominationMatrix(); return; }

    const selEl = document.getElementById('weeks-selector'), detailEl = document.getElementById('week-detail');
    selEl.innerHTML = state.weeks.map(w => `<button type="button" class="week-pill ${w.number === selectedWeekNum ? 'active' : ''}" data-week="${w.number}">Viikko ${w.number}</button>`).join('');
    selEl.querySelectorAll('[data-week]').forEach(btn => btn.addEventListener('click', () => { selectedWeekNum = Number(btn.dataset.week); renderWeeks(); }));

    const week = state.weeks.find(w => w.number === selectedWeekNum) || state.weeks[0];
    if (!week) { detailEl.innerHTML = `<div class="empty-box">Lisää ensimmäinen viikko.</div>`; return; }

    const currentNomIds = new Set((week.nominees || []).map(x => hmByIdOrName(x)?.id).filter(Boolean));
    const evictedHm = hmByIdOrName(week.evicted);
    const tally = {};
    (week.nominations || []).forEach(raw => {
      const r = resolveNomEntry(raw);
      if (r.twoPtsId) tally[r.twoPtsId] = { name: r.twoPtsName, pts: (tally[r.twoPtsId]?.pts || 0) + 2 };
      if (r.onePtId) tally[r.onePtId] = { name: r.onePtName, pts: (tally[r.onePtId]?.pts || 0) + 1 };
    });
    const sortedTally = Object.entries(tally).sort((a, b) => b[1].pts - a[1].pts);
    const eligibleHms = state.housemates.filter(h => h.status !== 'evicted' || currentNomIds.has(h.id) || (evictedHm && evictedHm.id === h.id));

    detailEl.innerHTML = `
      <div class="week-grid">
        <div class="surface-box">
          <div class="surface-header"><h3>Viikko ${week.number} — Tehtävä &amp; häätö</h3></div>
          <form id="week-meta-form" class="form-grid">
            <div class="field"><label for="wk-task-name">Viikkotehtävä</label><input id="wk-task-name" class="input" value="${esc(week.taskName || '')}" /></div>
            <div class="form-row-2">
              <div class="field">
                <label for="wk-task-status">Tulos</label>
                <select id="wk-task-status" class="select">
                  <option value="kesken" ${week.taskStatus === 'kesken' ? 'selected' : ''}>Käynnissä</option>
                  <option value="onnistui" ${week.taskStatus === 'onnistui' ? 'selected' : ''}>Onnistui</option>
                  <option value="epaonnistui" ${week.taskStatus === 'epaonnistui' ? 'selected' : ''}>Epäonnistui</option>
                </select>
              </div>
              <div class="field"><label for="wk-budget">Viikkobudjetti (€)</label><input id="wk-budget" class="input" value="${esc(week.budget || '')}" placeholder="esim. 180 €" /></div>
            </div>

            <div class="field">
              <label>Häätöäänestyksessä (klikkaa asukkaita)</label>
              <div class="nominee-chips">
                ${eligibleHms.map(h => `<button type="button" class="nominee-chip ${currentNomIds.has(h.id) ? 'is-selected' : ''}" data-nom-hm="${esc(h.id)}">${esc(h.name)}</button>`).join('') || '<span class="muted text-xs">Lisää ensin asukkaita.</span>'}
              </div>
            </div>

            <div class="form-row-2">
              <div class="field">
                <label for="wk-evicted">Häädetty (su)</label>
                <select id="wk-evicted" class="select">
                  <option value="">— Ei vielä häädetty —</option>
                  ${eligibleHms.map(h => `<option value="${esc(h.id)}" ${evictedHm && evictedHm.id === h.id ? 'selected' : ''}>${esc(h.name)}</option>`).join('')}
                </select>
              </div>
              <div class="field"><label for="wk-pct">Äänestystulos / %</label><input id="wk-pct" class="input" value="${esc(week.evictionPct || '')}" placeholder="esim. 48% vs 52%" /></div>
            </div>

            <label class="checkbox-inline"><input type="checkbox" id="wk-auto-sync" checked /> Päivitä asukkaiden tilat BB-seinälle automaattisesti</label>
            <div style="display:flex;justify-content:flex-end"><button type="submit" class="btn btn-primary btn-sm">Tallenna viikko</button></div>
          </form>
        </div>

        <div class="surface-box">
          <div class="surface-header">
            <h3>Nimeämispisteet (Vk ${week.number})</h3>
            <button type="button" class="btn btn-secondary btn-xs" id="btn-add-nom">+ Kirjaa 2p/1p</button>
          </div>
          ${sortedTally.length ? `<table class="nom-table" style="margin-bottom:12px"><thead><tr><th>Asukas</th><th>Pisteet</th></tr></thead><tbody>${sortedTally.map(([, obj]) => `<tr><td>${esc(obj.name)}</td><td class="pts-badge">${obj.pts} p</td></tr>`).join('')}</tbody></table>` : `<p class="muted text-xs" style="margin:0 0 10px">Ei vielä kirjattuja nimeämisiä.</p>`}
          ${(week.nominations || []).length ? `<table class="nom-table"><thead><tr><th>Antaja</th><th>2p</th><th>1p</th><th></th></tr></thead><tbody>${week.nominations.map((raw, i) => { const r = resolveNomEntry(raw); return `<tr><td>${esc(r.voterName)}</td><td><strong>${esc(r.twoPtsName)}</strong></td><td>${esc(r.onePtName)}</td><td><button type="button" class="btn btn-ghost btn-xs" data-del-nom="${i}">✕</button></td></tr>`; }).join('')}</tbody></table>` : ''}
        </div>
      </div>
    `;

    detailEl.querySelectorAll('[data-nom-hm]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.nomHm;
        if (currentNomIds.has(id)) currentNomIds.delete(id); else currentNomIds.add(id);
        btn.classList.toggle('is-selected', currentNomIds.has(id));
      });
    });

    detailEl.querySelector('#week-meta-form').addEventListener('submit', (e) => {
      e.preventDefault();
      week.taskName = detailEl.querySelector('#wk-task-name').value.trim();
      week.taskStatus = detailEl.querySelector('#wk-task-status').value;
      week.budget = detailEl.querySelector('#wk-budget').value.trim();
      week.nominees = [...currentNomIds];
      week.evicted = detailEl.querySelector('#wk-evicted').value;
      week.evictionPct = detailEl.querySelector('#wk-pct').value.trim();
      if (detailEl.querySelector('#wk-auto-sync').checked) syncWeekStatusesToHousemates(week);
      saveState(); renderAll(); showToast(`Viikko ${week.number} tallennettu & BB-seinä synkronoitu!`);
    });

    detailEl.querySelector('#btn-add-nom').addEventListener('click', () => openNominationModal(week));
    detailEl.querySelectorAll('[data-del-nom]').forEach(btn => btn.addEventListener('click', () => { week.nominations.splice(Number(btn.dataset.delNom), 1); saveState(); renderWeeks(); renderQuickStats(); renderRelations(); }));
  }

  function openNominationModal(week) {
    if (state.housemates.length < 3) { showToast('Tarvitaan vähintään 3 asukasta 2p/1p-nimeämiseen.'); return; }
    const sortedHms = [...state.housemates].sort((a, b) => Number(a.status === 'evicted') - Number(b.status === 'evicted'));
    const opts = sortedHms.map(h => `<option value="${esc(h.id)}">${esc(h.name)}${h.status === 'evicted' ? ' (häädetty)' : ''}</option>`).join('');
    openModal(
      `Kirjaa nimeäminen — Viikko ${week.number}`,
      `
        <form id="nom-form" class="form-grid">
          <div class="field"><label for="nom-voter">Kuka nimesi? *</label><select id="nom-voter" class="select">${opts}</select></div>
          <div class="form-row-2">
            <div class="field"><label for="nom-two">2 pistettä *</label><select id="nom-two" class="select">${opts}</select></div>
            <div class="field"><label for="nom-one">1 piste *</label><select id="nom-one" class="select">${opts}</select></div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-nom-cancel">Peruuta</button>
            <button type="submit" class="btn btn-primary btn-sm">Lisää</button>
          </div>
        </form>
      `,
      (root) => {
        const sVoter = root.querySelector('#nom-voter'), sTwo = root.querySelector('#nom-two'), sOne = root.querySelector('#nom-one');
        if (sTwo.options.length > 1) sTwo.selectedIndex = 1;
        if (sOne.options.length > 2) sOne.selectedIndex = 2;
        root.querySelector('#btn-nom-cancel').addEventListener('click', closeModal);
        root.querySelector('#nom-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const voterId = sVoter.value, twoPtsId = sTwo.value, onePtId = sOne.value;
          if (voterId === twoPtsId || voterId === onePtId) { showToast('Asukas ei voi nimetä itseään!'); return; }
          if (twoPtsId === onePtId) { showToast('Valitse kaksi eri kohdetta!'); return; }
          week.nominations = week.nominations || [];
          const exIdx = week.nominations.findIndex(n => resolveNomEntry(n).voterId === voterId);
          if (exIdx >= 0) week.nominations[exIdx] = { voterId, twoPtsId, onePtId };
          else week.nominations.push({ voterId, twoPtsId, onePtId });
          saveState(); closeModal(); renderWeeks(); renderQuickStats(); renderRelations(); showToast('Nimeäminen tallennettu!');
        });
      }
    );
  }

  function renderNominationMatrix() {
    const wrap = document.getElementById('weeks-matrix-view');
    const hms = state.housemates;
    if (!hms.length) { wrap.innerHTML = `<div class="empty-box">Lisää asukkaita nähdäksesi nimeämismatriisin.</div>`; return; }

    const weeksToUse = matrixWeekFilter === 'all' ? state.weeks : state.weeks.filter(w => String(w.number) === String(matrixWeekFilter));
    const grid = {}, givenTot = {}, recTot = {};
    hms.forEach(h => { grid[h.id] = {}; givenTot[h.id] = 0; recTot[h.id] = 0; });

    weeksToUse.forEach(w => {
      (w.nominations || []).forEach(raw => {
        const r = resolveNomEntry(raw);
        if (r.voterId && r.twoPtsId && grid[r.voterId]) { grid[r.voterId][r.twoPtsId] = (grid[r.voterId][r.twoPtsId] || 0) + 2; givenTot[r.voterId] += 2; recTot[r.twoPtsId] += 2; }
        if (r.voterId && r.onePtId && grid[r.voterId]) { grid[r.voterId][r.onePtId] = (grid[r.voterId][r.onePtId] || 0) + 1; givenTot[r.voterId] += 1; recTot[r.onePtId] += 1; }
      });
    });

    wrap.innerHTML = `
      <div class="surface-box">
        <div class="surface-header">
          <h3>Kauden nimeämismatriisi (Antaja → Kohde)</h3>
          <select id="matrix-week-select" class="select select-xs">
            <option value="all" ${matrixWeekFilter === 'all' ? 'selected' : ''}>Koko kausi</option>
            ${state.weeks.map(w => `<option value="${w.number}" ${String(matrixWeekFilter) === String(w.number) ? 'selected' : ''}>Vain Viikko ${w.number}</option>`).join('')}
          </select>
        </div>
        <div class="matrix-scroll">
          <table class="matrix-table">
            <thead><tr><th>Antaja ↓ / Kohde →</th>${hms.map(h => `<th>${esc(h.name.slice(0, 8))}</th>`).join('')}<th>Annetut</th></tr></thead>
            <tbody>
              ${hms.map(rowHm => `<tr><td>${esc(rowHm.name)}</td>${hms.map(colHm => {
                if (rowHm.id === colHm.id) return `<td class="mx-self">—</td>`;
                const pts = grid[rowHm.id]?.[colHm.id] || 0;
                if (!pts) return `<td class="muted">·</td>`;
                return `<td class="${pts >= 3 ? 'mx-cell-hi' : pts === 2 ? 'mx-cell-2' : 'mx-cell-1'}">${pts}p</td>`;
              }).join('')}<td class="mx-total">${givenTot[rowHm.id] || 0}p</td></tr>`).join('')}
              <tr><td><strong>Saadut yht.</strong></td>${hms.map(colHm => `<td class="mx-total">${recTot[colHm.id] || 0}p</td>`).join('')}<td class="mx-total">—</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
    wrap.querySelector('#matrix-week-select').addEventListener('change', (e) => { matrixWeekFilter = e.target.value; renderNominationMatrix(); });
  }

  /* ======================== TAB 2: FOORUMI & MIETTEET (DIGESTS + QUOTES + BUZZ + GEMS) ======================== */
  const KIND_META = {
    digest: { label: 'Kooste', cls: 'kind-digest' },
    thought: { label: 'Miete', cls: 'kind-thought' },
    live: { label: 'Live-raportti', cls: 'kind-live' }
  };

  function safeHttpUrl(url) {
    const s = String(url || '').trim();
    return /^https?:\/\//i.test(s) ? s : '';
  }

  function detectHousematesInText(text) {
    const raw = String(text || '');
    if (!raw.trim()) return [];
    const matched = [];
    for (const hm of state.housemates) {
      const name = hm.name.trim();
      if (!name) continue;
      const lower = name.toLowerCase();
      const stems = new Set([lower]);
      // Finnish inflection stem helpers (avoiding false positives like "molemmat"/"enemmän" for Emma)
      if (lower.endsWith('is')) stems.add(lower.slice(0, -1) + 'ks'); // Iris -> Iriks-
      if (lower.endsWith('us')) stems.add(lower.slice(0, -1) + 'ks'); // Ville-Markus -> Ville-Markuks-
      if (lower.endsWith('tti')) stems.add(lower.slice(0, -2) + 'i'); // Antti -> Anti-
      if (lower.endsWith('ka')) stems.add(lower.slice(0, -2) + 'k');  // Luka -> Luk-
      const pattern = Array.from(stems)
        .map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .join('|');
      const re = new RegExp(`(?<![a-zäöåA-ZÄÖÅ])(${pattern})[a-zäöå]{0,5}(?![a-zäöåA-ZÄÖÅ])`, 'i');
      if (re.test(raw)) matched.push(hm);
    }
    return matched;
  }

  function getAllForumItems() {
    const byId = new Map();
    for (const clip of state.forumClips || []) {
      byId.set(clip.id, clip);
    }
    for (const it of forumDigestsData?.items || []) {
      if (!byId.has(it.id)) byId.set(it.id, it);
    }
    return Array.from(byId.values());
  }

  function isGemSaved(id) {
    return (state.savedForumGems || []).some(g => g.id === id);
  }

  function toggleSaveGem(item) {
    const idx = (state.savedForumGems || []).findIndex(g => g.id === item.id);
    if (idx >= 0) {
      state.savedForumGems.splice(idx, 1);
      saveState();
      renderForumsTab();
      showToast('Poistettu leikekirjasta.');
    } else {
      state.savedForumGems.unshift({ ...item, savedAt: new Date().toISOString() });
      saveState();
      renderForumsTab();
      showToast('★ Tallennettu omaan leikekirjaan!');
    }
  }

  function sendForumItemToLog(item) {
    if (state.events.some(ev => ev.sourceQuoteId && ev.sourceQuoteId === item.id)) {
      showToast('Tämä nosto on jo Tapahtumalokissa.');
      return;
    }
    const snippet = (item.excerpt || item.summary || item.title || '').trim();
    const prefix = item.sourceName ? `[${item.sourceName}${item.author ? ` / ${item.author}` : ''}] ` : '';
    const hmNames = (item.housemateNames && item.housemateNames.length)
      ? item.housemateNames
      : (item.housemates || []).map(id => hmByIdOrName(id)?.name).filter(Boolean);
    state.events.unshift({
      id: uid('ev'),
      sourceQuoteId: item.id,
      day: getCurrentDayNumber(),
      time: item.displayTime || currentHHMM(),
      tag: item.suggestedEventTag || 'muu',
      stream: 'Foorumi',
      housemates: hmNames,
      text: `${prefix}${snippet.slice(0, 320)}${snippet.length > 320 ? '…' : ''}`
    });
    saveState();
    renderEvents();
    showToast('→ Lisätty Tapahtumalokiin!');
  }

  function renderClipHmChips() {
    const wrap = document.getElementById('clip-hm-chips');
    if (!wrap) return;
    wrap.innerHTML = state.housemates.map(h => {
      const sel = clipSelectedHmIds.has(h.id);
      return `<button type="button" class="nominee-chip ${sel ? 'selected' : ''}" data-clip-hm="${esc(h.id)}">${esc(h.name)}</button>`;
    }).join('');
    wrap.querySelectorAll('[data-clip-hm]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.clipHm;
        if (clipSelectedHmIds.has(id)) clipSelectedHmIds.delete(id);
        else clipSelectedHmIds.add(id);
        renderClipHmChips();
      });
    });
  }

  function renderDigestHero() {
    const wrap = document.getElementById('digest-hero-wrap');
    if (!wrap) return;
    const digests = forumDigestsData?.digests || [];
    if (!digests.length) {
      wrap.innerHTML = `
        <div class="surface-box digest-lead-card">
          <h3 class="digest-lead-title">Foorumikoosteet latautuvat…</h3>
          <p class="muted text-xs" style="margin:0">Automaattinen koostehaku päivittää BB Plazan, Fanisivujen, Tappara.co:n ja Redditin koosteet 4× päivässä (08:00, 14:00, 19:00, 23:30).</p>
        </div>
      `;
      return;
    }

    if (!selectedDigestId || !digests.some(d => d.id === selectedDigestId)) {
      selectedDigestId = digests[0].id;
    }
    const active = digests.find(d => d.id === selectedDigestId) || digests[0];
    const hmMap = Object.fromEntries(state.housemates.map(h => [h.id, h]));
    const saved = isGemSaved(active.id);

    wrap.innerHTML = `
      ${digests.length > 1 ? `
        <div class="digest-slot-bar">
          ${digests.slice(0, 7).map((d, idx) => `
            <button type="button" class="week-pill ${d.id === active.id ? 'active' : ''}" data-select-digest="${esc(d.id)}">
              ${idx === 0 ? '⚡ Tuorein · ' : ''}${esc(d.date)} ${esc(d.slotLabel || '')}
            </button>
          `).join('')}
        </div>
      ` : ''}
      <article class="surface-box digest-lead-card ${active.isLead ? '' : 'is-gold'}">
        <div class="digest-lead-top">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="digest-badge">📰 ${esc(active.slotLabel || 'Päivän kooste')}</span>
            <span class="muted text-xs">${esc(active.date || '')}${active.windowLabel ? ` · ${esc(active.windowLabel)}` : ''}</span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-secondary btn-xs ${saved ? 'btn-gem-saved' : ''}" id="btn-digest-gem">${saved ? '★ Tallennettu' : '★ Tallenna'}</button>
            <button type="button" class="btn btn-secondary btn-xs" id="btn-digest-to-log">→ Lisää lokiin</button>
          </div>
        </div>
        <h3 class="digest-lead-title">${esc(active.title)}</h3>
        <p class="digest-lead-summary">${esc(active.summary)}</p>
        ${(active.highlights || []).length ? `
          <ul class="digest-highlights">
            ${active.highlights.map(h => `<li>${esc(h)}</li>`).join('')}
          </ul>
        ` : ''}
        <div class="digest-lead-footer">
          <div class="fq-tags-row" style="margin:0">
            ${(active.housemates || []).map(id => {
              const hm = hmMap[id];
              if (!hm) return '';
              return `<button type="button" class="fq-hm-chip ${forumHmFilterId === hm.id ? 'active' : ''}" data-filter-hm="${esc(hm.id)}"><span class="fq-hm-dot" style="background:${esc(hm.color)}"></span>${esc(hm.name)}</button>`;
            }).join('')}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${(active.sources || []).map(s => safeHttpUrl(s.url) ? `<a class="fq-thread-link" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)} ↗</a>` : '').join('')}
          </div>
        </div>
      </article>
    `;

    wrap.querySelectorAll('[data-select-digest]').forEach(btn => {
      btn.addEventListener('click', () => { selectedDigestId = btn.dataset.selectDigest; renderDigestHero(); });
    });
    wrap.querySelectorAll('[data-filter-hm]').forEach(btn => {
      btn.addEventListener('click', () => {
        forumHmFilterId = forumHmFilterId === btn.dataset.filterHm ? '' : btn.dataset.filterHm;
        renderForumsTab();
      });
    });
    wrap.querySelector('#btn-digest-gem')?.addEventListener('click', () => {
      toggleSaveGem({
        id: active.id,
        kind: 'digest',
        sourceId: 'digest',
        sourceName: active.slotLabel || 'Päivän kooste',
        threadTitle: active.title,
        author: 'Foorumikooste',
        url: active.sources?.[0]?.url || '',
        displayTime: active.windowLabel || '',
        displayDate: active.date || '',
        title: active.title,
        excerpt: [active.summary, ...(active.highlights || []).map(h => `• ${h}`)].join('\n'),
        housemates: active.housemates || [],
        housemateNames: (active.housemates || []).map(id => hmMap[id]?.name).filter(Boolean)
      });
    });
    wrap.querySelector('#btn-digest-to-log')?.addEventListener('click', () => {
      sendForumItemToLog({
        id: active.id,
        sourceName: active.slotLabel || 'Foorumikooste',
        author: '',
        displayTime: currentHHMM(),
        suggestedEventTag: 'muu',
        housemates: active.housemates || [],
        housemateNames: (active.housemates || []).map(id => hmMap[id]?.name).filter(Boolean),
        excerpt: `${active.title} — ${active.summary}`
      });
    });
  }

  function renderForumBuzz() {
    const listEl = document.getElementById('forum-buzz-list');
    const showAllBtn = document.getElementById('btn-buzz-show-all');
    if (!listEl) return;

    const allItems = getAllForumItems();
    const nowMs = Date.now();
    const maxAgeMs = buzzWindow === '24h' ? 86400000 : buzzWindow === '7d' ? 7 * 86400000 : Infinity;

    const counts = new Map(state.housemates.map(h => [h.id, 0]));
    let totalMentions = 0;
    for (const it of allItems) {
      if (maxAgeMs < Infinity && it.isoTimestamp) {
        const ts = Date.parse(it.isoTimestamp);
        if (!Number.isNaN(ts) && (nowMs - ts) > maxAgeMs) continue;
      }
      const ids = new Set(it.housemates || []);
      for (const n of it.housemateNames || []) {
        const hm = hmByIdOrName(n);
        if (hm) ids.add(hm.id);
      }
      for (const id of ids) {
        if (counts.has(id)) {
          counts.set(id, counts.get(id) + 1);
          totalMentions++;
        }
      }
    }

    const rows = state.housemates
      .map((hm, idx) => ({
        hm,
        ownRank: idx + 1,
        mentions: counts.get(hm.id) || 0
      }))
      .sort((a, b) => b.mentions - a.mentions || a.ownRank - b.ownRank);

    const maxCount = Math.max(1, rows[0]?.mentions || 1);
    const visible = buzzShowAll ? rows : rows.slice(0, 8);

    listEl.innerHTML = visible.map(r => {
      const pct = totalMentions > 0 ? Math.round((r.mentions / totalMentions) * 100) : 0;
      const barW = r.mentions > 0 ? Math.max(8, Math.round((r.mentions / maxCount) * 100)) : 0;
      const isAct = forumHmFilterId === r.hm.id;
      return `
        <button type="button" class="buzz-row ${isAct ? 'active' : ''}" data-buzz-hm="${esc(r.hm.id)}">
          <div class="buzz-row-top">
            <span class="buzz-name">
              <span class="fq-hm-dot" style="background:${esc(r.hm.color)}"></span>
              ${esc(r.hm.name)}
              <span class="buzz-rank-hint">oma #${r.ownRank}</span>
            </span>
            <span class="buzz-count">${r.mentions}${pct ? ` (${pct}%)` : ''}</span>
          </div>
          <div class="buzz-bar-track">
            <div class="buzz-bar-fill" style="width:${barW}%;background:${esc(r.hm.color)}"></div>
          </div>
        </button>
      `;
    }).join('');

    listEl.querySelectorAll('[data-buzz-hm]').forEach(btn => {
      btn.addEventListener('click', () => {
        forumHmFilterId = forumHmFilterId === btn.dataset.buzzHm ? '' : btn.dataset.buzzHm;
        renderForumsTab();
      });
    });

    if (showAllBtn) {
      if (rows.length > 8) {
        showAllBtn.classList.remove('hidden');
        showAllBtn.textContent = buzzShowAll ? 'Näytä Top 8' : `Näytä kaikki ${rows.length}`;
      } else {
        showAllBtn.classList.add('hidden');
      }
    }
  }

  function renderGemsSidebar() {
    const gems = state.savedForumGems || [];
    const tabCount = document.getElementById('gems-tab-count');
    const sideCount = document.getElementById('gems-side-count');
    const previewEl = document.getElementById('forum-gems-preview');
    const viewAllBtn = document.getElementById('btn-view-all-gems');
    if (tabCount) tabCount.textContent = gems.length;
    if (sideCount) sideCount.textContent = gems.length;
    if (!previewEl) return;

    if (!gems.length) {
      previewEl.innerHTML = `<p class="muted text-xs" style="margin:0">Klikkaa <strong>★ Tallenna helmi</strong> minkä tahansa hyvän foorumikommentin kohdalla — helmet pysyvät tallessa läpi kauden!</p>`;
      viewAllBtn?.classList.add('hidden');
      return;
    }

    previewEl.innerHTML = gems.slice(0, 3).map(g => `
      <div class="gem-mini-item">
        <div class="gem-mini-meta"><strong>${esc(g.sourceName)}</strong> · ${esc(g.author || 'Foorumi')} ${g.displayDate ? `· ${esc(g.displayDate)}` : ''}</div>
        <div>${esc((g.excerpt || g.title || '').slice(0, 120))}${(g.excerpt || '').length > 120 ? '…' : ''}</div>
      </div>
    `).join('');

    if (viewAllBtn) viewAllBtn.classList.toggle('hidden', gems.length === 0);
  }

  function renderPlazaBarometer() {
    const box = document.getElementById('plaza-barometer-box');
    const listEl = document.getElementById('plaza-barometer-list');
    const metaEl = document.getElementById('plaza-barometer-meta');
    if (!box || !listEl) return;
    const bar = forumDigestsData?.plazaBarometer;
    if (!bar || !Array.isArray(bar.ranking) || !bar.ranking.length) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');
    if (metaEl) metaEl.textContent = `${bar.listCount} listaa ↗`;

    const hmMap = Object.fromEntries(state.housemates.map((h, i) => [h.id, { hm: h, ownRank: i + 1 }]));
    const maxPts = Math.max(1, bar.ranking[0]?.points || 1);

    listEl.innerHTML = bar.ranking.slice(0, 10).map((r, idx) => {
      const info = hmMap[r.id];
      const col = info?.hm?.color || '#38bdf8';
      const ownRank = info?.ownRank;
      const barW = Math.max(8, Math.round((r.points / maxPts) * 100));
      const isAct = forumHmFilterId === r.id;
      const d = Number(r.delta) || 0;
      const deltaHtml = d > 0
        ? `<span class="bar-delta bar-delta-up" title="Noussut +${d} sijaa">▲${d}</span>`
        : d < 0
          ? `<span class="bar-delta bar-delta-down" title="Laskenut ${d} sijaa">▼${Math.abs(d)}</span>`
          : '';
      return `
        <button type="button" class="buzz-row ${isAct ? 'active' : ''}" data-bar-hm="${esc(r.id)}">
          <div class="buzz-row-top">
            <span class="buzz-name">
              <span class="muted" style="font-family:var(--font-mono);min-width:18px">#${idx + 1}</span>
              <span class="fq-hm-dot" style="background:${esc(col)}"></span>
              ${esc(r.name)}${deltaHtml}
              ${ownRank ? `<span class="buzz-rank-hint">oma #${ownRank}</span>` : ''}
            </span>
            <span class="buzz-count">${r.points} p${r.firstPlaces ? ` · 🥇${r.firstPlaces}` : ''}</span>
          </div>
          <div class="buzz-bar-track">
            <div class="buzz-bar-fill" style="width:${barW}%;background:${esc(col)}"></div>
          </div>
        </button>
      `;
    }).join('');

    listEl.querySelectorAll('[data-bar-hm]').forEach(btn => {
      btn.addEventListener('click', () => {
        forumHmFilterId = forumHmFilterId === btn.dataset.barHm ? '' : btn.dataset.barHm;
        if (forumKindFilter === 'archive') {
          forumKindFilter = 'all';
          document.querySelectorAll('#forum-kind-filter .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.fkind === 'all'));
        }
        forumVisibleLimit = 30;
        renderForumsTab();
      });
    });
  }

  function renderLiveTimeline() {
    const wrap = document.getElementById('forum-timeline-view');
    if (!wrap) return;
    const hmMap = Object.fromEntries(state.housemates.map(h => [h.id, h]));
    let liveItems = getAllForumItems().filter(it => (it.kind || '') === 'live');

    if (forumHmFilterId) {
      const targetName = hmMap[forumHmFilterId]?.name?.toLowerCase() || '';
      liveItems = liveItems.filter(it =>
        (it.housemates || []).includes(forumHmFilterId) ||
        (it.housemateNames || []).some(n => n.toLowerCase() === targetName)
      );
    }
    if (forumQuery.trim()) {
      const q = forumQuery.trim().toLowerCase();
      liveItems = liveItems.filter(it =>
        `${it.excerpt || ''} ${it.author || ''} ${it.threadTitle || ''} ${(it.housemateNames || []).join(' ')}`
          .toLowerCase()
          .includes(q)
      );
    }

    if (!liveItems.length) {
      wrap.innerHTML = `<div class="empty-box">Ei vielä 24/7-aikajanan raportteja valituilla suodattimilla.</div>`;
      return;
    }

    // Group by day label ("Päivä 3", "Päivä 2", "Päivä 1")
    const groups = new Map();
    for (const it of liveItems) {
      const dayNum = Number(it.dayNum) || Number((it.threadTitle || '').match(/Päivä\s+(\d+)/i)?.[1]) || 0;
      const key = dayNum ? `Päivä ${dayNum}` : (it.threadTitle || it.displayDate || 'Live 24/7');
      if (!groups.has(key)) groups.set(key, { key, dayNum, items: [] });
      groups.get(key).items.push(it);
    }

    const sortedDays = Array.from(groups.values()).sort((a, b) => b.dayNum - a.dayNum || b.key.localeCompare(a.key));
    if (timelineDayFilter !== 'all' && !groups.has(timelineDayFilter)) timelineDayFilter = 'all';
    const visibleDays = timelineDayFilter === 'all' ? sortedDays : sortedDays.filter(g => g.key === timelineDayFilter);

    const itemById = new Map(liveItems.map(it => [it.id, it]));

    wrap.innerHTML = `
      <div class="timeline-day-bar" style="justify-content:space-between;align-items:center">
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="week-pill ${timelineDayFilter === 'all' ? 'active' : ''}" data-tl-day="all">Kaikki päivät (${liveItems.length})</button>
          ${sortedDays.map(g => `<button type="button" class="week-pill ${timelineDayFilter === g.key ? 'active' : ''}" data-tl-day="${esc(g.key)}">${esc(g.key)} (${g.items.length})</button>`).join('')}
        </div>
        <button type="button" class="btn btn-ghost btn-xs" id="btn-tl-order">${timelineChronological ? '↕ Vanhin ensin (klo 00→24)' : '↕ Uusin ensin'}</button>
      </div>
      ${visibleDays.map(g => {
        const dayEntries = [...g.items].sort((a, b) => {
          const cmp = String(a.isoTimestamp || '').localeCompare(String(b.isoTimestamp || ''));
          return timelineChronological ? cmp : -cmp;
        });
        return `
          <div class="timeline-day-group">
            <div class="timeline-day-head">
              <span>📺 ${esc(g.key)} — Live 24/7 -aikajana</span>
              <span class="muted text-xs">${dayEntries.length} raporttia</span>
            </div>
            <div class="timeline-rail">
              ${dayEntries.map(it => {
                const cam = it.camera || ((it.excerpt || '').match(/\b(DC\s*[12])\b/i)?.[1]?.toUpperCase().replace(/\s+/g, '') || '');
                const evTime = it.eventTime || it.displayTime || '';
                const url = safeHttpUrl(it.url);
                const saved = isGemSaved(it.id);
                const hmIds = (it.housemates || []).filter(id => hmMap[id]);
                return `
                  <article class="timeline-node">
                    <div class="timeline-node-head">
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                        ${evTime ? `<span class="timeline-time-badge">${esc(evTime)}</span>` : ''}
                        ${cam ? `<span class="cam-badge ${cam === 'DC2' ? 'cam-dc2' : 'cam-dc1'}">${esc(cam)}</span>` : ''}
                        <span class="fq-author" style="font-size:12px">${esc(it.author || 'BB Plaza')}</span>
                        ${url ? `<a class="fq-thread-link" style="font-size:11.5px" href="${esc(url)}" target="_blank" rel="noopener">Alkuperäinen ↗</a>` : ''}
                      </div>
                      <span class="muted text-xs">${esc(it.displayDate || '')}</span>
                    </div>
                    <p class="fq-body" style="margin-bottom:8px">${esc(it.excerpt || '')}</p>
                    ${hmIds.length ? `
                      <div class="fq-tags-row" style="margin-bottom:8px">
                        ${hmIds.map(id => {
                          const hm = hmMap[id];
                          return `<button type="button" class="fq-hm-chip ${forumHmFilterId === id ? 'active' : ''}" data-tl-hm="${esc(id)}"><span class="fq-hm-dot" style="background:${esc(hm.color)}"></span>${esc(hm.name)}</button>`;
                        }).join('')}
                      </div>
                    ` : ''}
                    <div style="display:flex;gap:6px;flex-wrap:wrap">
                      <button type="button" class="btn btn-secondary btn-xs ${saved ? 'btn-gem-saved' : ''}" data-tl-gem="${esc(it.id)}">${saved ? '★ Tallennettu' : '★ Helmi'}</button>
                      <button type="button" class="btn btn-secondary btn-xs" data-tl-log="${esc(it.id)}">→ Lisää lokiin</button>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('')}
    `;

    wrap.querySelectorAll('[data-tl-day]').forEach(btn => {
      btn.addEventListener('click', () => { timelineDayFilter = btn.dataset.tlDay; renderLiveTimeline(); });
    });
    wrap.querySelector('#btn-tl-order')?.addEventListener('click', () => {
      timelineChronological = !timelineChronological;
      renderLiveTimeline();
    });
    wrap.querySelectorAll('[data-tl-hm]').forEach(btn => {
      btn.addEventListener('click', () => {
        forumHmFilterId = forumHmFilterId === btn.dataset.tlHm ? '' : btn.dataset.tlHm;
        renderForumsTab();
      });
    });
    wrap.querySelectorAll('[data-tl-gem]').forEach(btn => {
      btn.addEventListener('click', () => { const it = itemById.get(btn.dataset.tlGem); if (it) toggleSaveGem(it); });
    });
    wrap.querySelectorAll('[data-tl-log]').forEach(btn => {
      btn.addEventListener('click', () => { const it = itemById.get(btn.dataset.tlLog); if (it) sendForumItemToLog(it); });
    });
  }

  function renderSourceStatusSidebar() {
    const wrap = document.getElementById('forum-source-status');
    if (!wrap) return;
    const statuses = forumDigestsData?.sourceStatus || [];
    if (!statuses.length) {
      wrap.innerHTML = `<p class="muted text-xs" style="margin:0">Lähteiden tila päivittyy syötteen mukana.</p>`;
      return;
    }
    wrap.innerHTML = statuses.map(s => `
      <div class="source-status-row" title="${esc(s.note || '')}">
        <a href="${esc(safeHttpUrl(s.url) || '#')}" target="_blank" rel="noopener">${esc(s.name)} ↗</a>
        <span class="${s.ok ? 'status-dot-ok' : 'status-dot-warn'}">
          ${s.ok ? `● ${s.count}` : (s.mode === 'manual' ? '✎ Käsin' : '○ 0')}
        </span>
      </div>
    `).join('');
  }

  function renderForumFeed() {
    const feedEl = document.getElementById('forum-feed');
    const timelineEl = document.getElementById('forum-timeline-view');
    const archiveEl = document.getElementById('forum-archive-view');
    const feedControls = document.getElementById('forum-feed-controls');
    const activeHmBar = document.getElementById('forum-active-hm-bar');
    const loadMoreBtn = document.getElementById('btn-forum-load-more');
    if (!feedEl) return;

    const isTimeline = forumKindFilter === 'timeline';
    const isArchive = forumKindFilter === 'archive';
    feedEl.classList.toggle('hidden', isTimeline || isArchive);
    timelineEl?.classList.toggle('hidden', !isTimeline);
    archiveEl?.classList.toggle('hidden', !isArchive);
    if (feedControls) feedControls.classList.toggle('hidden', isArchive);
    if (isTimeline || isArchive) loadMoreBtn?.classList.add('hidden');

    const hmMap = Object.fromEntries(state.housemates.map(h => [h.id, h]));
    if (activeHmBar) {
      const fHm = (!isArchive && forumHmFilterId) ? hmMap[forumHmFilterId] : null;
      if (fHm) {
        activeHmBar.classList.remove('hidden');
        activeHmBar.innerHTML = `
          <span>Suodatin: <strong>${esc(fHm.name)}</strong></span>
          <button type="button" class="btn btn-ghost btn-xs" id="btn-clear-hm-filter" style="margin-left:auto">Tyhjennä ✕</button>
        `;
        activeHmBar.querySelector('#btn-clear-hm-filter').addEventListener('click', () => {
          forumHmFilterId = '';
          forumVisibleLimit = 30;
          renderForumsTab();
        });
      } else {
        activeHmBar.classList.add('hidden');
      }
    }

    if (isArchive) {
      renderLiveForums();
      renderBriefs();
      return;
    }
    if (isTimeline) {
      renderLiveTimeline();
      return;
    }

    let pool = forumKindFilter === 'gems' ? [...(state.savedForumGems || [])] : getAllForumItems();

    if (forumKindFilter !== 'all' && forumKindFilter !== 'gems') {
      pool = pool.filter(it => (it.kind || 'thought') === forumKindFilter);
    }
    if (forumSourceFilter !== 'all') {
      pool = pool.filter(it => (it.sourceId || '') === forumSourceFilter);
    }
    if (forumHmFilterId) {
      const targetName = hmMap[forumHmFilterId]?.name?.toLowerCase() || '';
      pool = pool.filter(it =>
        (it.housemates || []).includes(forumHmFilterId) ||
        (it.housemateNames || []).some(n => n.toLowerCase() === targetName)
      );
    }
    if (forumQuery.trim()) {
      const q = forumQuery.trim().toLowerCase();
      pool = pool.filter(it =>
        `${it.title || ''} ${it.excerpt || ''} ${it.author || ''} ${it.threadTitle || ''} ${it.sourceName || ''} ${(it.housemateNames || []).join(' ')}`
          .toLowerCase()
          .includes(q)
      );
    }

    pool.sort((a, b) => {
      if (forumSort === 'newest') {
        return String(b.isoTimestamp || '').localeCompare(String(a.isoTimestamp || ''));
      }
      return (Number(b.rankScore) || 50) - (Number(a.rankScore) || 50) ||
        String(b.isoTimestamp || '').localeCompare(String(a.isoTimestamp || ''));
    });

    if (!pool.length) {
      loadMoreBtn?.classList.add('hidden');
      feedEl.innerHTML = `<div class="empty-box">${forumKindFilter === 'gems' ? 'Et ole vielä tallentanut helmiä leikekirjaan. Klikkaa ★ Tallenna helmi hyvän kommentin kohdalla!' : 'Ei osumia valituilla suodattimilla. Kokeile tyhjentää haku tai vaihda lähdettä.'}</div>`;
      return;
    }

    const visiblePool = pool.slice(0, forumVisibleLimit);
    if (loadMoreBtn) {
      const remaining = pool.length - visiblePool.length;
      if (remaining > 0) {
        loadMoreBtn.classList.remove('hidden');
        loadMoreBtn.textContent = `Näytä lisää (${remaining} viestiä jäljellä)`;
      } else {
        loadMoreBtn.classList.add('hidden');
      }
    }

    feedEl.innerHTML = visiblePool.map(it => {
      const kmeta = KIND_META[it.kind] || KIND_META.thought;
      const isClip = it.sourceId === 'clip';
      const srcCls = isClip ? 'src-clip' : `src-${esc(it.sourceId || 'other')}`;
      const saved = isGemSaved(it.id);
      const url = safeHttpUrl(it.url);
      const bodyText = it.excerpt || '';
      const isLong = bodyText.length > 380;
      const expanded = expandedForumIds.has(it.id);
      const shownText = isLong && !expanded ? `${bodyText.slice(0, 380).trim()}…` : bodyText;
      const likes = it.metrics?.likes || 0;
      const replies = it.metrics?.replies || 0;
      const metricBits = [
        likes ? `♥ ${likes}` : '',
        replies ? `↩ ${replies}` : '',
        it.charCount ? `${it.charCount} mrk` : ''
      ].filter(Boolean).join(' · ');
      const hmIds = (it.housemates || []).filter(id => hmMap[id]);

      return `
        <article class="forum-quote-card ${kmeta.cls} ${isClip ? 'is-clip' : ''}">
          <div class="fq-meta">
            <div class="fq-meta-left">
              <span class="fq-source-badge ${srcCls}">${esc(it.sourceName || 'Foorumi')}</span>
              <span class="fq-author">${esc(it.author || 'Anonyymi')}</span>
              ${it.threadTitle ? (url
                ? `<a class="fq-thread-link" href="${esc(url)}" target="_blank" rel="noopener" title="${esc(it.threadTitle)}">${esc(it.threadTitle)} ↗</a>`
                : `<span class="fq-thread-link">${esc(it.threadTitle)}</span>`) : ''}
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              ${metricBits ? `<span class="muted text-xs">${esc(metricBits)}</span>` : ''}
              <span>${esc(it.displayDate || '')}${it.displayTime ? ` ${esc(it.displayTime)}` : ''}</span>
            </div>
          </div>

          ${it.title ? `<h4 class="fq-title">${esc(it.title)}</h4>` : ''}
          <p class="fq-body">${esc(shownText)}</p>
          ${isLong ? `<button type="button" class="fq-expand-btn" data-expand-fi="${esc(it.id)}">${expanded ? 'Näytä vähemmän' : 'Näytä koko teksti'}</button>` : ''}

          ${hmIds.length ? `
            <div class="fq-tags-row">
              ${hmIds.map(id => {
                const hm = hmMap[id];
                return `<button type="button" class="fq-hm-chip ${forumHmFilterId === id ? 'active' : ''}" data-filter-hm="${esc(id)}"><span class="fq-hm-dot" style="background:${esc(hm.color)}"></span>${esc(hm.name)}</button>`;
              }).join('')}
            </div>
          ` : ''}

          <div class="fq-actions">
            <div class="fq-actions-left">
              <button type="button" class="btn btn-secondary btn-xs ${saved ? 'btn-gem-saved' : ''}" data-gem-id="${esc(it.id)}">${saved ? '★ Tallennettu' : '★ Tallenna helmi'}</button>
              <button type="button" class="btn btn-secondary btn-xs" data-log-id="${esc(it.id)}">→ Lisää lokiin</button>
              <button type="button" class="btn btn-ghost btn-xs" data-copy-id="${esc(it.id)}">📋 Kopioi</button>
            </div>
            <div class="fq-actions-right">
              <span class="muted text-xs">${esc(kmeta.label)}</span>
              ${isClip ? `<button type="button" class="btn btn-ghost btn-xs" data-del-clip="${esc(it.id)}">Poista</button>` : ''}
            </div>
          </div>
        </article>
      `;
    }).join('');

    const itemById = new Map(visiblePool.map(it => [it.id, it]));
    feedEl.querySelectorAll('[data-expand-fi]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.expandFi;
        if (expandedForumIds.has(id)) expandedForumIds.delete(id);
        else expandedForumIds.add(id);
        renderForumFeed();
      });
    });
    feedEl.querySelectorAll('[data-filter-hm]').forEach(btn => {
      btn.addEventListener('click', () => {
        forumHmFilterId = forumHmFilterId === btn.dataset.filterHm ? '' : btn.dataset.filterHm;
        forumVisibleLimit = 30;
        renderForumsTab();
      });
    });
    feedEl.querySelectorAll('[data-gem-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const it = itemById.get(btn.dataset.gemId);
        if (it) toggleSaveGem(it);
      });
    });
    feedEl.querySelectorAll('[data-log-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const it = itemById.get(btn.dataset.logId);
        if (it) sendForumItemToLog(it);
      });
    });
    feedEl.querySelectorAll('[data-copy-id]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const it = itemById.get(btn.dataset.copyId);
        if (!it) return;
        const quote = `> ${it.excerpt || it.title}\n— ${it.author || 'Anonyymi'} (${it.sourceName}${it.threadTitle ? ` / ${it.threadTitle}` : ''})${it.url ? ` ${it.url}` : ''}`;
        await navigator.clipboard.writeText(quote);
        showToast('Lainaus kopioitu leikepöydälle!');
      });
    });
    feedEl.querySelectorAll('[data-del-clip]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.delClip;
        state.forumClips = (state.forumClips || []).filter(c => c.id !== id);
        state.savedForumGems = (state.savedForumGems || []).filter(g => g.id !== id);
        saveState();
        renderForumsTab();
        showToast('Oma poiminta poistettu.');
      });
    });
  }

  function renderForumsTab() {
    renderDigestHero();
    renderForumFeed();
    renderForumBuzz();
    renderPlazaBarometer();
    renderGemsSidebar();
    renderSourceStatusSidebar();
    renderClipHmChips();
    updateCounts();
  }

  async function loadForumDigests(manualClick = false) {
    const btn = document.getElementById('btn-refresh-digests');
    const stamp = document.getElementById('digest-fetch-stamp');
    const staleEl = document.getElementById('stale-actions-link');
    if (manualClick && btn) { btn.disabled = true; btn.textContent = '⏳ Haetaan...'; }
    try {
      const resp = await fetch(`${FORUM_DIGESTS_URL}?t=${Date.now()}`, { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      forumDigestsData = await resp.json();
      if (stamp) {
        stamp.textContent = `Päivitetty ${forumDigestsData.generatedAt || ''}${forumDigestsData.slot?.label ? ` · ${forumDigestsData.slot.label}` : ''}`;
      }
      if (staleEl) {
        const ts = forumDigestsData.isoTimestamp ? Date.parse(forumDigestsData.isoTimestamp) : NaN;
        const ageHours = !Number.isNaN(ts) ? (Date.now() - ts) / 3600000 : 0;
        if (ageHours >= 3) {
          staleEl.classList.remove('hidden');
          staleEl.textContent = `⚠ ${Math.floor(ageHours)} h vanha · ▶ Päivitä GitHubissa ↗`;
        } else {
          staleEl.classList.add('hidden');
        }
      }
      renderForumsTab();
      if (manualClick) showToast('Foorumikoosteet ja 24/7-aikajana päivitetty!');
    } catch {
      if (stamp) stamp.textContent = 'Päivittyy automaattisesti 2 h välein';
      renderForumsTab();
      if (manualClick) showToast('Koostetiedostoa ei saatu ladattua nyt.');
    } finally {
      if (manualClick && btn) { btn.disabled = false; btn.textContent = '🔄 Päivitä'; }
    }
  }

  /* ======================== TAB 6: AUTOMATED LIVE-FORUMS.JSON & BRIEFS ======================== */
  function renderLiveForums() {
    const wrap = document.getElementById('live-forums-container');
    if (!lastLiveForums) { wrap.classList.add('hidden'); return; }
    wrap.classList.remove('hidden');
    document.getElementById('live-fetch-stamp').textContent = `Päivitetty: ${lastLiveForums.fetchedAt}`;

    wrap.innerHTML = `
      <div class="surface-box">
        <div class="surface-header">
          <h3>Tuorein foorumi- &amp; uutiskierros (${esc(lastLiveForums.fetchedAt)})</h3>
          <button type="button" class="btn btn-secondary btn-xs" id="btn-save-live-brief">Tallenna brief-arkistoon</button>
        </div>
        <div class="live-forums-grid">
          ${(lastLiveForums.sources || []).map(src => `
            <div class="forum-source-card">
              <div class="forum-source-head">
                <a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.name)} ↗</a>
                <span class="muted text-xs">${src.items?.length || 0}</span>
              </div>
              ${src.items?.length ? `
                <ul class="forum-item-list">
                  ${src.items.map(it => `<li><a href="${esc(it.link)}" target="_blank" rel="noopener">• ${esc(it.title)}</a></li>`).join('')}
                </ul>
              ` : `<p class="muted text-xs" style="margin:0">${esc(src.note || 'Ei nostoja juuri nyt.')}</p>`}
            </div>
          `).join('')}
        </div>
      </div>
    `;

    wrap.querySelector('#btn-save-live-brief').addEventListener('click', () => {
      const slot = lastLiveForums.slot || (new Date().getHours() < 14 ? 'Aamubrief 08:00' : 'Iltabrief 19:00');
      const body = (lastLiveForums.sources || []).map(src => {
        const lines = (src.items || []).map(it => `  • ${it.title}`).join('\n');
        return `${src.name}:\n${lines || `  (${src.note || 'Ei nostoja'})`}`;
      }).join('\n\n');
      state.briefs.unshift({ id: uid('br'), title: `Mitä missasin? — ${lastLiveForums.fetchedAt}`, slot, date: new Date().toLocaleDateString('fi-FI'), body });
      saveState(); renderBriefs(); showToast('Kierros tallennettu brief-arkistoon!');
    });
  }

  async function loadLiveForums(manualClick = false) {
    const btn = document.getElementById('btn-fetch-forums');
    const stamp = document.getElementById('live-fetch-stamp');
    if (manualClick) { btn.disabled = true; btn.textContent = '⏳ Päivitetään...'; }
    try {
      const resp = await fetch(`${LIVE_FORUMS_URL}?t=${Date.now()}`, { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      lastLiveForums = await resp.json();
      renderLiveForums();
      if (manualClick) showToast('Foorumisyöte päivitetty!');
    } catch {
      stamp.textContent = 'Päivittyy automaattisesti klo 08:00 & 19:00';
      if (manualClick) showToast('Syötetiedostoa ei löytynyt paikallisesti — toimii GitHub Pages -sivulla.');
    } finally {
      if (manualClick) { btn.disabled = false; btn.textContent = '🔄 Päivitä syöte'; }
    }
  }

  function renderBriefs() {
    const listEl = document.getElementById('briefs-list');
    if (!state.briefs.length) { listEl.innerHTML = `<div class="empty-box">Ei vielä tallennettuja briefejä.</div>`; return; }
    listEl.innerHTML = state.briefs.map(br => `
      <article class="brief-card">
        <div class="brief-head">
          <div><h3 class="brief-title">${esc(br.title)}</h3><span class="muted text-xs">${esc(br.date)} · ${esc(br.slot)}</span></div>
          <button type="button" class="btn btn-ghost btn-xs" data-del-br="${esc(br.id)}">Poista</button>
        </div>
        <div class="brief-body">${esc(br.body)}</div>
      </article>
    `).join('');
    listEl.querySelectorAll('[data-del-br]').forEach(btn => btn.addEventListener('click', () => { state.briefs = state.briefs.filter(b => b.id !== btn.dataset.delBr); saveState(); renderBriefs(); }));
  }

  function openBriefModal() {
    const today = new Date().toLocaleDateString('fi-FI');
    openModal(
      'Liitä oma "Mitä missasin?" -brief',
      `
        <form id="brief-form" class="form-grid">
          <div class="field"><label for="br-title">Otsikko *</label><input id="br-title" class="input" required value="Mitä missasin? — ${today}" /></div>
          <div class="form-row-2">
            <div class="field"><label for="br-slot">Aikaikkuna</label><select id="br-slot" class="select"><option>Aamubrief 08:00</option><option>Iltabrief 19:00</option><option>Erikoiskatsaus</option></select></div>
            <div class="field"><label for="br-date">Päivämäärä</label><input id="br-date" class="input" value="${today}" /></div>
          </div>
          <div class="field"><label for="br-body">Tiivistelmä *</label><textarea id="br-body" class="textarea" style="min-height:150px" required></textarea></div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-br-cancel">Peruuta</button>
            <button type="submit" class="btn btn-primary btn-sm">Tallenna</button>
          </div>
        </form>
      `,
      (root) => {
        root.querySelector('#btn-br-cancel').addEventListener('click', closeModal);
        root.querySelector('#brief-form').addEventListener('submit', (e) => {
          e.preventDefault();
          state.briefs.unshift({ id: uid('br'), title: root.querySelector('#br-title').value.trim(), slot: root.querySelector('#br-slot').value, date: root.querySelector('#br-date').value.trim(), body: root.querySelector('#br-body').value.trim() });
          saveState(); closeModal(); renderBriefs(); showToast('Brief tallennettu.');
        });
      }
    );
  }

  /* ======================== SHAREABLE RANKING LINK (#rank=...) ======================== */
  function buildShareRankingUrl() {
    const activeHms = state.housemates.filter(h => h.status !== 'evicted');
    const pairs = activeHms.map(h => {
      const slug = (h.id || '').startsWith('hm_') ? h.id.slice(3) : encodeURIComponent(h.name.toLowerCase());
      return `${slug}:${Math.max(1, Math.min(10, Number(h.score) || 6))}`;
    });
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}#rank=v1:${pairs.join(',')}`;
  }

  async function copyShareRankingLink() {
    const url = buildShareRankingUrl();
    try {
      await navigator.clipboard.writeText(url);
      showToast('🔗 Jaettava Top-ranking-linkki kopioitu leikepöydälle!');
    } catch {
      openModal(
        'Jaettava ranking-linkki',
        `<div class="form-grid"><p class="muted text-xs" style="margin:0">Kopioi linkki ja lähetä kaverille — hän näkee listasi rinnakkain oman listansa kanssa!</p><input class="input" value="${esc(url)}" readonly onclick="this.select()" /></div>`
      );
    }
  }

  function clearRankingHash() {
    if (window.location.hash.startsWith('#rank=')) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  function checkSharedRankingHash() {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#rank=')) return;
    const raw = hash.slice('#rank='.length).replace(/^v1:/, '');
    const entries = raw.split(',').map(part => {
      const [slugRaw, scRaw] = part.split(':');
      const slug = decodeURIComponent(slugRaw || '').trim().toLowerCase();
      const score = Math.max(1, Math.min(10, Number(scRaw) || 6));
      const hm = state.housemates.find(h =>
        h.id.toLowerCase() === `hm_${slug}` ||
        h.id.toLowerCase() === slug ||
        h.name.toLowerCase() === slug
      );
      return hm ? { hm, score } : null;
    }).filter(Boolean);

    if (entries.length < 3) return;

    const ownActive = state.housemates.filter(h => h.status !== 'evicted');
    const ownRankMap = new Map(ownActive.map((h, i) => [h.id, i + 1]));

    openModal(
      `Jaettu BB-ranking (${entries.length} asukasta)`,
      `
        <div class="form-grid">
          <p class="muted text-xs" style="margin:0">Kaverin jakama suosikkijärjestys verrattuna sinun omaan listaukseesi. Omia tietojasi ei muuteta ellet erikseen ota tätä käyttöön.</p>
          <div class="share-rank-list">
            ${entries.map((e, idx) => {
              const theirRank = idx + 1;
              const myRank = ownRankMap.get(e.hm.id);
              let diffHtml = '';
              if (myRank) {
                const diff = myRank - theirRank;
                if (diff === 0) diffHtml = `<span class="share-diff-chip share-diff-same">Sama (#${myRank})</span>`;
                else if (diff > 0) diffHtml = `<span class="share-diff-chip share-diff-up">Sinulla #${myRank}</span>`;
                else diffHtml = `<span class="share-diff-chip share-diff-down">Sinulla #${myRank}</span>`;
              }
              return `
                <div class="share-rank-row">
                  <div class="share-rank-left">
                    <span class="share-rank-pos">#${theirRank}</span>
                    <span class="fq-hm-dot" style="background:${esc(e.hm.color)}"></span>
                    <strong>${esc(e.hm.name)}</strong>
                    <span class="muted text-xs">${e.score}/10</span>
                  </div>
                  ${diffHtml}
                </div>
              `;
            }).join('')}
          </div>
          <div class="modal-footer" style="justify-content:space-between">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-adopt-shared-rank">Ota tämä järjestys omaksi</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-close-shared-rank">Sulje &amp; jatka omaan listaan</button>
          </div>
        </div>
      `,
      (root) => {
        root.querySelector('#btn-close-shared-rank').addEventListener('click', () => {
          clearRankingHash();
          closeModal();
        });
        root.querySelector('#btn-adopt-shared-rank').addEventListener('click', () => {
          if (!confirm('Korvataanko nykyinen suosikkijärjestyksesi ja arvosanasi tällä jaetulla listalla? (Kuvat, muistiinpanot ja suhteet säilyvät.)')) return;
          const orderedIds = new Set(entries.map(e => e.hm.id));
          const updatedTop = entries.map(e => { e.hm.score = e.score; return e.hm; });
          const rest = state.housemates.filter(h => !orderedIds.has(h.id));
          state.housemates = [...updatedTop, ...rest];
          saveState();
          clearRankingHash();
          closeModal();
          renderAll();
          showToast('Jaettu ranking otettu käyttöön!');
        });
      }
    );
  }

  /* ======================== EXPORT / IMPORT ======================== */
  function openExportModal() {
    openModal(
      'Jaa kaverille & Varmuuskopioi',
      `
        <div class="form-grid">
          <p class="muted text-xs" style="margin:0">Jaa Top-listasi kaverille yhdellä linkillä tai varmuuskopioi koko komentokeskus (kuvat, suhteet, leikekirja, nimeämiset) JSON-tiedostona.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-primary btn-sm" id="btn-modal-share-link">🔗 Kopioi ranking-linkki</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-dl-json">Lataa JSON</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-json">Kopioi JSON</button>
          </div>
          <div class="field"><label for="import-json-file">Tuo JSON-tiedosto</label><input id="import-json-file" type="file" accept=".json,application/json" class="input" /></div>
          <div class="field"><label for="import-json-text">Tai liitä JSON</label><textarea id="import-json-text" class="textarea"></textarea></div>
          <div class="modal-footer" style="justify-content:space-between">
            <button type="button" class="btn btn-danger btn-sm" id="btn-reset-all">Palauta aloitustilaan</button>
            <div style="display:flex;gap:8px">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-exp-close">Sulje</button>
              <button type="button" class="btn btn-primary btn-sm" id="btn-apply-import">Tuo data</button>
            </div>
          </div>
        </div>
      `,
      (root) => {
        root.querySelector('#btn-modal-share-link').addEventListener('click', copyShareRankingLink);
        root.querySelector('#btn-exp-close').addEventListener('click', closeModal);
        root.querySelector('#btn-dl-json').addEventListener('click', () => {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
          a.download = `bb-komentokeskus-${new Date().toISOString().slice(0, 10)}.json`;
          a.click(); showToast('JSON ladattu.');
        });
        root.querySelector('#btn-copy-json').addEventListener('click', async () => {
          await navigator.clipboard.writeText(JSON.stringify(state, null, 2));
          showToast('JSON kopioitu.');
        });
        root.querySelector('#import-json-file').addEventListener('change', (e) => {
          const file = e.target.files?.[0]; if (!file) return;
          const reader = new FileReader();
          reader.onload = () => { root.querySelector('#import-json-text').value = String(reader.result || ''); };
          reader.readAsText(file);
        });
        root.querySelector('#btn-apply-import').addEventListener('click', () => {
          try {
            const parsed = JSON.parse(root.querySelector('#import-json-text').value);
            if (!parsed || typeof parsed !== 'object') throw new Error();
            state = { ...defaultState(), ...parsed };
            saveState(); closeModal(); renderAll(); showToast('Data tuotu!');
          } catch { showToast('Virheellinen JSON.'); }
        });
        root.querySelector('#btn-reset-all').addEventListener('click', () => {
          if (!confirm('Palautetaanko kaikki aloitustilaan?')) return;
          state = defaultState(); saveState(); closeModal(); renderAll(); showToast('Aloitustila palautettu.');
        });
      }
    );
  }

  /* ======================== WEB KEYBOARD SHORTCUTS & WIRE-UP ======================== */
  const TAB_ORDER = ['housemates', 'forums', 'relations', 'events', 'weeks'];

  function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tabName));
    document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.toggle('active', panel.id === `panel-${tabName}`));
    if (tabName === 'housemates') renderRankingChart();
    if (tabName === 'forums') {
      if (forumDigestsData?.isoTimestamp && state.lastSeenForumIso !== forumDigestsData.isoTimestamp) {
        state.lastSeenForumIso = forumDigestsData.isoTimestamp;
        saveState();
      }
      renderForumsTab();
    }
    if (tabName === 'relations') renderRelations();
    if (tabName === 'weeks') renderWeeks();
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!modalBackdrop.classList.contains('hidden')) closeModal();
      else if (!drawerBackdrop.classList.contains('hidden')) closeProfileDrawer();
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!modalBackdrop.classList.contains('hidden')) return;

    if (e.key === 'n' || e.key === 'N') { e.preventDefault(); openEventModal(); }
    else if (e.key === '/') {
      e.preventDefault();
      const onForums = document.getElementById('panel-forums')?.classList.contains('active');
      if (onForums) {
        document.getElementById('forum-search')?.focus();
      } else {
        switchTab('housemates');
        document.getElementById('housemate-search')?.focus();
      }
    }
    else if (['1', '2', '3', '4', '5'].includes(e.key)) { switchTab(TAB_ORDER[Number(e.key) - 1]); }
  });

  // Kickoff 1-line quick entry bar
  document.getElementById('kickoff-quick-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = document.getElementById('kq-name');
    const ageEl = document.getElementById('kq-age');
    const cityEl = document.getElementById('kq-city');
    const name = nameEl.value.trim();
    if (!name) return;

    const existing = state.housemates.find(h => h.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      if (ageEl.value.trim()) existing.age = ageEl.value.trim();
      if (cityEl.value.trim()) existing.city = cityEl.value.trim();
      if (existing.status === 'candidate') existing.status = 'active';
      showToast(`${existing.name} päivitetty taloon!`);
    } else {
      const idx = state.housemates.length;
      state.housemates.push({
        id: uid('hm'), name, age: ageEl.value.trim(), city: cityEl.value.trim(),
        status: 'active', score: 6, photo: '', evictedWeek: '', tags: [], note: '',
        color: AVATAR_PALETTE[idx % AVATAR_PALETTE.length], pos: { x: 380, y: 245 }
      });
      autoLayoutNodes(false);
      showToast(`${name} lisätty BB-seinälle!`);
    }
    nameEl.value = ''; ageEl.value = ''; cityEl.value = '';
    nameEl.focus();
    saveState(); renderAll();
  });

  // Inline event composer
  document.getElementById('inline-event-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const textEl = document.getElementById('iev-text');
    const hmsEl = document.getElementById('iev-hms');
    const text = textEl.value.trim();
    if (!text) return;
    state.events.unshift({
      id: uid('ev'),
      day: getCurrentDayNumber(),
      time: currentHHMM(),
      tag: document.getElementById('iev-tag').value,
      stream: document.getElementById('iev-stream').value,
      housemates: hmsEl.value.split(',').map(s => s.trim()).filter(Boolean),
      text
    });
    textEl.value = '';
    hmsEl.value = '';
    saveState(); renderEvents(); showToast('Merkintä tallennettu lokiin!');
  });

  document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
  document.querySelectorAll('#view-mode-toggle .seg-btn').forEach(btn => btn.addEventListener('click', () => {
    viewMode = btn.dataset.view;
    document.querySelectorAll('#view-mode-toggle .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderHousemates();
  }));
  document.querySelectorAll('#weeks-view-toggle .seg-btn').forEach(btn => btn.addEventListener('click', () => {
    weeksViewMode = btn.dataset.wview;
    document.querySelectorAll('#weeks-view-toggle .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderWeeks();
  }));
  document.getElementById('chart-scope').addEventListener('change', (e) => { chartScope = e.target.value; renderRankingChart(); });

  document.querySelectorAll('#housemate-status-filter .seg-btn').forEach(btn => btn.addEventListener('click', () => {
    hmFilter = btn.dataset.filter;
    document.querySelectorAll('#housemate-status-filter .seg-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active'); renderHousemates();
  }));
  document.getElementById('housemate-search').addEventListener('input', (e) => { hmQuery = e.target.value; renderHousemates(); });

  document.querySelectorAll('#event-tag-filter .seg-btn').forEach(btn => btn.addEventListener('click', () => {
    eventTagFilter = btn.dataset.tag;
    document.querySelectorAll('#event-tag-filter .seg-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active'); renderEvents();
  }));
  document.getElementById('event-search').addEventListener('input', (e) => { eventQuery = e.target.value; renderEvents(); });

  document.getElementById('btn-add-housemate').addEventListener('click', () => openHousemateModal());
  document.getElementById('btn-bulk-add').addEventListener('click', openBulkAddModal);
  document.getElementById('btn-share-png').addEventListener('click', openPngShareModal);
  document.getElementById('btn-snapshot-ranking').addEventListener('click', () => {
    const label = `Vk ${state.rankingSnapshots.length + 1}`;
    const scores = {}, ranks = {};
    state.housemates.forEach((h, i) => { scores[h.id] = Number(h.score) || 5; ranks[h.id] = i + 1; });
    state.rankingSnapshots.push({ label, date: new Date().toISOString().slice(0, 10), scores, ranks });
    saveState(); renderHousemates(); showToast(`Tallennettu ${label}.`);
  });
  document.getElementById('btn-copy-ranking').addEventListener('click', async () => {
    const activeHms = state.housemates.filter(h => h.status !== 'evicted');
    const text = `BB Suomi 2026–2027 — Oma ranking (${computeSeasonDay()}):\n` +
      activeHms.map((h, i) => `${i + 1}. ${h.name} (${h.score}/10)`).join('\n');
    await navigator.clipboard.writeText(text);
    showToast('Ranking kopioitu tekstinä!');
  });

  document.getElementById('btn-noms-overlay').addEventListener('click', () => { graphShowNoms = !graphShowNoms; renderRelations(); });
  document.getElementById('btn-connect-mode').addEventListener('click', () => { graphConnectMode = !graphConnectMode; graphConnectFromId = null; if (graphConnectMode) graphFocusNodeId = null; renderRelations(); });
  document.getElementById('btn-add-relation').addEventListener('click', () => openRelationModal());
  document.getElementById('btn-auto-layout').addEventListener('click', () => autoLayoutNodes(true));
  document.getElementById('toggle-hide-evicted-graph').addEventListener('change', renderRelations);

  document.getElementById('btn-add-event').addEventListener('click', openEventModal);
  document.getElementById('btn-quick-note-top').addEventListener('click', openEventModal);

  document.getElementById('btn-add-week').addEventListener('click', () => {
    const nextNum = (state.weeks[state.weeks.length - 1]?.number || 0) + 1;
    state.weeks.push({ number: nextNum, title: `Viikko ${nextNum}`, taskName: '', taskStatus: 'kesken', budget: '', nominations: [], nominees: [], evicted: '', evictionPct: '' });
    selectedWeekNum = nextNum; weeksViewMode = 'week';
    document.querySelectorAll('#weeks-view-toggle .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.wview === 'week'));
    saveState(); renderWeeks(); showToast(`Viikko ${nextNum} lisätty.`);
  });

  /* ======================== OFFICIAL CAST.JSON NON-DESTRUCTIVE SYNC ======================== */
  function isReferencedInState(hmId) {
    if (state.relations.some(r => r.from === hmId || r.to === hmId)) return true;
    for (const w of state.weeks || []) {
      for (const n of w.nominations || []) {
        if (n.voterId === hmId || n.twoPtsId === hmId || n.onePtId === hmId) return true;
      }
    }
    return false;
  }

  function mergeOfficialCast(cast) {
    if (!cast || !Array.isArray(cast.housemates)) return { added: 0, updated: 0 };
    let added = 0;
    let updated = 0;

    // 1. Clean up unchosen pre-season candidates (Lotta, Aksu) safely without losing user edits
    const elimNames = new Set((cast.eliminatedCandidates || []).map(n => n.toLowerCase()));
    if (elimNames.size) {
      state.housemates = state.housemates.filter(hm => {
        if (hm.status !== 'candidate' || !elimNames.has(hm.name.trim().toLowerCase())) return true;
        const isPlaceholderNote = !hm.note || hm.note.includes('Katsomo+ -äänestyksessä 14. asukkaaksi');
        const untouched = !hm.photo && isPlaceholderNote && !isReferencedInState(hm.id);
        if (untouched) {
          updated++;
          return false;
        }
        hm.status = 'evicted';
        hm.evictedWeek = hm.evictedWeek || '0';
        hm.tags = (hm.tags || []).filter(t => t !== 'ehdokas');
        updated++;
        return true;
      });
    }

    // 2. Merge each official housemate while preserving user's photo, score, rank, and custom notes
    for (let i = 0; i < cast.housemates.length; i++) {
      const off = cast.housemates[i];
      const existing = state.housemates.find(
        h => h.id === off.id || h.name.trim().toLowerCase() === off.name.trim().toLowerCase()
      );
      if (existing) {
        let changed = false;
        if (!existing.age && off.age) { existing.age = off.age; changed = true; }
        if (!existing.city && off.city) { existing.city = off.city; changed = true; }
        if (existing.status === 'candidate' && off.status) { existing.status = off.status; changed = true; }
        if (off.status === 'evicted' && existing.status !== 'evicted') {
          existing.status = 'evicted';
          if (off.evictedWeek) existing.evictedWeek = off.evictedWeek;
          changed = true;
        }
        const isPlaceholderNote = !existing.note || existing.note.includes('Katsomo+ -äänestyksessä 14. asukkaaksi');
        if (isPlaceholderNote && off.note && existing.note !== off.note) {
          existing.note = off.note;
          changed = true;
        }
        const mergedTags = Array.from(
          new Set([...(existing.tags || []).filter(t => t !== 'ehdokas'), ...(off.tags || [])])
        );
        if (JSON.stringify(mergedTags) !== JSON.stringify(existing.tags || [])) {
          existing.tags = mergedTags;
          changed = true;
        }
        if (changed) updated++;
      } else {
        state.housemates.push({
          id: off.id || uid('hm'),
          name: off.name,
          age: off.age || '',
          city: off.city || '',
          status: off.status || 'active',
          score: 6,
          photo: '',
          evictedWeek: off.evictedWeek || '',
          tags: Array.isArray(off.tags) ? [...off.tags] : [],
          note: off.note || '',
          color: off.color || AVATAR_PALETTE[state.housemates.length % AVATAR_PALETTE.length],
          pos: circlePos(i, cast.housemates.length)
        });
        added++;
      }
    }

    if (added > 0 && state.relations.length === 0) {
      autoLayoutNodes(false);
    }

    // 3. Update untouched Week 1 placeholder task
    if (cast.seasonMeta?.week1Task && state.weeks?.[0]) {
      const w1 = state.weeks[0];
      if (!w1.taskName || w1.taskName.includes('päivitä kun alkaa')) {
        w1.taskName = cast.seasonMeta.week1Task;
        updated++;
      }
    }

    // 4. Add official milestone events once (replacing untouched pre-kickoff placeholder if present)
    if (Array.isArray(cast.officialEvents)) {
      state.events = state.events.filter(ev => !(ev.id === 'ev_kickoff' && ev.day === 0));
      for (const ev of cast.officialEvents) {
        if (!state.events.some(e => e.id === ev.id)) {
          state.events.unshift({ ...ev });
          updated++;
        }
      }
    }

    // 5. Add official recap briefs once
    if (Array.isArray(cast.officialBriefs)) {
      for (const br of cast.officialBriefs) {
        if (!state.briefs.some(b => b.id === br.id)) {
          state.briefs.unshift({ ...br });
          updated++;
        }
      }
    }

    if (cast.version) state.appliedCastVersion = cast.version;
    return { added, updated };
  }

  async function syncOfficialCast(manual = false) {
    const btn = document.getElementById('btn-sync-cast');
    if (manual && btn) { btn.disabled = true; btn.textContent = '⏳ Haetaan...'; }
    try {
      const resp = await fetch(`${CAST_URL}?t=${Date.now()}`, { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const cast = await resp.json();
      const missingAny = (cast.housemates || []).some(
        off => !state.housemates.some(h => h.id === off.id || h.name.trim().toLowerCase() === off.name.trim().toLowerCase())
      );
      if (!manual && state.appliedCastVersion === cast.version && !missingAny) return;
      const { added, updated } = mergeOfficialCast(cast);
      saveState();
      renderAll();
      if (added > 0 || updated > 0) {
        showToast(`Asukaslista synkronoitu (${added ? `+${added} uutta` : 'tiedot ajan tasalla'}) — omat muistiinpanot säilytetty!`);
      } else if (manual) {
        showToast('Kaikki viralliset asukastiedot ovat jo ajan tasalla.');
      }
    } catch {
      if (manual) showToast('Asukaslistaa ei saatu ladattua nyt.');
    } finally {
      if (manual && btn) { btn.disabled = false; btn.textContent = '🔄 Synkronoi'; }
    }
  }

  // Tab 2: Foorumi & Mietteet UI listeners
  document.getElementById('btn-refresh-digests')?.addEventListener('click', () => loadForumDigests(true));
  document.getElementById('btn-jump-forums-tab')?.addEventListener('click', () => switchTab('forums'));

  const clipFormEl = document.getElementById('forum-clip-form');
  document.getElementById('btn-toggle-clip-form')?.addEventListener('click', () => {
    clipFormEl?.classList.toggle('hidden');
    if (clipFormEl && !clipFormEl.classList.contains('hidden')) {
      renderClipHmChips();
      document.getElementById('clip-text')?.focus();
    }
  });
  document.getElementById('btn-close-clip-form')?.addEventListener('click', () => clipFormEl?.classList.add('hidden'));

  document.getElementById('clip-text')?.addEventListener('input', (e) => {
    const detected = detectHousematesInText(e.target.value);
    let changed = false;
    for (const hm of detected) {
      if (!clipSelectedHmIds.has(hm.id)) { clipSelectedHmIds.add(hm.id); changed = true; }
    }
    if (changed) renderClipHmChips();
  });

  clipFormEl?.addEventListener('submit', (e) => {
    e.preventDefault();
    const textEl = document.getElementById('clip-text');
    const excerpt = textEl.value.trim();
    if (!excerpt) return;
    const sourceLabel = document.getElementById('clip-source').value;
    const kind = document.getElementById('clip-kind').value;
    const author = document.getElementById('clip-author').value.trim() || 'Anonyymi';
    const threadTitle = document.getElementById('clip-thread').value.trim();
    const url = safeHttpUrl(document.getElementById('clip-url').value);
    const saveAsGem = document.getElementById('clip-as-gem').checked;
    const now = new Date();
    const detected = detectHousematesInText(excerpt);
    const hmIds = Array.from(new Set([...clipSelectedHmIds, ...detected.map(h => h.id)]));
    const hmMap = Object.fromEntries(state.housemates.map(h => [h.id, h]));
    const hmNames = hmIds.map(id => hmMap[id]?.name).filter(Boolean);

    const clipObj = {
      id: uid('clip'),
      kind,
      sourceId: 'clip',
      sourceName: sourceLabel,
      threadTitle: threadTitle || 'Oma poiminta',
      author,
      url,
      isoTimestamp: now.toISOString(),
      displayTime: currentHHMM(),
      displayDate: `${now.getDate()}.${now.getMonth() + 1}.`,
      title: '',
      excerpt,
      charCount: excerpt.length,
      metrics: { likes: 0, replies: 0 },
      rankScore: 92,
      housemates: hmIds,
      housemateNames: hmNames,
      suggestedEventTag: 'muu'
    };

    state.forumClips.unshift(clipObj);
    if (saveAsGem) state.savedForumGems.unshift({ ...clipObj, savedAt: now.toISOString() });
    textEl.value = '';
    document.getElementById('clip-author').value = '';
    document.getElementById('clip-thread').value = '';
    document.getElementById('clip-url').value = '';
    clipSelectedHmIds.clear();
    clipFormEl.classList.add('hidden');
    saveState();
    renderForumsTab();
    showToast(saveAsGem ? 'Oma poiminta tallennettu & lisätty helmiin!' : 'Oma poiminta tallennettu!');
  });

  document.querySelectorAll('#forum-kind-filter .seg-btn').forEach(btn => btn.addEventListener('click', () => {
    forumKindFilter = btn.dataset.fkind;
    forumVisibleLimit = 30;
    document.querySelectorAll('#forum-kind-filter .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderForumFeed();
  }));
  document.getElementById('forum-source-filter')?.addEventListener('change', (e) => { forumSourceFilter = e.target.value; forumVisibleLimit = 30; renderForumFeed(); });
  document.getElementById('forum-sort-select')?.addEventListener('change', (e) => { forumSort = e.target.value; forumVisibleLimit = 30; renderForumFeed(); });
  document.getElementById('forum-search')?.addEventListener('input', (e) => { forumQuery = e.target.value; forumVisibleLimit = 30; renderForumFeed(); });
  document.getElementById('btn-forum-load-more')?.addEventListener('click', () => { forumVisibleLimit += 30; renderForumFeed(); });
  document.getElementById('buzz-window-select')?.addEventListener('change', (e) => { buzzWindow = e.target.value; renderForumBuzz(); });
  document.getElementById('btn-buzz-show-all')?.addEventListener('click', () => { buzzShowAll = !buzzShowAll; renderForumBuzz(); });
  document.getElementById('btn-view-all-gems')?.addEventListener('click', () => {
    forumKindFilter = 'gems';
    document.querySelectorAll('#forum-kind-filter .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.fkind === 'gems'));
    renderForumFeed();
  });
  document.getElementById('btn-copy-gems-md')?.addEventListener('click', async () => {
    const gems = state.savedForumGems || [];
    if (!gems.length) { showToast('Leikekirja on vielä tyhjä.'); return; }
    const md = `## BB Suomi 2026–2027 — Foorumihelmet (${gems.length})\n\n` +
      gems.map(g => `> ${g.excerpt || g.title}\n— **${g.author || 'Anonyymi'}** (${g.sourceName}${g.threadTitle ? ` / ${g.threadTitle}` : ''})${g.url ? ` — ${g.url}` : ''}`).join('\n\n');
    await navigator.clipboard.writeText(md);
    showToast('Leikekirja kopioitu Markdownina!');
  });

  document.getElementById('btn-share-rank-link')?.addEventListener('click', copyShareRankingLink);
  document.getElementById('btn-sync-cast')?.addEventListener('click', () => syncOfficialCast(true));
  document.getElementById('btn-fetch-forums')?.addEventListener('click', () => loadLiveForums(true));
  document.getElementById('btn-add-brief')?.addEventListener('click', openBriefModal);
  document.getElementById('btn-export-modal').addEventListener('click', openExportModal);
  document.getElementById('season-counter').addEventListener('click', openSeasonDayModal);
  window.addEventListener('hashchange', checkSharedRankingHash);

  function applyTheme(theme) {
    document.documentElement.classList.toggle('theme-light', theme === 'light');
    document.getElementById('theme-icon').textContent = theme === 'light' ? '☾' : '☀';
    renderRankingChart();
  }
  applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
  document.getElementById('btn-theme').addEventListener('click', () => {
    const next = document.documentElement.classList.contains('theme-light') ? 'dark' : 'light';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });

  function renderAll() {
    updateCounts();
    renderHousemates();
    renderForumsTab();
    renderRelations();
    renderEvents();
    renderWeeks();
    renderBriefs();
  }

  renderAll();
  syncOfficialCast(false).then(() => checkSharedRankingHash());
  loadForumDigests(false);
  loadLiveForums(false);
})();
