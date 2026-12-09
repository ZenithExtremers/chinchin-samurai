/* ゼニス共和国（国家運営ゲーム）の「国民の祭り」として呼ばれたときの動き。
   CPUは切腹しない。50回つなぐか、自分が切腹したら終わり。記録・称号・設定には触らない。 */
if (parent !== window && /[?&]republic=1/.test(location.search)) (() => {
  'use strict';
  window.REPUBLIC = true;
  const GOAL = 50, tell = (o) => parent.postMessage(Object.assign({ game: 'chinchin-samurai' }, o), '*');
  let sent = false;
  // 設定は国の側が覚えていて、次に開くときに # の後ろの c で渡してくる
  const DEF = { mode: 'button', total: '4', diff: 'normal', cpu: 'normal', feint: false, guide: true, swipe: false, tts: true, movie: true, vibe: true };
  const SEGS = [['mode', '遊び方', [['button', 'セリフボタン'], ['voice', '音声入力']]], ['total', '人数（あなた＋CPU）', [['3', '3人'], ['4', '4人'], ['5', '5人'], ['6', '6人']]],
    ['diff', '制限時間', [['easy', 'ゆっくり'], ['normal', 'ふつう'], ['hard', 'はやい']]], ['cpu', 'CPUの動き', [['normal', 'ふつう'], ['strong', '高速で回す']]]];
  const CHKS = [['feint', 'CPUのフェイント', '「ちんちん…」と溜めて迷わせる'], ['guide', '案内を出す', '誰の番か・何と言うかを出す'], ['swipe', 'スワイプモード', '「／」でシャキーン、「｜」でびろーん'], ['tts', 'セリフの音声', ''], ['movie', '切腹ムービー', ''], ['vibe', '振動', '']];
  const cfg = { ...DEF };
  try {
    const c = JSON.parse(new URLSearchParams(location.hash.slice(1)).get('c') || '{}') || {};
    SEGS.forEach(([k, , l]) => { if (l.some((v) => v[0] === c[k])) cfg[k] = c[k]; });
    CHKS.forEach(([k]) => { if (typeof c[k] === 'boolean') cfg[k] = c[k]; });
  } catch (e) { /* 読めなければ最初の設定 */ }
  // 制限時間とフェイントで評価の点が変わる（ゆっくりだと最高評価には届かない）
  const rate = () => ({ easy: 0.7, normal: 1, hard: 1.3 }[cfg.diff]) + (cfg.feint ? 0.1 : 0);
  saveJSON = () => {}; award = () => {}; recordBest = () => false; toMenu = () => {}; saveSettings = () => {};
  if (typeof closeGuide === 'function') { try { closeGuide(); } catch (e) { /* 出ていなければ何もしない */ } }
  openGuide = () => {};
  const report = (n) => { if (!sent) { sent = true; tell({ type: 'zenith-result', score: Math.round(n * rate()), text: `${n}回つづいた${rate() === 1 ? '' : `（評価は${rate().toFixed(1)}倍）`}` }); } };
  [...$('title').children].forEach((el) => { el.style.display = 'none'; });
  $('title').insertAdjacentHTML('afterbegin', `<div id="repTitle"><h1>国民の祭り</h1><p class="sub">ちんちん侍大会</p>
    <div class="card"><h2>言い間違えるまで、つなぐ</h2><p class="note" style="font-size:15px;line-height:1.9">言葉をひとつ選んで、だれかを指す。指された人は正しく返す。<br>
    <b>ちんちん</b> → 返事なし。すぐ次の人を指す<br><b>おちんちん</b> → 「びろーん」<br><b>侍</b> → 「シャキーン」<br><b>ちんちん侍</b> → 全員で「ちんちん侍」<br>
    遅れても間違えても切腹。${GOAL}回つないだら大成功。</p></div><div class="hero"><button class="big" id="repGo">祭りを始める</button></div><p class="msg" id="repMsg"></p>
    <details class="card" id="repCfg"><summary style="cursor:pointer;font-weight:bold;font-size:16px;line-height:1.7">設定<br><small id="repSum" style="font-weight:normal"></small></summary><div style="margin-top:14px">
    ${SEGS.map(([k, n, l]) => `<h2>${n}</h2><div class="seg" data-k="${k}" style="margin-bottom:14px">${l.map(([v, t]) => `<button type="button" data-v="${v}">${t}</button>`).join('')}</div>`).join('')}
    <p class="note" id="repRate"></p>
    <div class="toggles">${CHKS.map(([k, n, d]) => `<div class="row"><label for="rep-${k}">${n}${d ? `<small>${d}</small>` : ''}</label><input type="checkbox" id="rep-${k}"></div>`).join('')}</div>
    <button type="button" class="ghost-btn" id="repDef" style="margin-top:14px">最初の設定に戻す</button></div></details></div>`);
  const paint = () => {
    SEGS.forEach(([k]) => document.querySelectorAll(`#repCfg [data-k="${k}"] button`).forEach((b) => { b.classList.toggle('on', b.dataset.v === cfg[k]); b.setAttribute('aria-pressed', b.dataset.v === cfg[k]); }));
    CHKS.forEach(([k]) => { $(`rep-${k}`).checked = cfg[k]; });
    const nm = (k) => SEGS.find((s) => s[0] === k)[2].find((v) => v[0] === cfg[k])[1];
    $('repSum').textContent = `${nm('mode')}・${nm('total')}・時間${nm('diff')}${cfg.feint ? '・フェイント' : ''}・評価${rate().toFixed(1)}倍`;
    $('repRate').textContent = `評価に使う回数は ${rate().toFixed(1)}倍。制限時間は、ゆっくり0.7倍・ふつう1倍・はやい1.3倍。フェイントありで+0.1倍。`;
  };
  const changed = () => { $('repMsg').textContent = ''; paint(); tell({ type: 'zenith-config', config: JSON.stringify(cfg) }); };
  $('repCfg').addEventListener('click', (e) => { const b = e.target.closest('.seg button'); if (b) { cfg[b.parentNode.dataset.k] = b.dataset.v; changed(); } });
  CHKS.forEach(([k]) => $(`rep-${k}`).addEventListener('change', (e) => { cfg[k] = e.target.checked; changed(); }));
  $('repDef').addEventListener('click', () => { Object.assign(cfg, DEF); changed(); });
  paint();
  $('quitBtn').style.display = 'none'; $('menuBtn').style.display = 'none';
  $('repGo').addEventListener('click', () => {
    if (cfg.mode === 'voice' && !startVoice()) { $('repMsg').textContent = 'この画面では音声入力が使えません。設定でセリフボタンにしてください。'; return; }
    Object.assign(S, { mode: cfg.mode, total: +cfg.total, diff: cfg.diff, cpu: cfg.cpu, feint: cfg.feint, cpuSafe: true, rule: 'normal', humans: 1, tts: cfg.tts, movie: cfg.movie, guide: cfg.guide, dojo: null });
    $('swipeChk').checked = cfg.swipe; $('vibeChk').checked = cfg.vibe;
    setupPlayers(); layoutSeats(S.total);
    $('title').classList.remove('active'); $('game').classList.add('active');
    $('modeLabel').textContent = `国民の祭り（${GOAL}回つなぐ）`; $('pad').hidden = cfg.mode === 'voice'; $('voicebox').hidden = cfg.mode !== 'voice';
    applySwipeMode(); $('heard').textContent = ''; bgmStop(); initAudio(S.total); buildSeats(); startGame(0);
  });
  const begin0 = beginCall;
  beginCall = (p) => {
    if (S.combo < GOAL) return begin0(p);
    newPhase(); S.phase = 'over'; stopVoice(); report(S.combo); const me = meSeat();
    renderResult({ p: me, title: '大成功', who: nameOf(me), combo: S.combo, final: true, win: '祭りは最高潮！', why: '国じゅうが拍手している' });
    $('ovSep').textContent = ''; S.overlayDelay = 400; showOverlay(true);
  };
  const result0 = renderResult;
  renderResult = (info) => { result0(info); report(S.combo); $('ovStats').hidden = true; $('againBtn').textContent = '国へ報告する'; };
  $('againBtn').addEventListener('click', (e) => { e.stopImmediatePropagation(); tell({ type: 'zenith-close' }); }, true);
  tell({ type: 'zenith-ready' });
})();
