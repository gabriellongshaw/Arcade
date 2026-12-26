import { showUpdateToast } from './update-toast.js';

const FILES = ['../../../version.json', '../../../platform.lock.json'];
const EVERY = 30 * 60 * 1000;
const GAP = 60 * 1000;

const COLOURS = {
  light: '--bg:#ffffff;--fg:#10261b;--meta:rgba(16,38,27,.7);--line:#d3eadc;--soft:#e3f4ea;--soft-hover:#cdecd9;--accent:#047857;--on-accent:#ffffff;--shadow:0 10px 30px rgba(16,185,129,.18),0 2px 8px rgba(16,38,27,.08)',
  dark: '--bg:#14231c;--fg:#e8f7ef;--meta:rgba(232,247,239,.6);--line:#234134;--soft:#183226;--soft-hover:#204131;--accent:#10b981;--on-accent:#04170e;--shadow:0 10px 30px rgba(0,0,0,.45),0 2px 8px rgba(0,0,0,.3)'
};

async function snapshot() {
  try {
    const parts = await Promise.all(
      FILES.map(async path => {
        const res = await fetch(new URL(path, import.meta.url), { cache: 'no-store' });
        if (!res.ok) throw new Error(path);
        return res.text();
      })
    );
    return parts.join('\n');
  } catch {
    return null;
  }
}

export async function watchForUpdates() {
  let loaded = await snapshot();
  let last = Date.now();
  let shown = false;

  const check = async () => {
    if (shown || document.hidden || Date.now() - last < GAP) return;
    last = Date.now();
    const now = await snapshot();
    if (!now) return;
    if (!loaded) {
      loaded = now;
    } else if (now !== loaded) {
      shown = true;
      showUpdateToast({ ...COLOURS, onReload: () => location.reload() });
    }
  };

  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', check);
  setInterval(check, EVERY);
}
