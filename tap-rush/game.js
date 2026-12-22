(() => {
  const $ = (id) => document.getElementById(id);
  const arena = $('arena');
  const layer = $('targetLayer');
  const overlay = $('overlay');
  const startBtn = $('startBtn');
  const timeEl = $('time');
  const scoreEl = $('score');
  const bestEl = $('best');
  const message = $('message');
  const title = $('overlayTitle');
  const description = $('overlayText');
  const soundBtn = $('soundBtn');

  let score = 0;
  let time = 30;
  let active = false;
  let tick = null;
  let spawn = null;
  let soundOn = false;
  let audio = null;
  let best = Number(localStorage.getItem('tapRushBest') || 0);
  bestEl.textContent = best;

  function beep(frequency = 560, duration = 0.055) {
    if (!soundOn) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';
      gain.gain.setValueAtTime(0.045, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start();
      oscillator.stop(audio.currentTime + duration);
    } catch (_) {}
  }

  function clearTargets() { layer.replaceChildren(); }

  function endGame() {
    active = false;
    clearInterval(tick);
    clearInterval(spawn);
    clearTargets();
    if (score > best) {
      best = score;
      localStorage.setItem('tapRushBest', String(best));
      bestEl.textContent = best;
    }
    title.textContent = 'Time is up!';
    description.textContent = 'You scored ' + score + ' points. Ready for another round?';
    startBtn.innerHTML = 'PLAY AGAIN <span>↻</span>';
    overlay.hidden = false;
    message.textContent = 'Round complete';
    beep(300, 0.16);
  }

  function makeTarget() {
    if (!active) return;
    const target = document.createElement('button');
    const bad = Math.random() < 0.23;
    target.type = 'button';
    target.className = bad ? 'target bad' : 'target';
    target.textContent = bad ? '!' : '✦';
    target.setAttribute('aria-label', bad ? 'Avoid hazard' : 'Collect point');
    const rect = arena.getBoundingClientRect();
    const pad = 38;
    target.style.left = (pad + Math.random() * Math.max(1, rect.width - pad * 2)) + 'px';
    target.style.top = (pad + Math.random() * Math.max(1, rect.height - pad * 2)) + 'px';
    target.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (!active || !target.isConnected) return;
      score = Math.max(0, score + (bad ? -2 : 1));
      scoreEl.textContent = score;
      message.textContent = bad ? 'Oops! Watch out for red.' : 'Nice tap!';
      beep(bad ? 190 : 650, bad ? 0.1 : 0.05);
      target.remove();
      if (!bad) makeTarget();
    }, { once: true });
    layer.append(target);
    setTimeout(() => target.remove(), 1450);
  }

  function startGame() {
    clearInterval(tick);
    clearInterval(spawn);
    clearTargets();
    score = 0;
    time = 30;
    active = true;
    scoreEl.textContent = score;
    timeEl.textContent = time;
    message.textContent = 'Go! Go! Go!';
    overlay.hidden = true;
    makeTarget();
    makeTarget();
    spawn = setInterval(makeTarget, 720);
    tick = setInterval(() => {
      time -= 1;
      timeEl.textContent = time;
      if (time <= 0) endGame();
    }, 1000);
    beep(520, 0.08);
  }

  startBtn.addEventListener('click', startGame);
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.textContent = 'Sound: ' + (soundOn ? 'On' : 'Off');
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    beep(520, 0.06);
  });

  // Vatar purchase hooks can be added after the official SDK and server
  // verification contract are configured. No purchases or rewards are
  // simulated by this game build.
})();