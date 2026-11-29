/* ===== Tab switcher ===== */
const tabs = document.querySelectorAll('.choir-tab');
const details = document.querySelectorAll('.choir-detail');
const underline = document.getElementById('tabUnderline');

function setUnderline(tab) {
  const r = tab.getBoundingClientRect();
  const wrap = tab.parentElement.getBoundingClientRect();
  underline.style.width = `${r.width}px`;
  underline.style.transform = `translateX(${r.left - wrap.left}px)`;
}
function activateTab(name, scroll = true) {
  tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  details.forEach(d => d.classList.toggle('active', d.id === name));
  const active = document.querySelector(`.choir-tab[data-tab="${name}"]`);
  if (active) setUnderline(active);
  if (scroll) window.scrollTo({ top: document.querySelector('.choir-tabs-wrap').offsetTop - 80, behavior: 'smooth' });
}
tabs.forEach(t => t.addEventListener('click', () => {
  history.replaceState(null, '', '#' + t.dataset.tab);
  activateTab(t.dataset.tab);
}));
// initial: check hash
const initial = (location.hash || '#gardenia').slice(1);
if (initial === 'tanaghom' || initial === 'gardenia') {
  activateTab(initial, false);
} else {
  if (initial.startsWith('tanaghom')) activateTab('tanaghom', false);
  else activateTab('gardenia', false);
}
// place underline after fonts load
window.addEventListener('load', () => {
  const cur = document.querySelector('.choir-tab.active');
  if (cur) setUnderline(cur);
});
window.addEventListener('resize', () => {
  const cur = document.querySelector('.choir-tab.active');
  if (cur) setUnderline(cur);
});

/* ===== Players ===== */
document.querySelectorAll('[data-player]').forEach(player => {
  const wavesEl  = player.querySelector('[data-waves]');
  const btn      = player.querySelector('[data-play]');
  const time     = player.querySelector('[data-time]');
  const audioEl  = player.querySelector('[data-audio]');
  const N = 120;

  // player.dataset.audioState starts as "none" (no file at all -- server
  // never rendered an <audio> tag) or "loading" (a file is attached; wait
  // to hear whether it actually loads before treating it as playable).
  // There is never a fake/simulated playback state: a button with nothing
  // real behind it visibly shows that, instead of animating as if it works.
  if (audioEl) {
    audioEl.addEventListener('canplay', () => {
      player.dataset.audioState = 'ready';
    }, { once: true });
    audioEl.addEventListener('error', () => {
      player.dataset.audioState = 'error';
    });
  }

  const heights = [];
  for (let i = 0; i < N; i++) {
    const h = (Math.sin(i / 4) * 0.35 + Math.sin(i / 9 + 1.5) * 0.25 + Math.random() * 0.4 + 0.25);
    heights.push(Math.max(0.1, Math.min(1, h)));
    const bar = document.createElement('div');
    bar.className = 'w';
    bar.style.height = `${heights[i] * 100}%`;
    wavesEl.appendChild(bar);
  }
  const bars = wavesEl.querySelectorAll('.w');

  let progress = 0;

  function getTotal() {
    return (audioEl && !isNaN(audioEl.duration) && audioEl.duration > 0) ? audioEl.duration : 0;
  }

  function render() {
    const total = getTotal();
    const head = Math.floor(progress * N);
    bars.forEach((b, i) => b.classList.toggle('played', i < head));
    const sec = Math.floor(progress * total);
    const m = Math.floor(sec / 60);
    const s = (sec % 60).toString().padStart(2, '0');
    time.textContent = `${m}:${s}`;
  }

  if (audioEl) {
    audioEl.addEventListener('timeupdate', () => {
      if (audioEl.duration > 0) {
        progress = audioEl.currentTime / audioEl.duration;
        render();
      }
    });
    // The audio element's own play/pause/ended events are the single
    // source of truth for the button/waveform UI state, whether playback
    // was started/stopped from this button or paused elsewhere (e.g.
    // another player starting and pausing this one).
    audioEl.addEventListener('play', () => {
      btn.classList.add('playing');
      player.classList.add('playing');
    });
    audioEl.addEventListener('pause', () => {
      btn.classList.remove('playing');
      player.classList.remove('playing');
    });
    audioEl.addEventListener('ended', () => {
      btn.classList.remove('playing');
      player.classList.remove('playing');
    });
  }

  btn.addEventListener('click', () => {
    const state = player.dataset.audioState;
    if (state === 'none' || state === 'error' || !audioEl) return; // nothing real to play -- no fake animation
    if (audioEl.paused) {
      // Pause any other player on the page before starting this one.
      document.querySelectorAll('[data-audio]').forEach((other) => {
        if (other !== audioEl && !other.paused) other.pause();
      });
      audioEl.play();
    } else {
      audioEl.pause();
    }
  });

  wavesEl.addEventListener('click', (e) => {
    const state = player.dataset.audioState;
    if (state === 'none' || state === 'error' || !audioEl) return;
    const r = wavesEl.getBoundingClientRect();
    progress = (e.clientX - r.left) / r.width;
    if (!isNaN(audioEl.duration)) {
      audioEl.currentTime = progress * audioEl.duration;
    }
    render();
  });

  render();
});

/* ===== Voice mix ===== */
document.querySelectorAll('[data-voicemix]').forEach(card => {
  const rows = card.querySelectorAll('[data-vm-row]');
  rows.forEach(row => {
    const barsEl = row.querySelector('.vm-bars');
    const color  = row.dataset.color;
    const N = 28;
    const bars = [];
    for (let i = 0; i < N; i++) {
      const b = document.createElement('div');
      b.className = 'vm-bar';
      b.style.background = color;
      b.style.height = '20%';
      barsEl.appendChild(b);
      bars.push(b);
    }
    let t = Math.random() * 10;
    function tick() {
      t += 0.05;
      bars.forEach((b, i) => {
        const v = (Math.sin(t + i * 0.4) * 0.4 + Math.sin(t * 0.7 + i) * 0.3 + 0.5) * 100;
        b.style.height = `${Math.max(6, v)}%`;
      });
      requestAnimationFrame(tick);
    }
    tick();
    row.addEventListener('click', () => row.classList.toggle('muted'));
  });
});
