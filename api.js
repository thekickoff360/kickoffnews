/**
 * KickOff News — API Layer v3 (Supabase)
 * ========================================
 * Uses Supabase (PostgreSQL) for scalable cloud storage.
 * Falls back to localStorage when Supabase is not configured.
 *
 * ── SETUP ────────────────────────────────────────────────────────────────
 * 1. Go to https://supabase.com and create a FREE project
 * 2. Go to SQL Editor and run the table creation SQL (see README.md)
 * 3. Copy your Project URL and anon key from Project Settings → API
 * 4. Fill in CONFIG.supabaseUrl and CONFIG.supabaseKey below
 */

const CONFIG = {
  // ── Supabase Cloud Database ────────────────────────────────────────────
  supabaseUrl: 'https://umtjlakjcrjsyuybgwff.supabase.co',
  supabaseKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVtdGpsYWtqY3Jqc3l1eWJnd2ZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3MjE3ODcsImV4cCI6MjA5MDI5Nzc4N30.efjDtFCxoaR7I_77ME7p5eAyAdoOMyYAtGl9ONvrFZ4',

  // ── Football API ───────────────────────────────────────────────────────
  footballApiKey: '',
  footballApiBase: 'https://api.football-data.org/v4',

  // ── CMS Password ──────────────────────────────────────────────────────
  adminPassword: 'kickoff2026-admin',

  // ── Site Info ─────────────────────────────────────────────────────────
  siteName: 'KickOff News',
  siteTagline: 'Your Ultimate Football Source',

  // ── Cloudinary (image hosting — optional) ────────────────────────────
  useCloudinary: false,
  cloudName: '',
  uploadPreset: ''
};

