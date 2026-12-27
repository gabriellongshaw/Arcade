import { watchServiceWorker } from './update-toast.js';

const COLOURS = {
  light: '--bg:#ffffff;--fg:#10261b;--meta:rgba(16,38,27,.7);--line:#d3eadc;--soft:#e3f4ea;--soft-hover:#cdecd9;--accent:#047857;--on-accent:#ffffff;--shadow:0 10px 30px rgba(16,185,129,.18),0 2px 8px rgba(16,38,27,.08)',
  dark: '--bg:#14231c;--fg:#e8f7ef;--meta:rgba(232,247,239,.6);--line:#234134;--soft:#183226;--soft-hover:#204131;--accent:#10b981;--on-accent:#04170e;--shadow:0 10px 30px rgba(0,0,0,.45),0 2px 8px rgba(0,0,0,.3)'
};

export function watchForUpdates() {
  watchServiceWorker(new URL('../../../sw.js', import.meta.url), COLOURS);
}