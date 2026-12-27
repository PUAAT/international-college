/**
 * polish-fx.js — 互動回饋、懸停預覽、季節切換、純淨拍照模式與無障礙輔助
 * #11 3D 島嶼懸停預覽卡片
 * #13 WebAudio 輕快回饋音效與粒子爆發
 * #14 季節／節慶主題切換（極地雪景 / 春季櫻花 / 校慶慶典）
 * #15 純淨 3D 拍照打卡模式（輸出 1080p 紀念明信片 PNG）
 * #19 無障礙高對比與大字級切換
 */

let audioCtx = null;

export function playSfx(kind = 'chime') {
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const playTone = (freq, start, dur, type = 'sine', gain = 0.09) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.exponentialRampToValueAtTime(gain, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(start); osc.stop(start + dur);
    };
    if (kind === 'stamp') {
      playTone(587.3, now, 0.16, 'triangle', 0.11);
      playTone(880.0, now + 0.09, 0.24, 'triangle', 0.11);
    } else if (kind === 'correct') {
      playTone(523.2, now, 0.12, 'triangle', 0.1);
      playTone(659.2, now + 0.08, 0.12, 'triangle', 0.1);
      playTone(783.9, now + 0.16, 0.22, 'triangle', 0.11);
    } else if (kind === 'animal') {
      playTone(740, now, 0.09, 'sine', 0.08);
      playTone(987, now + 0.07, 0.12, 'sine', 0.08);
    } else {
      playTone(660, now, 0.14, 'sine', 0.07);
    }
  } catch {}
}

// #11 3D 島嶼懸停預覽卡片
export function setupHoverPreviewCard(contentData, getStampStats) {
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;
  const card = document.createElement('div');
  card.id = 'island-hover-card';
  card.className = 'island-hover-card';
  card.hidden = true;
  document.body.appendChild(card);

  const labelRoot = document.getElementById('island-labels-container');
  if (!labelRoot) return;

  labelRoot.addEventListener('pointerover', (e) => {
    const lbl = e.target.closest('.island-label[data-island]');
    if (!lbl) return;
    const id = lbl.getAttribute('data-island');
    const data = id === 'center' ? contentData?.centerIsland : contentData?.islands?.find(i => i.id === id);
    if (!data) return;
    const stats = getStampStats ? getStampStats() : { visitedIds: [], clearedIds: [] };
    const status = stats.clearedIds?.includes(id) ? '測驗已通關' : (stats.visitedIds?.includes(id) ? '已登島' : '點擊探索');
    card.innerHTML = `<strong>${data.name}</strong><p>${(data.intro || '').slice(0, 62)}</p><em>${status}</em>`;
    card.hidden = false;
  });

  labelRoot.addEventListener('pointermove', (e) => {
    if (card.hidden) return;
    card.style.left = `${Math.min(window.innerWidth - 260, e.clientX + 16)}px`;
    card.style.top = `${Math.max(12, e.clientY - 20)}px`;
  });

  labelRoot.addEventListener('pointerout', (e) => {
    if (e.target.closest('.island-label[data-island]')) card.hidden = true;
  });
}

// #15 純淨 3D 拍照打卡模式（輸出 1080p 紀念明信片）
export function setupPhotoMode() {
  const bar = document.createElement('div');
  bar.id = 'photo-mode-bar';
  bar.className = 'photo-mode-bar';
  bar.hidden = true;
  bar.innerHTML = `
    <button type="button" class="tool-btn primary" id="btn-snap-postcard">拍攝紀念明信片 PNG</button>
    <button type="button" class="tool-btn ghost" id="btn-exit-photo">退出拍照模式</button>
  `;
  document.body.appendChild(bar);

  const enterPhoto = () => {
    document.body.classList.add('photo-mode');
    bar.hidden = false;
    const more = document.getElementById('more-menu');
    if (more) more.hidden = true;
  };
  const exitPhoto = () => {
    document.body.classList.remove('photo-mode');
    bar.hidden = true;
  };

  bar.querySelector('#btn-exit-photo').onclick = exitPhoto;
  bar.querySelector('#btn-snap-postcard').onclick = () => {
    const srcCanvas = document.getElementById('webgl-canvas');
    if (!srcCanvas) return;
    const out = document.createElement('canvas');
    out.width = 1920; out.height = 1080;
    const ctx = out.getContext('2d');
    ctx.drawImage(srcCanvas, 0, 0, 1920, 1080);
    // 柔和底部明信片浮水印
    const g = ctx.createLinearGradient(0, 920, 0, 1080);
    g.addColorStop(0, 'rgba(18, 36, 42, 0)');
    g.addColorStop(1, 'rgba(18, 36, 42, 0.72)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 920, 1920, 160);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 40px "Microsoft JhengHei", sans-serif';
    ctx.fillText('靜宜國際學院島 · Providence University International College', 54, 1015);
    ctx.font = '400 24px "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText('puaat.github.io/international-college  ·  臺中沙鹿方濟樓', 54, 1052);
    playSfx('stamp');
    const a = document.createElement('a');
    a.href = out.toDataURL('image/png');
    a.download = `靜宜國際學院島_明信片_${new Date().toISOString().slice(0, 10)}.png`;
    a.click();
  };

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('photo-mode')) exitPhoto();
  });

  return { enterPhoto, exitPhoto };
}

// #19 無障礙高對比與字級切換
export function setupAccessibilityControls() {
  const savedContrast = localStorage.getItem('puisle_hc') === '1';
  const savedLarge = localStorage.getItem('puisle_lg') === '1';
  if (savedContrast) document.documentElement.classList.add('high-contrast');
  if (savedLarge) document.documentElement.classList.add('large-font');

  return {
    toggleHighContrast() {
      const on = document.documentElement.classList.toggle('high-contrast');
      localStorage.setItem('puisle_hc', on ? '1' : '0');
      return on;
    },
    toggleLargeFont() {
      const on = document.documentElement.classList.toggle('large-font');
      localStorage.setItem('puisle_lg', on ? '1' : '0');
      return on;
    }
  };
}