// ============================================================
// SAMPLE DATA — shows on first load before admin posts any news
// ============================================================
const SAMPLE_ARTICLES = [
  {
    id: 'art-001', title: 'AFCON 2027: Tanzania Pulls Ahead of Kenya and Uganda With New KSh 19 Billion Stadium Project',
    slug: 'afcon-2027-tanzania-stadium', category: 'AFCON',
    image: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=800&q=80',
    excerpt: 'Tanzania has ramped up its AFCON 2027 preparations with a massive new stadium construction project worth KSh 19 billion.',
    content: '<p>Tanzania has taken a significant step in its preparations for the 2027 Africa Cup of Nations (AFCON), unveiling plans for a massive new stadium project valued at approximately KSh 19 billion.</p><p>The announcement puts Tanzania ahead of co-hosts Kenya and Uganda in terms of infrastructure development for the tournament.</p><h2>Tournament Preparation</h2><p>AFCON 2027 is set to be a landmark event in African football history. The three East African nations were awarded joint hosting rights in 2022.</p><p>Tanzania\'s new stadium will have a capacity of 60,000 spectators and is expected to be completed by late 2026.</p>',
    author: 'Sports Editor', date: '2026-03-15', status: 'published', tags: ['AFCON', 'Tanzania', 'Kenya', 'Uganda']
  },
  {
    id: 'art-002', title: 'CAF Champions League: Al Ahly Secure Vital Away Goal in Quarter-Final First Leg',
    slug: 'al-ahly-caf-champions-league', category: 'African Football',
    image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80',
    excerpt: 'Egyptian giants Al Ahly took a massive step towards another semi-final after a disciplined away performance.',
    content: '<p>Egyptian giants Al Ahly took a massive step towards yet another CAF Champions League semi-final with a disciplined 1-1 draw away from home.</p><h2>Match Highlights</h2><p>The home side started brightly, pressing high and forcing mistakes. However, Al Ahly\'s experience shone through in the second half.</p>',
    author: 'African Football Desk', date: '2026-03-15', status: 'published', tags: ['Al Ahly', 'CAF', 'African Football']
  },
  {
    id: 'art-003', title: 'Premier League: Arsenal vs Manchester City — Title Decider at the Emirates',
    slug: 'arsenal-man-city-preview', category: 'Premier League',
    image: 'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?w=800&q=80',
    excerpt: 'The mother of all Premier League showdowns as Arsenal host Manchester City in a title-defining clash.',
    content: '<p>The Premier League title race reaches a critical juncture this weekend as Arsenal host Manchester City at the Emirates Stadium.</p><p>Both clubs are level on points at the top of the table, making this a must-watch spectacle.</p><h2>Form Guide</h2><p>Arsenal arrive into this fixture on the back of five consecutive wins.</p>',
    author: 'Premier League Correspondent', date: '2026-03-14', status: 'published', tags: ['Arsenal', 'Manchester City', 'Premier League']
  },
  {
    id: 'art-004', title: 'World Cup 2026 Outlook: Which African Teams Will Make History in North America?',
    slug: 'world-cup-africa-prospects', category: 'World Cup',
    image: 'https://images.unsplash.com/photo-1606925797300-0b35e9d1794e?w=800&q=80',
    excerpt: 'With an expanded 48-team tournament, African nations have their best chance yet to reach the latter stages.',
    content: '<p>With the expanded 48-team tournament arriving in North America, African nations have their best chance yet to reach the latter stages of the FIFA World Cup.</p><p>Following Morocco\'s historic run to the semi-finals in 2022, expectations are sky-high across the continent.</p>',
    author: 'World Football Editor', date: '2026-03-14', status: 'published', tags: ['World Cup', 'African Football', 'FIFA']
  },
  {
    id: 'art-005', title: 'Bundesliga: Bayern Munich Handed Shock Home Defeat as Bayer Leverkusen Close the Gap',
    slug: 'bundesliga-bayern-leverkusen', category: 'Bundesliga',
    image: 'https://images.unsplash.com/photo-1489944440615-453fc2b6a9a9?w=800&q=80',
    excerpt: 'Bayern Munich suffered a stunning 2-0 home defeat to Bayer Leverkusen.',
    content: '<p>Bayern Munich\'s hold on the Bundesliga title has loosened after a shock 2-0 home defeat to Bayer Leverkusen.</p><p>Florian Wirtz was the man of the match, scoring a brilliant curling strike in the 67th minute.</p>',
    author: 'Bundesliga Desk', date: '2026-03-13', status: 'published', tags: ['Bayern Munich', 'Bundesliga', 'Bayer Leverkusen']
  },
  {
    id: 'art-006', title: 'LaLiga: Real Madrid Extend Lead with Convincing Win Over Atletico',
    slug: 'laliga-real-madrid-atletico', category: 'LaLiga',
    image: 'https://images.unsplash.com/photo-1580748141549-71748dbe0bdc?w=800&q=80',
    excerpt: 'Real Madrid won 3-1 to extend their lead at the top of LaLiga.',
    content: '<p>Real Madrid delivered a statement of intent, running out 3-1 winners over Atletico Madrid.</p><p>Kylian Mbappé scored twice and provided an assist as Carlo Ancelotti\'s men moved five points clear.</p>',
    author: 'LaLiga Correspondent', date: '2026-03-12', status: 'published', tags: ['Real Madrid', 'LaLiga', 'Atletico Madrid']
  }
];

