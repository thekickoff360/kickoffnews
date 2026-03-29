// ============================================================
// KickOff News — Livescores + EPL Table (livescore.js)
// ============================================================

const LivescoreUI = {
  REFRESH_INTERVAL: 60000, // refresh every 60 seconds
  _timer: null,

  // ---- MATCH STATUS DISPLAY ----
  statusLabel(match) {
    const s = match.status;
    if (s === 'LIVE' || s === 'IN_PLAY' || s === 'PAUSED') return `<span class="ls-live"><span class="live-dot"></span>LIVE</span>`;
    if (s === 'FINISHED') return `<span class="ls-ft">FT</span>`;
    if (s === 'HALFTIME') return `<span class="ls-ht">HT</span>`;
    if (s === 'SCHEDULED' || s === 'TIMED') {
      return `<span class="ls-time">${Utils.formatMatchTime(match.utcDate)}</span>`;
    }
    if (s === 'POSTPONED') return `<span class="ls-post">PPD</span>`;
    return `<span class="ls-time">—</span>`;
  },

  scoreDisplay(match) {
    const s = match.score;
    const isLive = ['LIVE','IN_PLAY','PAUSED','HALFTIME','FINISHED'].includes(match.status);
    if (isLive && s?.fullTime) {
      const h = s.fullTime.home !== null ? s.fullTime.home : (s.halfTime?.home ?? '0');
      const a = s.fullTime.away !== null ? s.fullTime.away : (s.halfTime?.away ?? '0');
      return `${h} - ${a}`;
    }
    return 'vs';
  },

  // ---- RENDER MATCHES LIST ----
  renderMatches(matches, container, compact = false) {
    if (!container) return;
    if (!matches.length) {
      container.innerHTML = `<div style="text-align:center;padding:24px;color:var(--text-muted);font-size:0.875rem;"><i class="fa-solid fa-futbol" style="margin-right:6px;opacity:0.4;"></i>No matches today</div>`;
      return;
    }

    // Group by competition
    const grouped = {};
    matches.forEach(m => {
      const comp = m.competition?.name || 'Other';
      if (!grouped[comp]) grouped[comp] = { emblem: m.competition?.emblem, matches: [] };
      grouped[comp].matches.push(m);
    });

    container.innerHTML = Object.entries(grouped).map(([comp, data]) => `
      <div class="ls-competition">
        <div class="ls-comp-header">
          <img src="${data.emblem||''}" alt="${comp}" class="ls-comp-logo" onerror="this.style.display='none'">
          <span>${comp}</span>
        </div>
        ${data.matches.map(m => this.renderMatchCard(m, compact)).join('')}
      </div>`).join('');
  },

  renderMatchCard(match, compact = false) {
    const isLive = ['LIVE','IN_PLAY','PAUSED'].includes(match.status);
    const isFinished = match.status === 'FINISHED';
    const score = this.scoreDisplay(match);
    const status = this.statusLabel(match);
    const dateLabel = Utils.formatMatchDate(match.utcDate);

    return `
      <div class="ls-match ${isLive ? 'ls-match-live' : ''} ${isFinished ? 'ls-match-finished' : ''}">
        <div class="ls-teams">
          <div class="ls-team">
            <img src="${match.homeTeam?.crest||''}" alt="${match.homeTeam?.name||'Home'}" class="ls-crest" onerror="this.style.display='none'">
            <span class="ls-team-name">${match.homeTeam?.shortName || match.homeTeam?.name || 'Home'}</span>
          </div>
          <div class="ls-score-block">
            <div class="ls-score ${isLive?'ls-score-live':''}">${score}</div>
            <div class="ls-status">${status}</div>
          </div>
          <div class="ls-team ls-team-away">
            <span class="ls-team-name">${match.awayTeam?.shortName || match.awayTeam?.name || 'Away'}</span>
            <img src="${match.awayTeam?.crest||''}" alt="${match.awayTeam?.name||'Away'}" class="ls-crest" onerror="this.style.display='none'">
          </div>
        </div>
        ${!compact ? `<div class="ls-match-date">${dateLabel}</div>` : ''}
      </div>`;
  },

  // ---- RENDER EPL TABLE ----
  renderEPLTable(table, container) {
    if (!container || !table.length) return;

    container.innerHTML = `
      <div class="epl-table-wrap">
        <div class="epl-table-header">
          <span class="epl-pos">#</span>
          <span class="epl-club">Club</span>
          <span class="epl-stat">P</span>
          <span class="epl-stat">W</span>
          <span class="epl-stat">D</span>
          <span class="epl-stat">L</span>
          <span class="epl-stat epl-hide-sm">GF</span>
          <span class="epl-stat epl-hide-sm">GA</span>
          <span class="epl-stat epl-hide-sm">GD</span>
          <span class="epl-stat epl-pts">Pts</span>
        </div>
        ${table.map((row, i) => `
          <div class="epl-row ${this._rowClass(row.position)}">
            <span class="epl-pos">${row.position}</span>
            <span class="epl-club">
              <img src="${row.team?.crest||''}" alt="${row.team?.name}" class="epl-crest" onerror="this.style.display='none'">
              <span class="epl-club-name">${row.team?.shortName || row.team?.name}</span>
            </span>
            <span class="epl-stat">${row.playedGames}</span>
            <span class="epl-stat">${row.won}</span>
            <span class="epl-stat">${row.draw}</span>
            <span class="epl-stat">${row.lost}</span>
            <span class="epl-stat epl-hide-sm">${row.goalsFor}</span>
            <span class="epl-stat epl-hide-sm">${row.goalsAgainst}</span>
            <span class="epl-stat epl-hide-sm">${row.goalDifference > 0 ? '+' : ''}${row.goalDifference}</span>
            <span class="epl-stat epl-pts"><strong>${row.points}</strong></span>
          </div>`).join('')}
        <div class="epl-legend">
          <span class="epl-dot ucl"></span> Champions League
          <span class="epl-dot uel" style="margin-left:12px;"></span> Europa League
          <span class="epl-dot rel" style="margin-left:12px;"></span> Relegation
        </div>
      </div>`;
  },

  _rowClass(pos) {
    if (pos <= 4) return 'epl-ucl';
    if (pos === 5) return 'epl-uel';
    if (pos >= 18) return 'epl-rel';
    return '';
  },

  // ---- AUTO-REFRESH ----
  startAutoRefresh(callback) {
    this.stopAutoRefresh();
    this._timer = setInterval(callback, this.REFRESH_INTERVAL);
  },
  stopAutoRefresh() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
  }
};
