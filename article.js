// ============================================================
// KickOff News — Article Page v2 (async cloud storage)
// ============================================================

document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  initNav();

  // Get article slug from URL
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');
  if (!slug) { window.location.href = 'index.html'; return; }

  // Load articles from cache (cloud or local)
  await Storage.loadCache();
  const article = Storage.getBySlug(slug);
  if (!article) {
    document.querySelector('.article-content').innerHTML =
      '<div class="empty-state"><i class="fa-solid fa-newspaper"></i><h3>Article not found</h3><p><a href="index.html" style="color:var(--primary)">← Back to homepage</a></p></div>';
    return;
  }

  renderArticle(article);
  renderRelated(article);
});

function initTheme() {
  const toggle = document.getElementById('darkToggle');
  const icon   = document.getElementById('darkIcon');
  if (localStorage.getItem('kickoff_theme') === 'light') {
    document.body.classList.add('light-mode');
    icon.className = 'fa-solid fa-moon';
  }
  toggle?.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('light-mode');
    icon.className = isLight ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    localStorage.setItem('kickoff_theme', isLight ? 'light' : 'dark');
  });
}

function initNav() {
  const hamburger     = document.getElementById('hamburger');
  const mobileNav     = document.getElementById('mobileNav');
  const mobileOverlay = document.getElementById('mobileOverlay');
  const mobileClose   = document.getElementById('mobileClose');
  function openMenu()  { mobileNav?.classList.add('open'); mobileOverlay?.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeMenu() { mobileNav?.classList.remove('open'); mobileOverlay?.classList.remove('open'); document.body.style.overflow = ''; }
  hamburger?.addEventListener('click', openMenu);
  mobileClose?.addEventListener('click', closeMenu);
  mobileOverlay?.addEventListener('click', closeMenu);
}

function renderArticle(article) {
  // Hero image
  const heroImg = document.getElementById('articleHeroImg');
  if (heroImg) {
    heroImg.src = article.image || Utils.imgPlaceholder(article.category);
    heroImg.alt = article.title;
    heroImg.onerror = function() { this.src = Utils.imgPlaceholder(article.category); };
  }

  // Badge
  const badge = document.getElementById('articleBadge');
  if (badge) {
    badge.textContent = article.category;
    badge.href = `category.html?cat=${encodeURIComponent(article.category)}`;
  }

  // Title
  const titleEl = document.getElementById('articleTitleDisplay');
  if (titleEl) titleEl.textContent = article.title;

  // Page title
  document.title = `${article.title} — KickOff News`;

  // Meta
  const metaBar = document.getElementById('articleMetaBar');
  if (metaBar) {
    metaBar.innerHTML = `
      <div class="article-author">
        <div class="author-avatar">${(article.author || 'S')[0].toUpperCase()}</div>
        <span>${article.author || 'Staff'}</span>
      </div>
      <span><i class="fa-regular fa-calendar"></i> ${Utils.formatDate(article.date)}</span>
      <span><i class="fa-regular fa-clock"></i> ${Utils.timeAgo(article.createdAt || article.date)}</span>
    `;
  }

  // Content
  const contentEl = document.getElementById('articleBody');
  if (contentEl) contentEl.innerHTML = article.content || '';

  // Tags
  const tagsEl = document.getElementById('articleTags');
  if (tagsEl && article.tags?.length) {
    tagsEl.innerHTML = '<strong style="margin-right:8px;color:var(--text-secondary);">Tags:</strong>' +
      article.tags.map(t => `<a href="category.html?q=${encodeURIComponent(t)}" style="background:var(--navy-3);border:1px solid var(--border);padding:4px 12px;border-radius:20px;font-size:0.8rem;color:var(--text-secondary);transition:all 0.2s;">${t}</a>`).join('');
  }

  // Share buttons
  const shareBar = document.getElementById('shareBar');
  if (shareBar) {
    const url = window.location.href;
    const title = encodeURIComponent(article.title);
    shareBar.innerHTML = `
      <a href="https://twitter.com/intent/tweet?text=${title}&url=${encodeURIComponent(url)}" target="_blank" class="share-btn"><i class="fa-brands fa-x-twitter"></i> Post</a>
      <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" class="share-btn"><i class="fa-brands fa-facebook-f"></i> Share</a>
      <a href="https://api.whatsapp.com/send?text=${title}%20${encodeURIComponent(url)}" target="_blank" class="share-btn"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>
      <button onclick="navigator.clipboard.writeText('${url}');Utils.toast('Link copied!','success');" class="share-btn"><i class="fa-solid fa-link"></i> Copy Link</button>
    `;
  }
}

function renderRelated(article) {
  const grid = document.getElementById('relatedGrid');
  if (!grid) return;
  const related = Storage.getPublished(article.category, 4).filter(a => a.id !== article.id).slice(0, 3);
  if (!related.length) { grid.parentElement.style.display = 'none'; return; }
  grid.innerHTML = related.map(a => `
    <a href="${Utils.articleUrl(a)}" class="card">
      <div class="card-img"><img src="${a.image || Utils.imgPlaceholder(a.category)}" alt="${a.title}" loading="lazy" onerror="this.src='${Utils.imgPlaceholder(a.category)}'"><div class="card-img-overlay"></div></div>
      <div class="card-body">
        <div class="card-badge">${a.category}</div>
        <div class="card-title">${a.title}</div>
        <div class="card-meta"><i class="fa-regular fa-clock"></i> ${Utils.timeAgo(a.createdAt || a.date)}</div>
      </div>
    </a>`).join('');
}