// ============================================================
// CLOUD STORAGE SERVICE (Supabase REST API)
// ============================================================
const CloudStorage = {
  _baseUrl() { return `${CONFIG.supabaseUrl}/rest/v1/articles`; },
  _headers(prefer) {
    const h = {
      'apikey': CONFIG.supabaseKey,
      'Authorization': `Bearer ${CONFIG.supabaseKey}`,
      'Content-Type': 'application/json'
    };
    if (prefer) h['Prefer'] = prefer;
    return h;
  },

  _fromRow(row) {
    return {
      id: row.id, slug: row.slug, title: row.title, category: row.category,
      image: row.image, excerpt: row.excerpt, content: row.content,
      author: row.author, date: row.date, status: row.status || 'draft',
      tags: row.tags || [], createdAt: row.created_at, updatedAt: row.updated_at
    };
  },

  _toRow(a) {
    return {
      id: a.id, slug: a.slug, title: a.title, category: a.category,
      image: a.image || null, excerpt: a.excerpt || null, content: a.content || null,
      author: a.author || null, date: a.date, status: a.status || 'draft',
      tags: a.tags || [], created_at: a.createdAt || new Date().toISOString(),
      updated_at: a.updatedAt || null
    };
  },

  async getAll() {
    try {
      const res = await fetch(`${this._baseUrl()}?select=*&order=created_at.desc`, {
        headers: this._headers(), cache: 'no-store'
      });
      if (!res.ok) throw new Error('Supabase fetch failed: ' + res.status);
      return (await res.json()).map(r => this._fromRow(r));
    } catch (e) {
      console.error('CloudStorage.getAll:', e);
      return [];
    }
  },

  async create(article) {
    const res = await fetch(this._baseUrl(), {
      method: 'POST',
      headers: this._headers('return=minimal'),
      body: JSON.stringify(this._toRow(article))
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error('Supabase insert failed: ' + res.status + ' ' + err);
    }
  },

  async update(id, data) {
    const updates = {};
    for (const [k, v] of Object.entries(data)) {
      if (k === 'createdAt') updates.created_at = v;
      else if (k === 'updatedAt') updates.updated_at = v;
      else updates[k] = v;
    }
    updates.updated_at = new Date().toISOString();
    const res = await fetch(`${this._baseUrl()}?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: this._headers('return=minimal'),
      body: JSON.stringify(updates)
    });
    if (!res.ok) throw new Error('Supabase update failed: ' + res.status);
  },

  async delete(id) {
    const res = await fetch(`${this._baseUrl()}?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE', headers: this._headers()
    });
    if (!res.ok) throw new Error('Supabase delete failed: ' + res.status);
  },

  async save(articles) {
    const rows = articles.map(a => this._toRow(a));
    const res = await fetch(this._baseUrl(), {
      method: 'POST',
      headers: this._headers('resolution=merge-duplicates,return=minimal'),
      body: JSON.stringify(rows)
    });
    if (!res.ok) throw new Error('Supabase bulk save failed: ' + res.status);
  }
};

// ============================================================
// LOCAL STORAGE SERVICE (fallback + backup)
// ============================================================
const LocalStorage = {
  KEY: 'kickoff_articles',
  init() {
    if (!localStorage.getItem(this.KEY)) {
      localStorage.setItem(this.KEY, JSON.stringify(SAMPLE_ARTICLES));
    }
  },
  getAll() {
    this.init();
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; }
    catch { return []; }
  },
  save(articles) {
    localStorage.setItem(this.KEY, JSON.stringify(articles));
  }
};

