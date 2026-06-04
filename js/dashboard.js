/* BlueGoldInc — dashboard client (talks to the PHP backend in /api).
   Real accounts via email OTP, server-validated captcha mining, persistent
   balances, global 210,000,000 mining cap, live supply + leaderboard.
   Requires the site to be served by the PHP backend (won't work from file://). */

(function () {
  'use strict';

  const API = 'api/';
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => Math.floor(n).toLocaleString('en-US');

  const el = {
    balance: $('balance'), bar: $('progressBar'), supplyPct: $('supplyPct'),
    minedTotal: $('minedTotal'), remaining: $('remaining'), capBanner: $('capBanner'),
    progress: document.querySelector('.progress'),
    levelLabel: $('levelLabel'), reward: $('rewardLabel'),
    capImage: $('capImage'), capImg: $('capImg'), refresh: $('capRefresh'),
    form: $('capForm'), input: $('capInput'), mineBtn: $('mineBtn'), msg: $('capMsg'),
    statSolves: $('statSolves'), statLevel: $('statLevel'), histList: $('histList'),
    accountBar: $('accountBar'), acctName: $('acctName'), acctType: $('acctType'),
    acctAvatar: $('acctAvatar'), logout: $('logoutBtn'), lbBody: $('lbBody'),
    overlay: $('authOverlay'),
    otpEmail: $('otpEmail'), otpSend: $('otpSend'), otpStep2: $('otpStep2'),
    otpCodeNote: $('otpCodeNote'), otpCode: $('otpCode'), otpVerify: $('otpVerify'), otpErr: $('otpErr'),
  };
  if (!el.form || !el.overlay) return;

  let me = null;

  // ---------- API helper ----------
  async function api(path, method, body) {
    const opt = { method: method || 'GET', credentials: 'include', headers: {} };
    if (body) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
    let res, data = {};
    try { res = await fetch(API + path, opt); } catch (e) { return { ok: false, net: true, status: 0, data: {} }; }
    try { data = await res.json(); } catch (e) { data = {}; }
    return { ok: res.ok, status: res.status, data };
  }

  function levelId(solves) { return solves < 3 ? 1 : solves < 6 ? 2 : 3; }
  function maskEmail(email) {
    const p = email.split('@'); const n = p[0] || '';
    return n.slice(0, Math.min(2, n.length)) + '*'.repeat(Math.max(2, n.length - 2)) + '@' + (p[1] || '');
  }
  function setMsg(text, kind) { el.msg.textContent = text; el.msg.className = 'cap-msg' + (kind ? ' ' + kind : ''); }

  // ---------- rendering ----------
  function renderUser() {
    const bal = me ? me.balance : 0;
    el.balance.innerHTML = fmt(bal) + ' <span>$BEGICOIN</span>';
    el.statSolves.textContent = String(me ? me.solves : 0);
    el.statLevel.textContent = String(levelId(me ? me.solves : 0));
  }

  function renderHistory() {
    const h = (me && me.history) || [];
    if (!h.length) { el.histList.innerHTML = '<li class="hist-empty">No claims yet — solve a CAPTCHA to start mining.</li>'; return; }
    el.histList.innerHTML = h.map((x) => {
      const time = new Date(x.t * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return `<li class="hist-item"><span class="hist-amt">+${fmt(x.a)} $BEGICOIN</span><span class="hist-meta">Level ${x.level} · ${time}</span></li>`;
    }).join('');
  }

  function renderSupply(s) {
    const pct = Math.min(100, s.pct || 0);
    el.bar.style.width = pct + '%';
    el.supplyPct.textContent = (pct > 0 && pct < 100 ? pct.toFixed(3) : Math.round(pct)) + '%';
    el.minedTotal.textContent = fmt(s.mined);
    el.remaining.textContent = fmt(s.remaining);
    if (el.progress) el.progress.setAttribute('aria-valuenow', String(s.mined));
    const full = s.remaining <= 0;
    el.capBanner.hidden = !full;
    el.input.disabled = full; el.mineBtn.disabled = full;
    if (full) setMsg('🏁 All 210,000,000 mineable $BEGICOIN have been claimed. Mining is closed.', 'ok');
  }

  function renderLeaderboard(rows) {
    const myMask = me ? maskEmail(me.email) : null;
    el.lbBody.innerHTML = (rows || []).map((a, i) => {
      const mine = myMask && a.name === myMask;
      const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i + 1);
      return `<tr class="${mine ? 'is-me' : ''}">
        <td>${medal}</td>
        <td class="lb-name">${a.name}${mine ? ' <span class="you">you</span>' : ''}</td>
        <td><span class="badge badge--otp">OTP</span></td>
        <td class="num">${fmt(a.balance)}</td>
        <td class="num">${a.solves}</td>
      </tr>`;
    }).join('') || '<tr><td colspan="5" style="color:var(--text-faint)">No miners yet — be the first.</td></tr>';
  }

  // ---------- data loaders ----------
  async function refreshMe() {
    const r = await api('me.php');
    if (r.ok && r.data.ok) { me = r.data.user; renderUser(); renderHistory(); }
    return r;
  }
  async function refreshStats() { const r = await api('stats.php'); if (r.data && r.data.ok) renderSupply(r.data); }
  async function refreshLeaderboard() { const r = await api('leaderboard.php'); if (r.data && r.data.ok) renderLeaderboard(r.data.rows); }

  // ---------- captcha ----------
  async function loadCaptcha() {
    const r = await api('captcha.php');
    if (r.status === 401) { logoutUI(); return; }
    if (!r.data || !r.data.ok) { setMsg('Could not load a challenge. Try ↻', 'err'); return; }
    if (r.data.capped) { el.capBanner.hidden = false; el.input.disabled = true; el.mineBtn.disabled = true; return; }
    el.capImg.src = r.data.image;
    el.levelLabel.textContent = 'Level ' + r.data.level + ' · ' + r.data.label;
    el.reward.textContent = '+' + fmt(r.data.reward) + ' $BEGICOIN';
    el.input.value = '';
    el.input.focus();
  }

  async function submitClaim(e) {
    e.preventDefault();
    const answer = el.input.value.trim();
    if (!answer) return;
    el.mineBtn.disabled = true;
    const r = await api('claim.php', 'POST', { answer });
    el.mineBtn.disabled = false;
    if (r.status === 401) { logoutUI(); return; }
    if (!r.data || !r.data.ok) {
      const err = (r.data && r.data.error) || 'error';
      if (err === 'no_challenge') { setMsg('Challenge expired — here\'s a new one.', 'err'); loadCaptcha(); }
      else if (err === 'empty') { /* ignore */ }
      else setMsg(err === 'Slow down a moment.' ? err : 'Try again.', 'err');
      return;
    }
    if (r.data.correct === false) {
      setMsg('✗ Wrong code — new challenge generated.', 'err');
      el.capImage.classList.remove('shake'); void el.capImage.offsetWidth; el.capImage.classList.add('shake');
      loadCaptcha();
      return;
    }
    // correct
    if (me) { me.balance = r.data.balance; me.solves = r.data.solves; }
    renderUser();
    setMsg('✓ Mined +' + fmt(r.data.reward) + ' $BEGICOIN!', 'ok');
    renderSupply({ mined: r.data.mined, remaining: r.data.remaining, pct: r.data.mined / r.data.cap * 100 });
    refreshMe();          // refresh history
    refreshLeaderboard();
    if (r.data.capped) { el.input.disabled = true; el.mineBtn.disabled = true; }
    else loadCaptcha();
  }

  // ---------- auth ----------
  function showOverlay() { el.overlay.classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
  function enterApp(user) {
    me = user;
    el.overlay.classList.add('hidden');
    document.body.style.overflow = '';
    el.accountBar.hidden = false;
    el.acctName.textContent = user.email;
    el.acctType.textContent = 'Email OTP';
    el.acctAvatar.textContent = '✉';
    renderUser(); renderHistory();
    refreshStats(); refreshLeaderboard();
    loadCaptcha();
  }
  function logoutUI() {
    me = null; el.accountBar.hidden = true; showOverlay();
  }

  async function sendOtp() {
    const email = (el.otpEmail.value || '').trim();
    el.otpErr.textContent = '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { el.otpErr.textContent = 'Enter a valid email address.'; return; }
    el.otpSend.disabled = true; el.otpSend.textContent = 'Sending…';
    const r = await api('request-otp.php', 'POST', { email });
    el.otpSend.disabled = false; el.otpSend.textContent = 'Send code';
    if (r.net) { el.otpErr.textContent = 'Backend not reachable — is /api deployed on this server?'; return; }
    if (!r.data.ok) { el.otpErr.textContent = r.data.error || 'Could not send code.'; return; }
    el.otpStep2.hidden = false;
    el.otpCodeNote.textContent = 'We emailed a 6-digit code to ' + email + '.';
    el.otpCode.focus();
  }
  async function verifyOtp() {
    const email = (el.otpEmail.value || '').trim();
    const code = (el.otpCode.value || '').trim();
    el.otpErr.textContent = '';
    if (!/^\d{4,8}$/.test(code)) { el.otpErr.textContent = 'Enter the code from your email.'; return; }
    el.otpVerify.disabled = true;
    const r = await api('verify-otp.php', 'POST', { email, code });
    el.otpVerify.disabled = false;
    if (r.net) { el.otpErr.textContent = 'Backend not reachable.'; return; }
    if (!r.data.ok) { el.otpErr.textContent = r.data.error || 'Verification failed.'; return; }
    el.otpStep2.hidden = true; el.otpCode.value = '';
    enterApp(r.data.user);
  }
  async function doLogout() { await api('logout.php', 'POST'); logoutUI(); }

  // ---------- wire up ----------
  el.form.addEventListener('submit', submitClaim);
  el.refresh.addEventListener('click', loadCaptcha);
  el.logout.addEventListener('click', doLogout);
  el.otpSend.addEventListener('click', sendOtp);
  el.otpVerify.addEventListener('click', verifyOtp);
  el.otpEmail.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendOtp(); });
  el.otpCode.addEventListener('keydown', (e) => { if (e.key === 'Enter') verifyOtp(); });

  // live supply + leaderboard
  setInterval(() => { refreshStats(); refreshLeaderboard(); }, 6000);

  // ---------- init ----------
  (async function init() {
    renderUser(); renderHistory();
    await refreshStats(); await refreshLeaderboard();
    const r = await refreshMe();
    if (r.ok && r.data.ok) enterApp(r.data.user); else showOverlay();
  })();
})();
