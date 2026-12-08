/* ゼニス共和国（国家運営ゲーム）の「国民の祭り」として呼ばれたときの動き。
   CPUは切腹しない。50回つなぐか、自分が切腹したら終わり。記録・称号・設定には触らない。 */
if (parent !== window && /[?&]republic=1/.test(location.search)) (() => {
  'use strict';
  window.REPUBLIC = true;
  const GOAL = 50, tell = (o) => parent.postMessage(Object.assign({ game: 'chinchin-samurai' }, o), '*');
  let sent = false;
  saveJSON = () => {}; award = () => {}; recordBest = () => false; toMenu = () => {}; saveSettings = () => {};
  if (typeof closeGuide === 'function') { try { closeGuide(); } catch (e) { /* 出ていなければ何もしない */ } }
  openGuide = () => {};
  const report = (n) => { if (!sent) { sent = true; tell({ type: 'zenith-result', score: n, text: `${n}回つづいた` }); } };
  [...$('title').children].forEach((el) => { el.style.display = 'none'; });
  $('title').insertAdjacentHTML('afterbegin', `<div id="repTitle"><h1>国民の祭り</h1><p class="sub">ちんちん侍大会</p>
    <div class="card"><h2>言い間違えるまで、つなぐ</h2><p class="note" style="font-size:15px;line-height:1.9">言葉をひとつ選んで、だれかを指す。指された人は正しく返す。<br>
    <b>ちんちん</b> → 返事なし。すぐ次の人を指す<br><b>おちんちん</b> → 「びろーん」<br><b>侍</b> → 「シャキーン」<br><b>ちんちん侍</b> → 全員で「ちんちん侍」<br>
    遅れても間違えても切腹。${GOAL}回つないだら大成功。画面に案内が出ます。</p></div><div class="hero"><button class="big" id="repGo">祭りを始める</button></div></div>`);
  $('quitBtn').style.display = 'none'; $('menuBtn').style.display = 'none';
  $('repGo').addEventListener('click', () => {
    Object.assign(S, { mode: 'button', total: 4, diff: 'normal', cpu: 'normal', feint: false, cpuSafe: true, rule: 'normal', humans: 1, tts: true, movie: true, guide: true, dojo: null });
    setupPlayers(); layoutSeats(S.total);
    $('title').classList.remove('active'); $('game').classList.add('active');
    $('modeLabel').textContent = `国民の祭り（${GOAL}回つなぐ）`; $('pad').hidden = false; $('voicebox').hidden = true;
    applySwipeMode(); $('heard').textContent = ''; bgmStop(); initAudio(S.total); buildSeats(); startGame(0);
  });
  const begin0 = beginCall;
  beginCall = (p) => {
    if (S.combo < GOAL) return begin0(p);
    newPhase(); S.phase = 'over'; report(S.combo); const me = meSeat();
    renderResult({ p: me, title: '大成功', who: nameOf(me), combo: S.combo, final: true, win: '祭りは最高潮！', why: '国じゅうが拍手している' });
    $('ovSep').textContent = ''; S.overlayDelay = 400; showOverlay(true);
  };
  const result0 = renderResult;
  renderResult = (info) => { result0(info); report(S.combo); $('ovStats').hidden = true; $('againBtn').textContent = '国へ報告する'; };
  $('againBtn').addEventListener('click', (e) => { e.stopImmediatePropagation(); tell({ type: 'zenith-close' }); }, true);
  tell({ type: 'zenith-ready' });
})();