// ============================================================
// UNIFIED STORAGE — switches between cloud and local automatically
// ============================================================
const Storage = {
  _useCloud() { return !!(CONFIG.supabaseUrl && CONFIG.supabaseKey); },

  async getAllAsync() {
    if (this._useCloud()) return CloudStorage.getAll();
    return LocalStorage.getAll();
  },

  getAll() { return this._cache || LocalStorage.getAll(); },
  _cache: null,

  async loadCache() {
    let articles = await this.getAllAsync();
    if (this._useCloud() && (!articles || articles.length === 0)) {
      const localArticles = LocalStorage.getAll();
      if (localArticles && localArticles.length > 0) {
        console.log('Migrating local articles to Supabase...');
        try { await CloudStorage.save(localArticles); articles = localArticles; }
        catch (e) { console.error('Migration failed:', e); }
      }
    }
    this._cache = articles;
    return this._cache;
  },

  getById(id) { return this.getAll().find(a => a.id === id) || null; },
  getBySlug(slug) { return this.getAll().find(a => a.slug === slug) || null; },

  getPublished(category = null, limit = null) {
    let articles = this.getAll().filter(a => a.status === 'published');
    if (category) articles = articles.filter(a => a.category === category);
    articles.sort((a, b) => new Date(b.date) - new Date(a.date));
    if (limit) articles = articles.slice(0, limit);
    return articles;
  },

  async create(article) {
    const newArticle = {
      ...article,
      id: 'art-' + Date.now(),
      slug: this._slugify(article.title) + '-' + Date.now(),
      date: article.date || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };
    if (this._useCloud()) await CloudStorage.create(newArticle);
    const articles = this._cache ? [...this._cache] : [];
    articles.unshift(newArticle);
    LocalStorage.save(articles);
    this._cache = articles;
    return newArticle;
  },

  async update(id, data) {
    if (this._useCloud()) await CloudStorage.update(id, data);
    const articles = this._cache ? [...this._cache] : LocalStorage.getAll();
    const idx = articles.findIndex(a => a.id === id);
    if (idx === -1) return null;
    articles[idx] = { ...articles[idx], ...data, updatedAt: new Date().toISOString() };
    LocalStorage.save(articles);
    this._cache = articles;
    return articles[idx];
  },

  async delete(id) {
    if (this._useCloud()) await CloudStorage.delete(id);
    const articles = (this._cache || LocalStorage.getAll()).filter(a => a.id !== id);
    LocalStorage.save(articles);
    this._cache = articles;
  },

  search(query) {
    if (!query) return this.getPublished();
    const q = query.toLowerCase();
    return this.getPublished().filter(a =>
      a.title.toLowerCase().includes(q) ||
      (a.excerpt || '').toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      (a.tags || []).some(t => t.toLowerCase().includes(q))
    );
  },

  _slugify(str) {
    return str.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').slice(0, 60);
  }
};

