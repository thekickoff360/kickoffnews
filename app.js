// ============================================================
// KickOff News — Homepage Logic (app.js) v2
// Supports async cloud storage + livescore widgets
// ============================================================

document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  initNav();
  initSearch();
  await loadHomepage();
});

// ================= THEME =================
function initTheme() {
  const toggle = document.getElementById('darkToggle');
  const icon   = document.getElementById('darkIcon');
  const saved  = localStorage.getItem('kickoff_theme');
  if (saved === 'light') { document.body.classList.add('light-mode'); icon.className = 'fa-solid fa-moon'; }
  toggle?.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('light-mode');
    icon.className = isLight ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    localStorage.setItem('kickoff_theme', isLight ? 'light' : 'dark');
  });
}

// ================= NAVIGATION =================
function initNav() {
  const hamburger    = document.getElementById('hamburger');
  const mobileNav    = document.getElementById('mobileNav');
  const mobileOverlay = document.getElementById('mobileOverlay');
  const mobileClose  = document.getElementById('mobileClose');
  function openMenu() { mobileNav?.classList.add('open'); mobileOverlay?.classList.add('open'); document.body.style.overflow='hidden'; }
  function closeMenu() { mobileNav?.classList.remove('open'); mobileOverlay?.classList.remove('open'); document.body.style.overflow=''; }
  hamburger?.addEventListener('click', openMenu);
  mobileClose?.addEventListener('click', closeMenu);
  mobileOverlay?.addEventListener('click', closeMenu);
}

// ================= SEARCH =================
function initSearch() {
  const overlay  = document.getElementById('searchOverlay');
  const input    = document.getElementById('searchInput');
  const openBtn  = document.getElementById('searchBtn');
  const closeBtn = document.getElementById('searchClose');
  openBtn?.addEventListener('click', () => { overlay?.classList.add('open'); input?.focus(); });
  closeBtn?.addEventListener('click', closeSearch);
  overlay?.addEventListener('click', e => { if(e.target===overlay) closeSearch(); });
  document.addEventListener('keydown', e => { if(e.key==='Escape') closeSearch(); });
  input?.addEventListener('keydown', e => {
    if(e.key==='Enter'&&input.value.trim()) window.location.href=`category.html?q=${encodeURIComponent(input.value.trim())}`;
  });
  function closeSearch(){ overlay?.classList.remove('open'); if(input) input.value=''; }
}

// ================= HOMEPAGE CONTENT =================
async function loadHomepage() {
  // Load articles (async — supports both cloud and local)
  const articles = await Storage.loadCache();

  // Ticker
  buildTicker(articles.filter(a=>a.status==='published'));

  // Hero + side stories
  const published = articles.filter(a=>a.status==='published').sort((a,b)=>new Date(b.date)-new Date(a.date));
  if(published.length>0) {
    buildHero(published[0]);
    buildSideStories(published.slice(1,5));
  } else {
    document.getElementById('heroSlot').innerHTML='<div class="empty-state"><i class="fa-solid fa-newspaper"></i><h3>No articles yet</h3></div>';
    document.getElementById('sideStories').innerHTML='';
  }

  // Latest news grid
  buildLatestGrid(published);

  // Category tabs
  document.querySelectorAll('#catTabs .cat-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#catTabs .cat-tab').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.cat;
      buildLatestGrid(cat ? published.filter(a=>a.category===cat) : published);
    });
  });

  // African football
  const african = published.filter(a=>['AFCON','African Football'].includes(a.category)).slice(0,3);
  const africanGrid = document.getElementById('africanGrid');
  if(african.length && africanGrid) { africanGrid.innerHTML = african.map(a=>buildCardHTML(a)).join(''); }
  else if(africanGrid) { africanGrid.parentElement.parentElement.remove(); }

  // World football
  const world = published.filter(a=>['Champions League','World Cup','Europa League','Serie A'].includes(a.category)).slice(0,4);
  const worldGrid = document.getElementById('worldGrid');
  if(world.length && worldGrid) {
    worldGrid.innerHTML = world.map(a=>`
      <a href="${Utils.articleUrl(a)}" class="card-h">
        <div class="card-h-img" style="width:140px;min-width:140px;"><img src="${a.image||Utils.imgPlaceholder(a.category)}" alt="${a.title}" onerror="this.src='${Utils.imgPlaceholder(a.category)}'"></div>
        <div class="card-h-body"><div class="card-badge">${a.category}</div><div class="card-h-title" style="font-size:1rem;">${a.title}</div><div class="card-meta"><i class="fa-regular fa-clock"></i> ${Utils.timeAgo(a.createdAt || a.date)}</div></div>
      </a>`).join('');
  } else if(worldGrid) { worldGrid.parentElement.parentElement.remove(); }
}

