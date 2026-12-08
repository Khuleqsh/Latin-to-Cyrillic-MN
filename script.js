/* ===== UI + AI + СУРАЛЦАХ ===== */
// Хөрвүүлэх хөдөлгүүр нь src/engine.js-д (npm багц: mn-latin-cyrillic)
import { convert } from './src/engine.js';

const $ = id => document.getElementById(id);
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
let isDark = localStorage.getItem('cv_theme') === 'dark', currentLang = 'mn', direction = 'lat-cyr', aiOn = true, reqId = 0, aiTimer, histTimer;

const T = {
  mn: { labelLat: "Латин (Ухаалаг)", labelCyr: "Кирилл", phIn: "ymr ch ugiig yrn bl... гэх мэтээр бичнэ үү", phOut: "Ухаалгаар таамаглаж энд гаргана...", copy: "Хуулах", copied: "Хууллаа!", import: "Оруулах", export: "Татах", paste: "Буулгах", word: "Үг", char: "Тэмдэгт", hist: "Сүүлийн түүх", empty: "Түүх хоосон байна.", rate: "AI зөв хөрвүүлсэн үү?", thinking: "AI бодож байна…", ready: "AI хөрвүүлсэн", offline: "Офлайн горим", thanks: "Баярлалаа! Би сурлаа", fixit: "Засаад 👍 дарвал би сурна", pasteFail: "Буулгах боломжгүй", title: "Хөрвүүлэгч" },
  en: { labelLat: "Latin (Smart)", labelCyr: "Cyrillic", phIn: "Type smart latin like ymr ch ugiig...", phOut: "Smart prediction will appear here...", copy: "Copy", copied: "Copied!", import: "Import", export: "Export", paste: "Paste", word: "Words", char: "Chars", hist: "Recent History", empty: "History is empty.", rate: "Was the AI right?", thinking: "AI thinking…", ready: "AI converted", offline: "Offline mode", thanks: "Thanks! I learned", fixit: "Edit it, then press 👍 to teach me", pasteFail: "Paste not allowed", title: "Converter" }
};
const tr = () => T[currentLang];
const input = $('inputText'), output = $('outputText'), fb = $('fb');

function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200); }
const status = k => $('status').textContent = k ? tr()[k] : '';

// Хувийн толь + локал хөрвүүлэлт (суралцсан үгсийг түрүүлж ашиглана)
function localConvert(text) {
  return convert(text, { direction, dict: get('cv_dict', {}) });
}

function update() {
  const text = input.value, t = tr();
  output.value = localConvert(text);
  fb.hidden = true; status('');
  $('counterText').textContent = `${t.word}: ${text.trim() ? text.trim().split(/\s+/).length : 0} | ${t.char}: ${text.length}`;
  localStorage.setItem('cv_current', text);
  clearTimeout(histTimer);
  histTimer = setTimeout(() => {
    if (text.trim().length > 2) { const h = get('cv_history', []); if (h[0] !== text) { h.unshift(text); set('cv_history', h.slice(0, 5)); } }
  }, 3000);
  clearTimeout(aiTimer);
  if (aiOn && text.trim().length > 1) aiTimer = setTimeout(askAI, 700);
}

async function askAI() {
  const id = ++reqId, text = input.value;
  document.querySelector('.output-box').classList.add('busy'); status('thinking');
  try {
    const r = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, direction, examples: get('cv_learned', []).slice(-6) }) });
    if (!r.ok) throw 0;
    const { result } = await r.json();
    if (id !== reqId || !result) return;
    output.value = result; status('ready'); fb.hidden = false;
  } catch { if (id === reqId) status('offline'); }
  finally { if (id === reqId) document.querySelector('.output-box').classList.remove('busy'); }
}

// Суралцах: 👍 дарахад (засвар хийсэн бол засварыг) хадгална
function learn(src, out) {
  if (direction !== 'lat-cyr') return;
  const learned = get('cv_learned', []); learned.push({ i: src.slice(0, 200), o: out.slice(0, 200) }); set('cv_learned',