// ============================================================
// FOOTBALL DATA API — Livescores + EPL Table
// ============================================================
const FootballAPI = {
  _h() { return { 'X-Auth-Token': CONFIG.footballApiKey }; },
  _url(path) { return CONFIG.footballApiBase + path; },

  async getEPLTable() {
    if (!CONFIG.footballApiKey) return this._mockTable();
    try {
      const res = await fetch(this._url('/competitions/PL/standings'), { headers: this._h() });
      if (!res.ok) throw new Error('API error ' + res.status);
      const data = await res.json();
      return data.standings?.[0]?.table || [];
    } catch (e) { console.warn('FootballAPI.getEPLTable:', e.message); return this._mockTable(); }
  },

  async getTodayMatches() {
    if (!CONFIG.footballApiKey) return this._mockMatches();
    try {
      const today = new Date().toISOString().split('T')[0];
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      const res = await fetch(this._url(`/matches?dateFrom=${today}&dateTo=${tomorrow}`), { headers: this._h() });
      if (!res.ok) throw new Error('API error ' + res.status);
      return (await res.json()).matches || [];
    } catch (e) { console.warn('FootballAPI.getTodayMatches:', e.message); return this._mockMatches(); }
  },

  async getLiveMatches() {
    if (!CONFIG.footballApiKey) return [];
    try {
      const res = await fetch(this._url('/matches?status=LIVE'), { headers: this._h() });
      if (!res.ok) throw new Error('API error ' + res.status);
      return (await res.json()).matches || [];
    } catch (e) { console.warn('FootballAPI.getLiveMatches:', e.message); return []; }
  },

  async getEPLMatches() {
    if (!CONFIG.footballApiKey) return this._mockMatches();
    try {
      const res = await fetch(this._url('/competitions/PL/matches?status=SCHEDULED,LIVE,IN_PLAY,PAUSED,FINISHED&limit=10'), { headers: this._h() });
      if (!res.ok) throw new Error('API error ' + res.status);
      return ((await res.json()).matches || []).slice(0, 10);
    } catch (e) { console.warn('FootballAPI.getEPLMatches:', e.message); return this._mockMatches(); }
  },

  _mockTable() {
    return [
      { position: 1, team: { name: 'Liverpool', crest: 'https://crests.football-data.org/64.png' }, playedGames: 29, won: 20, draw: 7, lost: 2, goalsFor: 65, goalsAgainst: 28, goalDifference: 37, points: 67 },
      { position: 2, team: { name: 'Arsenal', crest: 'https://crests.football-data.org/57.png' }, playedGames: 29, won: 19, draw: 5, lost: 5, goalsFor: 61, goalsAgainst: 30, goalDifference: 31, points: 62 },
      { position: 3, team: { name: 'Manchester City', crest: 'https://crests.football-data.org/65.png' }, playedGames: 29, won: 18, draw: 5, lost: 6, goalsFor: 59, goalsAgainst: 34, goalDifference: 25, points: 59 },
      { position: 4, team: { name: 'Chelsea', crest: 'https://crests.football-data.org/61.png' }, playedGames: 29, won: 17, draw: 6, lost: 6, goalsFor: 55, goalsAgainst: 38, goalDifference: 17, points: 57 },
      { position: 5, team: { name: 'Aston Villa', crest: 'https://crests.football-data.org/58.png' }, playedGames: 29, won: 15, draw: 5, lost: 9, goalsFor: 58, goalsAgainst: 45, goalDifference: 13, points: 50 },
      { position: 6, team: { name: 'Tottenham', crest: 'https://crests.football-data.org/73.png' }, playedGames: 29, won: 13, draw: 4, lost: 12, goalsFor: 51, goalsAgainst: 52, goalDifference: -1, points: 43 },
      { position: 7, team: { name: 'Newcastle', crest: 'https://crests.football-data.org/67.png' }, playedGames: 29, won: 12, draw: 7, lost: 10, goalsFor: 49, goalsAgainst: 44, goalDifference: 5, points: 43 },
      { position: 8, team: { name: 'Man United', crest: 'https://crests.football-data.org/66.png' }, playedGames: 29, won: 12, draw: 4, lost: 13, goalsFor: 38, goalsAgainst: 47, goalDifference: -9, points: 40 },
      { position: 9, team: { name: 'West Ham', crest: 'https://crests.football-data.org/563.png' }, playedGames: 29, won: 10, draw: 7, lost: 12, goalsFor: 40, goalsAgainst: 52, goalDifference: -12, points: 37 },
      { position: 10, team: { name: 'Brighton', crest: 'https://crests.football-data.org/397.png' }, playedGames: 29, won: 10, draw: 7, lost: 12, goalsFor: 46, goalsAgainst: 52, goalDifference: -6, points: 37 }
    ];
  },

  _mockMatches() {
    return [
      { id: 1, competition: { name: 'Premier League', emblem: 'https://crests.football-data.org/PL.png' }, homeTeam: { name: 'Arsenal', crest: 'https://crests.football-data.org/57.png' }, awayTeam: { name: 'Liverpool', crest: 'https://crests.football-data.org/64.png' }, score: { fullTime: { home: null, away: null }, halfTime: { home: null, away: null } }, status: 'SCHEDULED', utcDate: new Date(Date.now() + 7200000).toISOString() },
      { id: 2, competition: { name: 'Premier League', emblem: 'https://crests.football-data.org/PL.png' }, homeTeam: { name: 'Man City', crest: 'https://crests.football-data.org/65.png' }, awayTeam: { name: 'Chelsea', crest: 'https://crests.football-data.org/61.png' }, score: { fullTime: { home: null, away: null }, halfTime: { home: null, away: null } }, status: 'SCHEDULED', utcDate: new Date(Date.now() + 14400000).toISOString() },
      { id: 3, competition: { name: 'LaLiga', emblem: 'https://crests.football-data.org/PD.png' }, homeTeam: { name: 'Real Madrid', crest: 'https://crests.football-data.org/86.png' }, awayTeam: { name: 'Barcelona', crest: 'https://crests.football-data.org/81.png' }, score: { fullTime: { home: 2, away: 1 }, halfTime: { home: 1, away: 1 } }, status: 'FINISHED', utcDate: new Date(Date.now() - 7200000).toISOString() }
    ];
  }
};