// ================= BUILDERS =================
function buildTicker(articles) {
  const tc = document.getElementById('tickerContent');
  if(!tc) return;
  if(!articles.length){ tc.parentElement.style.display='none'; return; }
  const items = [...articles.slice(0,8), ...articles.slice(0,8)];
  tc.innerHTML = items.map(a=>`<a href="${Utils.articleUrl(a)}" style="color:#000"><span class="ticker-dot">●</span> ${a.title}</a>`).join('');
}

function buildHero(article) {
  const slot = document.getElementById('heroSlot');
  if(!slot||!article) return;
  slot.innerHTML=`
    <a href="${Utils.articleUrl(article)}" class="hero" style="display:block;border-radius:var(--radius-lg);overflow:hidden;">
      <img class="hero-img" src="${article.image||Utils.imgPlaceholder(article.category)}" alt="${article.title}" onerror="this.src='${Utils.imgPlaceholder(article.category)}'">
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <div class="hero-badge">${article.category}</div>
        <h1 class="hero-title">${article.title}</h1>
        <div class="hero-meta"><span><i class="fa-regular fa-clock"></i> ${Utils.timeAgo(article.createdAt || article.date)}</span><span><i class="fa-regular fa-user"></i> ${article.author||'Staff'}</span></div>
      </div>
    </a>`;
}

function buildSideStories(articles) {
  const side = document.getElementById('sideStories');
  if(!side) return;
  if(!articles.length){ side.innerHTML=''; return; }
  side.innerHTML = articles.map(a=>`
    <a href="${Utils.articleUrl(a)}" class="card-h" style="flex:1;min-height:100px;">
      <div class="card-h-img"><img src="${a.image||Utils.imgPlaceholder(a.category)}" alt="${a.title}" onerror="this.src='${Utils.imgPlaceholder(a.category)}'"></div>
      <div class="card-h-body"><div class="card-badge">${a.category}</div><div class="card-h-title">${a.title}</div><div class="card-meta">${Utils.timeAgo(a.createdAt || a.date)}</div></div>
    </a>`).join('');
}

function buildLatestGrid(articles) {
  const grid = document.getElementById('latestGrid');
  if(!grid) return;
  if(!articles.length){ grid.innerHTML='<div class="empty-state" style="grid-column:1/-1"><i class="fa-solid fa-newspaper"></i><h3>No articles found</h3></div>'; return; }
  grid.innerHTML = articles.slice(0,9).map(a=>buildCardHTML(a)).join('');
}

function buildCardHTML(a) {
  return `
  <a href="${Utils.articleUrl(a)}" class="card">
    <div class="card-img"><img src="${a.image||Utils.imgPlaceholder(a.category)}" alt="${a.title}" loading="lazy" onerror="this.src='${Utils.imgPlaceholder(a.category)}'"><div class="card-img-overlay"></div></div>
    <div class="card-body">
      <div class="card-badge">${a.category}</div>
      <div class="card-title">${a.title}</div>
      <div class="card-meta"><i class="fa-regular fa-clock"></i> ${Utils.timeAgo(a.createdAt || a.date)} <span style="color:var(--border)">•</span> <i class="fa-regular fa-user"></i> ${a.author||'Staff'}</div>
    </div>
  </a>`;
}