// ============================================================
// IMAGE UPLOAD SERVICE
// ============================================================
const ImageUpload = {
  async upload(file) {
    if (CONFIG.useCloudinary && CONFIG.cloudName && CONFIG.uploadPreset) return this._uploadCloudinary(file);
    return this._toDataUrl(file);
  },
  _uploadCloudinary(file) {
    return new Promise((resolve, reject) => {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('upload_preset', CONFIG.uploadPreset);
      fetch(`https://api.cloudinary.com/v1_1/${CONFIG.cloudName}/image/upload`, { method: 'POST', body: fd })
        .then(r => r.json()).then(data => resolve(data.secure_url)).catch(reject);
    });
  },
  _toDataUrl(file) {
    return new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result);
      reader.readAsDataURL(file);
    });
  }
};

// ============================================================
// AUTH SERVICE
// ============================================================
const Auth = {
  KEY: 'kickoff_admin_session',
  login(pw) {
    if (pw === CONFIG.adminPassword) { sessionStorage.setItem(this.KEY, 'true'); return true; }
    return false;
  },
  logout() { sessionStorage.removeItem(this.KEY); },
  isLoggedIn() { return sessionStorage.getItem(this.KEY) === 'true'; },
  requireLogin() { if (!this.isLoggedIn()) window.location.href = 'index.html'; }
};

// ============================================================
// UTILITIES
// ============================================================
const Utils = {
  formatDate(d) {
    if (!d) return '';
    const dt = new Date(d + 'T00:00:00');
    return dt.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
  },
  timeAgo(timestampStr) {
    if (!timestampStr) return '';
    const now = Date.now();
    let then;
    if (timestampStr.length === 10) {
      const parts = timestampStr.split('-');
      then = new Date(parts[0], parts[1] - 1, parts[2]).getTime();
    } else {
      then = new Date(timestampStr).getTime();
    }
    const diff = Math.floor((now - then) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
    if (diff < 604800) return Math.floor(diff / 86400) + 'd ago';
    return Utils.formatDate(timestampStr.split('T')[0]);
  },
  formatMatchTime(utcDate) {
    const d = new Date(utcDate);
    return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Nairobi' });
  },
  formatMatchDate(utcDate) {
    const d = new Date(utcDate);
    const today = new Date(); const tmrw = new Date(Date.now() + 86400000);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === tmrw.toDateString()) return 'Tomorrow';
    return d.toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric' });
  },
  articleUrl(a) { return `article.html?slug=${a.slug}`; },
  categoryUrl(cat) { return `category.html?cat=${encodeURIComponent(cat)}`; },
  imgPlaceholder(cat) {
    const c = {
      'Premier League': '37003c', 'LaLiga': 'ef8b2c', 'Bundesliga': 'd20515',
      'AFCON': '009f4d', 'African Football': '006400', 'Champions League': '001f5b',
      'World Cup': '1a237e', 'Serie A': '0d47a1', 'Transfer News': 'e65100', 'default': '0a0f1e'
    }[cat] || '0a0f1e';
    return `https://placehold.co/800x450/${c}/ffffff?text=${encodeURIComponent(cat || 'News')}`;
  },
  toast(msg, type = 'info') {
    const c = document.querySelector('.toast-container') || (() => {
      const el = document.createElement('div'); el.className = 'toast-container'; document.body.appendChild(el); return el;
    })();
    const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
    const t = document.createElement('div'); t.className = `toast ${type}`;
    t.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${msg}</span>`;
    c.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(16px)'; t.style.transition = 'all 0.3s'; setTimeout(() => t.remove(), 300); }, 3500);
  }
};
