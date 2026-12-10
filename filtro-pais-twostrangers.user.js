// ==UserScript==
// @name         TwoStrangers: filtro de país
// @namespace    levi.local
// @version      3.2
// @description  Pula sozinho quem não for dos países escolhidos (ou bloqueia países), manda oi automático e o painel pode ser arrastado.
// @match        https://twostrangers.pages.dev/*
// @run-at       document-start
// @inject-into  page
// @grant        none
// ==/UserScript==
// TwoStrangers: filtro de país (v3.2: PT/EN automático, modo bloqueio, oi automático, painel arrastável)
// O servidor manda o país da outra pessoa junto com o "matched".
// Se não passar no filtro, a extensão manda "next" e esconde esse match da tela.
(() => {
  if (window.__filtroPais) return;
  window.__filtroPais = true;

  // ---------- idioma (português no navegador em pt, inglês no resto) ----------
  const PT = /^pt\b/i.test(navigator.language || "");
  const LANG = PT ? "pt-BR" : "en";
  const T = PT ? {
    abrir: "Abrir filtro de país (arraste pra mover)", grip: "Arraste pra mover (duplo clique volta pro canto)",
    titulo: "Filtro de país", liga: "Ligar/desligar", min: "Minimizar",
    soT: "Só aparece quem for desses países", so: "✨ Só esses",
    bloqT: "Aparece todo mundo, menos desses países", bloq: "🚫 Bloquear",
    oiT: "Oi automático", oiPh: "oi automático (use | pra variar)",
    oiDica: "Mensagem mandada sozinha quando conectar. Separe várias com | que ele sorteia uma.",
    zera: "Clique duas vezes pra zerar", pulados: "pulados",
    nadaBloq: "🌐 nada bloqueado", todos: "🌐 todo mundo", tirar: "Tirar",
    phBloq: "+ bloquear país", phSo: "+ país (nome ou BR)", nenhum: "nenhum país",
    off: "desligado: aparece todo mundo", stNadaBloq: "nada bloqueado: aparece todo mundo", semPais: "sem país escolhido",
    procMenos: "procurando, menos ", proc: "procurando ", ultimo: "último pulado",
    pulou: "pulou ", conectado: "🎉 conectado: ", desconhecido: "desconhecido",
    oiPadrao: "oi! tudo bem? | e aí, tudo certo?",
  } : {
    abrir: "Open country filter (drag to move)", grip: "Drag to move (double-click to reset position)",
    titulo: "Country filter", liga: "On/off", min: "Minimize",
    soT: "Only people from these countries", so: "✨ Only these",
    bloqT: "Everyone except these countries", bloq: "🚫 Block",
    oiT: "Auto greeting", oiPh: "auto greeting (use | for variety)",
    oiDica: "Sent automatically when you connect. Separate several with | and one is picked at random.",
    zera: "Double-click to reset", pulados: "skipped",
    nadaBloq: "🌐 nothing blocked", todos: "🌐 everyone", tirar: "Remove",
    phBloq: "+ block country", phSo: "+ country (name or US)", nenhum: "no country found",
    off: "off: everyone shows up", stNadaBloq: "nothing blocked: everyone shows up", semPais: "no country picked",
    procMenos: "searching, except ", proc: "searching ", ultimo: "last skipped",
    pulou: "skipped ", conectado: "🎉 connected: ", desconhecido: "unknown",
    oiPadrao: "hi! how are you? | hey, what's up?",
  };

  // monta elementos sem innerHTML (texto sempre como texto)
  const h = (tag, props, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el[k] = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c);
    return el;
  };

  // ---------- configuração ----------
  const KEY = "filtroPaisTS";
  const padrao = {
    ligado: true, paises: [PT ? "BR" : "US"], pularSemPais: true, pulados: 0, minimizado: false,
    modo: "so",                                   // "so" = só esses países, "bloq" = todos menos esses
    oi: { ligado: false, texto: T.oiPadrao },
    pos: null,                                    // {x, y} quando o painel foi arrastado
  };
  let cfg;
  try { cfg = Object.assign({}, padrao, JSON.parse(localStorage.getItem(KEY) || "{}")); }
  catch { cfg = Object.assign({}, padrao); }
  if (!cfg.oi || typeof cfg.oi !== "object") cfg.oi = Object.assign({}, padrao.oi);
  if (cfg.modo !== "bloq") cfg.modo = "so";
  // cada aba tem a sua lista: "paises" (só esses) e "bloqueados" (bloquear esses)
  if (!Array.isArray(cfg.paises)) cfg.paises = padrao.paises.slice();
  if (!Array.isArray(cfg.bloqueados)) {
    // vindo da v3.0 (lista única): se estava no bloqueio, aquela lista vira a de bloqueados
    if (cfg.modo === "bloq") { cfg.bloqueados = cfg.paises; cfg.paises = padrao.paises.slice(); }
    else cfg.bloqueados = [];
  }
  const L = () => (cfg.modo === "bloq" ? cfg.bloqueados : cfg.paises);
  const setL = (v) => { if (cfg.modo === "bloq") cfg.bloqueados = v; else cfg.paises = v; };
  const salvar = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch {} };

  // ---------- países ----------
  let nomes = null;
  try { nomes = new Intl.DisplayNames([LANG], { type: "region", fallback: "none" }); } catch {}
  const nome = (c) => { try { return (c && nomes && nomes.of(c)) || c || T.desconhecido; } catch { return c || T.desconhecido; } };
  const bandeira = (c) => (c && /^[A-Z]{2}$/.test(c))
    ? String.fromCodePoint(...[...c].map((x) => 0x1f1e6 + x.charCodeAt(0) - 65)) : "🏳️";
  const semAcento = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const fora = new Set(["EU", "EZ", "UN", "QO", "ZZ", "XA", "XB", "XK",
    "AN", "BU", "CS", "CT", "DD", "DY", "FQ", "FX", "HV", "JT", "MI", "NH", "NQ", "NT", "PC", "PU", "PZ",
    "RH", "SU", "TP", "UK", "VD", "WK", "YD", "YU", "ZR"]); // códigos antigos que repetem nome
  let todos = null;
  const lista = () => {
    if (todos) return todos;
    todos = [];
    const vistos = new Set();
    for (let a = 65; a < 91; a++) for (let b = 65; b < 91; b++) {
      const c = String.fromCharCode(a, b);
      if (fora.has(c)) continue;
      let n; try { n = nomes && nomes.of(c); } catch {}
      if (!n || n === c || vistos.has(n)) continue;
      vistos.add(n); todos.push({ c, n, k: semAcento(n) });
    }
    todos.sort((x, y) => x.n.localeCompare(y.n, LANG));
    return todos;
  };

  // ---------- filtro no WebSocket ----------
  const codigo = (m) => {
    const c = m.country && typeof m.country === "object" ? m.country : null;
    const v = c ? c.code : m.code;
    const up = typeof v === "string" ? v.toUpperCase() : "";
    return /^[A-Z]{2}$/.test(up) ? up : null;
  };
  const aceita = (cod) => {
    if (!cfg.ligado || L().length === 0) return true;
    if (cfg.modo === "bloq") return !cod || !cfg.bloqueados.includes(cod);
    if (!cod) return !cfg.pularSemPais;
    return cfg.paises.includes(cod);
  };

  const ui = { pulou() {}, achou() {}, procurando() {}, oi() {} };

  // ---------- oi automático ----------
  // Usa a própria caixa de mensagem do site (preenche e envia), então a mensagem
  // aparece na conversa normalmente. Se você já começou a digitar, não manda.
  let conversa = 0, oiTimer = null;
  function mandaOi() {
    clearTimeout(oiTimer);
    if (!cfg.oi.ligado) return;
    const frases = String(cfg.oi.texto || "").split("|").map((s) => s.trim()).filter(Boolean);
    if (!frases.length) return;
    const frase = frases[Math.floor(Math.random() * frases.length)].slice(0, 300);
    const minha = conversa, t0 = Date.now();
    const tenta = () => {
      if (minha !== conversa) return;
      const inp = document.querySelector("input.composer__input") ||
        document.querySelector('form input[type="text"], form textarea');
      if (!inp || inp.disabled || inp.readOnly) {
        if (Date.now() - t0 < 8000) oiTimer = setTimeout(tenta, 300);
        return;
      }
      if (inp.value.trim()) return;
      const desc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(inp), "value");
      if (desc && desc.set) desc.set.call(inp, frase); else inp.value = frase;
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      const form = inp.form || inp.closest("form");
      if (form && form.requestSubmit) form.requestSubmit();
      else if (form) form.querySelector('[type="submit"]')?.click();
      ui.oi(frase);
    };
    oiTimer = setTimeout(tenta, 900 + Math.random() * 900);
  }

  const Nativo = window.WebSocket;
  class WSFiltrado extends Nativo {
    constructor(url, protocols) {
      super(url, protocols);
      if (!String(url).includes("twostrangers")) return;
      let pulando = false;
      this.addEventListener("message", (ev) => {
        if (typeof ev.data !== "string") return;
        let m; try { m = JSON.parse(ev.data); } catch { return; }
        const tipo = m && m.t;
        if (tipo === "matched" || tipo === "peer-country") {
          const cod = codigo(m);
          if (aceita(cod)) {
            pulando = false;
            if (tipo === "matched") { conversa++; ui.achou(cod); mandaOi(); }
            return;
          }
          conversa++; clearTimeout(oiTimer);
          ev.stopImmediatePropagation();
          if (tipo === "matched" || !pulando) {
            pulando = true;
            cfg.pulados++; salvar(); ui.pulou(cod);
            setTimeout(() => {
              if (this.readyState === Nativo.OPEN) this.send(JSON.stringify({ t: "next" }));
            }, 300 + Math.random() * 400);
          }
          return;
        }
        if (tipo === "waiting") { pulando = false; conversa++; clearTimeout(oiTimer); ui.procurando(); return; }
        if (tipo === "peer-left" || tipo === "stop") { conversa++; clearTimeout(oiTimer); }
        if (pulando && (tipo === "msg" || tipo === "typing" || tipo === "peer-left" || tipo === "stop")) {
          ev.stopImmediatePropagation();
        }
      });
    }
  }
  window.WebSocket = WSFiltrado;

  // ---------- visual ----------
  const CSS = `
  :host { all: initial; }
  * { box-sizing: border-box; }
  button, input { font-family: inherit; }
  .wrap { position: fixed; left: 18px; bottom: 18px; z-index: 2147483647;
    font-family: "Inter", "SF Pro Display", "Segoe UI", system-ui, sans-serif; font-size: 14px; line-height: 1.4; color: #f5f3ff;
    -webkit-font-smoothing: antialiased; }

  /* cartão de vidro com borda em gradiente animada */
  .card { position: relative; width: 350px; padding: 16px; border-radius: 26px;
    background: radial-gradient(120% 80% at 0% 0%, rgba(124,58,237,.35), transparent 60%),
                radial-gradient(120% 80% at 100% 100%, rgba(6,182,212,.25), transparent 60%),
                rgba(16,10,34,.93);
    backdrop-filter: blur(22px) saturate(170%);
    box-shadow: 0 24px 60px -14px rgba(124,58,237,.75), 0 10px 40px -18px rgba(236,72,153,.7), inset 0 1px 0 rgba(255,255,255,.1);
    animation: entra .55s cubic-bezier(.2,.9,.25,1.2) both; transition: box-shadow .4s; }
  .card::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px;
    background: linear-gradient(120deg, #a78bfa, #f472b6, #fb923c, #22d3ee, #a78bfa);
    background-size: 300% 300%; animation: borda 6s linear infinite;
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; opacity: .9; }
  .card.off::before { filter: grayscale(1); opacity: .35; animation-play-state: paused; }
  .card.ok { box-shadow: 0 0 0 2px rgba(52,211,153,.7), 0 18px 60px -10px rgba(16,185,129,.8); }
  @keyframes borda { to { background-position: 300% 0; } }
  @keyframes entra { from { opacity: 0; transform: translateY(18px) scale(.96); } }

  .top { display: flex; align-items: center; gap: 10px; }
  .orb { position: relative; width: 44px; height: 44px; flex: none; border-radius: 50%; display: grid; place-items: center;
    font-size: 20px; background: conic-gradient(from 200deg, #7c3aed, #ec4899, #f59e0b, #06b6d4, #7c3aed);
    box-shadow: 0 6px 20px -4px rgba(236,72,153,.7); }
  .orb span { width: 37px; height: 37px; font-size: 22px; border-radius: 50%; display: grid; place-items: center; background: #151126; }
  .orb::after { content: ""; position: absolute; inset: -4px; border-radius: 50%; border: 2px solid rgba(167,139,250,.6);
    animation: radar 1.8s ease-out infinite; }
  .off .orb { filter: grayscale(1) brightness(.8); box-shadow: none; }
  .off .orb::after { display: none; }
  @keyframes radar { from { transform: scale(.85); opacity: 1; } to { transform: scale(1.45); opacity: 0; } }

  .ttl { flex: 1; min-width: 0; }
  .ttl b { display: block; font-size: 16px; font-weight: 750; letter-spacing: -.01em;
    background: linear-gradient(90deg, #fff, #e9d5ff 60%, #fbcfe8); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .st { display: block; font-size: 12.5px; color: #c4b5fd; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color .3s; }
  .st.ok { color: #6ee7b7; } .st.skip { color: #fda4af; }
  .dots::after { content: ""; animation: dots 1.2s steps(4) infinite; }
  @keyframes dots { 0% { content: ""; } 25% { content: "."; } 50% { content: ".."; } 75% { content: "..."; } }

  .sw { position: relative; width: 44px; height: 26px; flex: none; cursor: pointer; }
  .sw input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; z-index: 1; }
  .sw i { position: absolute; inset: 0; border-radius: 99px; background: rgba(255,255,255,.14); transition: .3s; }
  .sw i::after { content: ""; position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%;
    background: #fff; box-shadow: 0 2px 6px rgba(0,0,0,.4); transition: .35s cubic-bezier(.3,1.4,.5,1); }
  .sw input:checked + i { background: linear-gradient(90deg, #8b5cf6, #ec4899); box-shadow: 0 0 14px rgba(236,72,153,.55); }
  .sw input:checked + i::after { transform: translateX(18px); }

  .ib { width: 26px; height: 26px; flex: none; border: 0; border-radius: 9px; cursor: pointer; color: #ddd6fe;
    background: rgba(255,255,255,.07); font-weight: 600; font-size: 16px; line-height: 1; display: grid; place-items: center; transition: .2s; }
  .ib:hover { background: rgba(255,255,255,.16); color: #fff; transform: translateY(-1px); }

  .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; padding: 8px; border-radius: 14px;
    background: rgba(0,0,0,.22); border: 1px solid rgba(255,255,255,.06); }
  .chip { display: inline-flex; align-items: center; gap: 5px; padding: 4px 6px 4px 8px; border-radius: 99px;
    background: linear-gradient(135deg, rgba(139,92,246,.35), rgba(236,72,153,.28)); border: 1px solid rgba(255,255,255,.14);
    font-weight: 650; font-size: 13px; animation: pop .35s cubic-bezier(.3,1.6,.5,1) both; }
  .f { font-size: 17px; line-height: 1; font-family: "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif; }
  .chip button { border: 0; background: rgba(255,255,255,.12); color: #fff; width: 17px; height: 17px; border-radius: 50%;
    cursor: pointer; font-weight: 700; font-size: 11px; line-height: 1; display: grid; place-items: center; transition: .2s; padding: 0; }
  .chip button:hover { background: #f43f5e; transform: rotate(90deg); }
  @keyframes pop { from { opacity: 0; transform: scale(.5); } }
  .add { position: static; flex: 1; min-width: 92px; }
  .add input { width: 100%; border: 0; outline: 0; background: transparent; color: #fff; font-weight: 500; font-size: 13.5px; padding: 6px 4px; }
  .add input::placeholder { color: rgba(221,214,254,.55); }
  .sug { position: absolute; left: 0; bottom: calc(100% + 10px); width: 100%; max-height: 260px; overflow: auto; padding: 5px;
    border-radius: 14px; background: rgba(20,16,38,.97); backdrop-filter: blur(16px); border: 1px solid rgba(167,139,250,.3);
    box-shadow: 0 14px 40px rgba(0,0,0,.5); display: none; scrollbar-width: thin; scrollbar-color: #7c3aed transparent; }
  .sug.on { display: block; animation: entra .25s ease both; }
  .sug div { display: flex; gap: 8px; align-items: center; padding: 8px 10px; border-radius: 10px; cursor: pointer; font-size: 13.5px; }
  .sug div small { margin-left: auto; opacity: .5; font-weight: 700; }
  .sug div.sel, .sug div:hover { background: linear-gradient(90deg, rgba(139,92,246,.45), rgba(236,72,153,.3)); }
  .vazio { font-size: 11.5px; color: #a5b4fc; padding: 4px 2px; }

  .stats { display: flex; align-items: center; gap: 12px; margin-top: 12px; }
  .num { font-size: 36px; font-weight: 850; letter-spacing: -.03em; line-height: 1;
    background: linear-gradient(135deg, #c4b5fd, #f9a8d4 50%, #fdba74); -webkit-background-clip: text; background-clip: text; color: transparent;
    display: inline-block; }
  .num.bump { animation: bump .45s cubic-bezier(.3,1.8,.5,1); }
  @keyframes bump { 40% { transform: scale(1.25) rotate(-3deg); } }
  .lbl { font-size: 11px; text-transform: uppercase; letter-spacing: .12em; color: #a78bfa; font-weight: 700; }
  .last { margin-left: auto; text-align: right; font-size: 13px; color: #ede9fe; max-width: 180px; }
  .last .f { font-size: 20px; vertical-align: -3px; }
  .zera { cursor: pointer; user-select: none; }

  .bubble { position: relative; width: 64px; height: 64px; border: 0; border-radius: 50%; cursor: pointer; font-size: 26px; padding: 0;
    background: conic-gradient(from 0deg, #7c3aed, #ec4899, #f59e0b, #06b6d4, #7c3aed);
    box-shadow: 0 12px 30px -6px rgba(236,72,153,.75); animation: entra .45s cubic-bezier(.2,.9,.25,1.3) both; transition: transform .25s; }
  .bubble:hover { transform: scale(1.08); }
  .bubble span { position: absolute; inset: 4px; border-radius: 50%; background: #151126; display: grid; place-items: center; }
  .bubble em { position: absolute; top: -4px; right: -6px; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 99px;
    background: linear-gradient(135deg, #f43f5e, #f97316); color: #fff; font-weight: 800; font-size: 11px; line-height: 22px; font-style: normal;
    box-shadow: 0 4px 12px rgba(244,63,94,.6); }
  .bubble.off { filter: grayscale(1); }
  .bubble.bloq { background: conic-gradient(from 0deg, #f43f5e, #f97316, #facc15, #ec4899, #f43f5e); }

  /* arrastar */
  .wrap.livre { bottom: auto; }
  .top { cursor: grab; touch-action: none; user-select: none; }
  .top .ttl, .top .orb { pointer-events: none; }
  .grip { position: absolute; top: 6px; left: 50%; width: 38px; height: 4px; margin-left: -19px; border-radius: 99px;
    background: rgba(255,255,255,.18); cursor: grab; touch-action: none; transition: .25s; }
  .card:hover .grip { background: linear-gradient(90deg, #a78bfa, #f472b6); width: 54px; margin-left: -27px; }
  .wrap.drag .card { cursor: grabbing; transform: scale(1.025) rotate(-.6deg);
    box-shadow: 0 34px 80px -14px rgba(124,58,237,.9), 0 14px 50px -18px rgba(236,72,153,.8); }
  .wrap.drag .top, .wrap.drag .grip { cursor: grabbing; }
  .wrap.drag .bubble { transform: scale(1.12); cursor: grabbing; }
  .card { transition: box-shadow .4s, transform .2s; }
  .bubble { touch-action: none; }

  /* modo: só esses / bloquear esses */
  .modo { position: relative; display: grid; grid-template-columns: 1fr 1fr; margin-top: 12px; padding: 3px; border-radius: 13px;
    background: rgba(0,0,0,.28); border: 1px solid rgba(255,255,255,.06); }
  .modo i { position: absolute; top: 3px; bottom: 3px; left: 3px; width: calc(50% - 3px); border-radius: 10px;
    background: linear-gradient(90deg, #8b5cf6, #ec4899); box-shadow: 0 4px 16px -2px rgba(236,72,153,.6);
    transition: transform .4s cubic-bezier(.3,1.3,.5,1), background .4s, box-shadow .4s; }
  .modo.bloq i { transform: translateX(100%); background: linear-gradient(90deg, #f43f5e, #f97316); box-shadow: 0 4px 16px -2px rgba(244,63,94,.65); }
  .modo button { position: relative; z-index: 1; border: 0; background: transparent; color: rgba(237,233,254,.6); cursor: pointer;
    padding: 7px 4px; font-weight: 700; font-size: 12.5px; border-radius: 10px; transition: color .3s; }
  .modo button.on { color: #fff; text-shadow: 0 1px 6px rgba(0,0,0,.35); }
  .modo button:not(.on):hover { color: #fff; }
  .card.bloq .chip { background: linear-gradient(135deg, rgba(244,63,94,.42), rgba(249,115,22,.3)); border-color: rgba(253,164,175,.3); }
  .card.bloq .chip .f { filter: saturate(.75); }
  .card.bloq:not(.ok) { box-shadow: 0 24px 60px -14px rgba(244,63,94,.7), 0 10px 40px -18px rgba(249,115,22,.7), inset 0 1px 0 rgba(255,255,255,.1); }
  .card.bloq::before { background: linear-gradient(120deg, #fb7185, #f97316, #facc15, #f472b6, #fb7185); background-size: 300% 300%; }
  .sug.baixo { bottom: auto; top: calc(100% + 10px); }
  .modo .qt { display: inline-block; min-width: 18px; height: 18px; margin-left: 3px; padding: 0 5px; border-radius: 99px;
    font-size: 10.5px; line-height: 18px; font-weight: 800; background: rgba(255,255,255,.14); vertical-align: 1px; transition: .3s; }
  .modo button.on .qt { background: rgba(255,255,255,.28); }
  .modo .qt.zero { opacity: .45; }
  .chips.troca { animation: troca .35s ease both; }
  @keyframes troca { from { opacity: 0; transform: translateX(6px); } }

  /* oi automático */
  .oi { display: flex; align-items: center; gap: 8px; margin-top: 10px; padding: 7px 8px 7px 10px; border-radius: 14px;
    background: rgba(0,0,0,.22); border: 1px solid rgba(255,255,255,.06); transition: border-color .3s, background .3s; }
  .oi.on { border-color: rgba(34,211,238,.35); background: linear-gradient(90deg, rgba(6,182,212,.12), rgba(139,92,246,.1)); }
  .oi .ic { font-size: 16px; line-height: 1; }
  .oi input.txt { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; color: #fff; font-size: 13px; font-weight: 500; padding: 4px 0; }
  .oi input.txt::placeholder { color: rgba(221,214,254,.5); }
  .oi:not(.on) input.txt { color: rgba(237,233,254,.45); }
  .sw.mini { width: 36px; height: 21px; }
  .sw.mini i::after { width: 15px; height: 15px; }
  .sw.mini input:checked + i { background: linear-gradient(90deg, #06b6d4, #8b5cf6); box-shadow: 0 0 12px rgba(34,211,238,.5); }
  .sw.mini input:checked + i::after { transform: translateX(15px); }
  .st.oi-ok { color: #67e8f9; }
  `;

  function montar() {
    if (document.getElementById("filtro-pais-ts")) return;
    const host = document.createElement("div");
    host.id = "filtro-pais-ts";
    const root = host.attachShadow({ mode: "open" });
    const wrap = h("div", { class: "wrap" });
    root.append(h("style", {}, CSS), wrap);
    // não deixa as teclas do painel chegarem no site (Esc pula a conversa lá)
    for (const t of ["keydown", "keyup", "keypress"]) host.addEventListener(t, (e) => e.stopPropagation());
    document.documentElement.append(host);

    let status = { txt: "", cls: "", dots: true, busca: true };
    let ultimo = null;

    // ---------- posição (arrastar) ----------
    let arrastouEm = 0;
    function posiciona(x, y) {
      const w = wrap.offsetWidth || 64, h = wrap.offsetHeight || 64;
      x = Math.max(6, Math.min(x, innerWidth - w - 6));
      y = Math.max(6, Math.min(y, innerHeight - h - 6));
      wrap.classList.add("livre");
      wrap.style.left = x + "px"; wrap.style.top = y + "px";
    }
    function aplicaPos() {
      if (cfg.pos && isFinite(cfg.pos.x) && isFinite(cfg.pos.y)) posiciona(cfg.pos.x, cfg.pos.y);
      else { wrap.classList.remove("livre"); wrap.style.left = ""; wrap.style.top = ""; }
    }
    addEventListener("resize", aplicaPos);
    function arrastavel(alca, tudo) {
      alca.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        if (!tudo && e.target.closest("button, input, label")) return;
        const r = wrap.getBoundingClientRect();
        const ox = e.clientX - r.left, oy = e.clientY - r.top, sx = e.clientX, sy = e.clientY;
        let moveu = false;
        try { alca.setPointerCapture(e.pointerId); } catch {}
        const mv = (ev) => {
          if (!moveu && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
          if (!moveu) { moveu = true; wrap.classList.add("drag"); }
          posiciona(ev.clientX - ox, ev.clientY - oy);
        };
        const up = () => {
          alca.removeEventListener("pointermove", mv);
          alca.removeEventListener("pointerup", up);
          alca.removeEventListener("pointercancel", up);
          if (!moveu) return;
          wrap.classList.remove("drag");
          cfg.pos = { x: parseFloat(wrap.style.left), y: parseFloat(wrap.style.top) }; salvar();
          arrastouEm = Date.now();
        };
        alca.addEventListener("pointermove", mv);
        alca.addEventListener("pointerup", up);
        alca.addEventListener("pointercancel", up);
      });
      // duplo clique na alça volta o painel pro canto
      alca.addEventListener("dblclick", (e) => {
        if (e.target.closest("button, input, label")) return;
        cfg.pos = null; salvar(); aplicaPos();
      });
    }

    function render() {
      if (cfg.minimizado) {
        const icone = cfg.modo === "bloq" ? (L().length ? "🚫" : "🌍") : (L().length === 1 ? bandeira(L()[0]) : "🌍");
        const b = h("button", { class: `bubble ${cfg.ligado ? "" : "off"} ${cfg.modo === "bloq" ? "bloq" : ""}`, title: T.abrir },
          h("span", { class: "f" }, icone), h("em", {}, String(cfg.pulados)));
        wrap.replaceChildren(b);
        b.onclick = () => { if (Date.now() - arrastouEm < 350) return; cfg.minimizado = false; salvar(); render(); };
        arrastavel(b, true);
        aplicaPos();
        return;
      }
      const bl0 = cfg.modo === "bloq";
      const card = h("div", { class: `card ${cfg.ligado ? "" : "off"} ${bl0 ? "bloq" : ""}` },
        h("div", { class: "grip", title: T.grip }),
        h("div", { class: "top" },
          h("div", { class: "orb" }, h("span", { class: "f" }, bl0 ? "🚫" : "🌍")),
          h("div", { class: "ttl" }, h("b", {}, T.titulo), h("span", { class: "st" })),
          h("label", { class: "sw", title: T.liga }, h("input", { type: "checkbox", checked: cfg.ligado }), h("i")),
          h("button", { class: "ib", title: T.min }, "–")),
        h("div", { class: `modo ${bl0 ? "bloq" : ""}` }, h("i"),
          h("button", { "data-m": "so", class: bl0 ? "" : "on", title: T.soT }, T.so + " ", h("b", { class: "qt", "data-q": "so" })),
          h("button", { "data-m": "bloq", class: bl0 ? "on" : "", title: T.bloqT }, T.bloq + " ", h("b", { class: "qt", "data-q": "bloq" }))),
        h("div", { class: "chips" }),
        h("div", { class: `oi ${cfg.oi.ligado ? "on" : ""}` },
          h("label", { class: "sw mini", title: T.oiT }, h("input", { type: "checkbox", checked: cfg.oi.ligado }), h("i")),
          h("span", { class: "ic f" }, "💬"),
          h("input", { class: "txt", maxlength: "300", spellcheck: "false", placeholder: T.oiPh, title: T.oiDica })),
        h("div", { class: "stats" },
          h("div", { class: "zera", title: T.zera }, h("span", { class: "num" }, String(cfg.pulados)), h("div", { class: "lbl" }, T.pulados)),
          h("div", { class: "last" })));
      wrap.replaceChildren(card);
      wrap.querySelector(".top .sw input").onchange = (e) => {
        cfg.ligado = e.target.checked; salvar();
        card.classList.toggle("off", !cfg.ligado); pintaStatus();
      };
      wrap.querySelector(".ib").onclick = () => { cfg.minimizado = true; salvar(); render(); };
      wrap.querySelector(".zera").ondblclick = () => { cfg.pulados = 0; salvar(); wrap.querySelector(".num").textContent = "0"; };
      wrap.querySelectorAll(".modo button").forEach((b) => {
        b.onclick = () => {
          if (cfg.modo === b.dataset.m) return;
          cfg.modo = b.dataset.m; salvar();
          const bl = cfg.modo === "bloq";
          wrap.querySelector(".modo").classList.toggle("bloq", bl);
          wrap.querySelectorAll(".modo button").forEach((x) => x.classList.toggle("on", x === b));
          card.classList.toggle("bloq", bl);
          wrap.querySelector(".orb .f").textContent = bl ? "🚫" : "🌍";
          chips(); pintaStatus();
          const box = wrap.querySelector(".chips");
          box.classList.remove("troca"); void box.offsetWidth; box.classList.add("troca");
        };
      });
      const oi = wrap.querySelector(".oi"), oiTxt = oi.querySelector("input.txt");
      oiTxt.value = cfg.oi.texto || "";
      oiTxt.oninput = () => { cfg.oi.texto = oiTxt.value; salvar(); };
      oi.querySelector(".sw input").onchange = (e) => {
        cfg.oi.ligado = e.target.checked; salvar(); oi.classList.toggle("on", cfg.oi.ligado);
      };
      arrastavel(wrap.querySelector(".top"), false);
      arrastavel(wrap.querySelector(".grip"), true);
      chips(); pintaStatus(); pintaUltimo();
      aplicaPos();
    }

    function chips() {
      const box = wrap.querySelector(".chips");
      if (!box) return;
      box.replaceChildren();
      // contador de cada aba
      for (const q of wrap.querySelectorAll(".qt")) {
        const n = (q.dataset.q === "bloq" ? cfg.bloqueados : cfg.paises).length;
        q.textContent = n; q.classList.toggle("zero", !n);
      }
      if (!L().length) box.append(h("span", { class: "vazio" }, cfg.modo === "bloq" ? T.nadaBloq : T.todos));
      for (const c of L()) {
        box.append(h("span", { class: "chip", title: nome(c) },
          h("span", { class: "f" }, bandeira(c)), c,
          h("button", { title: T.tirar, onclick: () => { setL(L().filter((x) => x !== c)); salvar(); chips(); pintaStatus(); } }, "×")));
      }
      const inp = h("input", { placeholder: cfg.modo === "bloq" ? T.phBloq : T.phSo, spellcheck: "false" });
      const sug = h("div", { class: "sug" });
      box.append(h("div", { class: "add" }, inp, sug));
      let achados = [], sel = 0;
      const mostra = () => {
        const q = semAcento(inp.value.trim());
        if (!q) { sug.classList.remove("on"); achados = []; return; }
        achados = lista().filter((p) => !L().includes(p.c) &&
          (p.c.toLowerCase() === q || p.k.includes(q))).sort((a, b) =>
          (b.c.toLowerCase() === q) - (a.c.toLowerCase() === q) || a.k.indexOf(q) - b.k.indexOf(q) || a.n.length - b.n.length).slice(0, 8);
        sel = 0;
        sug.replaceChildren(...(achados.length
          ? achados.map((p, i) => h("div", { "data-i": String(i), class: i === 0 ? "sel" : "" },
              h("span", { class: "f" }, bandeira(p.c)), p.n, h("small", {}, p.c)))
          : [h("div", { style: "opacity:.6;cursor:default" }, T.nenhum)]));
        // painel arrastado pro alto da tela: lista abre pra baixo
        const topo = wrap.querySelector(".card")?.getBoundingClientRect().top ?? 999;
        sug.classList.toggle("baixo", topo < 280);
        sug.classList.add("on");
        sug.querySelectorAll("[data-i]").forEach((d) => { d.onmousedown = (e) => { e.preventDefault(); escolhe(achados[+d.dataset.i]); }; });
      };
      const escolhe = (p) => {
        if (!p) return;
        setL([...L(), p.c]); salvar(); chips(); pintaStatus();
        wrap.querySelector(".add input")?.focus();
      };
      inp.oninput = mostra;
      inp.onblur = () => setTimeout(() => sug.classList.remove("on"), 120);
      inp.onkeydown = (e) => {
        const itens = sug.querySelectorAll("[data-i]");
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault(); if (!itens.length) return;
          sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + itens.length) % itens.length;
          itens.forEach((d, i) => d.classList.toggle("sel", i === sel));
        } else if (e.key === "Enter") { e.preventDefault(); escolhe(achados[sel]); }
        else if (e.key === "Escape") { inp.value = ""; mostra(); inp.blur(); }
        else if (e.key === "Backspace" && !inp.value && L().length) {
          setL(L().slice(0, -1)); salvar(); chips(); pintaStatus();
          wrap.querySelector(".add input")?.focus();
        }
      };
    }

    function pintaStatus() {
      const st = wrap.querySelector(".st");
      if (!st) return;
      if (!cfg.ligado) { st.className = "st"; st.textContent = T.off; return; }
      if (!L().length) {
        st.className = "st";
        st.textContent = cfg.modo === "bloq" ? T.stNadaBloq : T.semPais;
        return;
      }
      st.className = "st " + status.cls + (status.dots ? " dots" : "");
      st.textContent = !status.busca ? status.txt
        : (cfg.modo === "bloq" ? T.procMenos : T.proc) + L().map(bandeira).join(" ");
    }
    function pintaUltimo() {
      const el = wrap.querySelector(".last");
      if (!el) return;
      el.replaceChildren(...(ultimo ? [h("div", { class: "lbl", style: "color:#f9a8d4" }, T.ultimo),
        h("span", { class: "f" }, bandeira(ultimo)), " " + nome(ultimo)] : []));
    }

    ui.pulou = (cod) => {
      ultimo = cod; status = { txt: `${T.pulou}${bandeira(cod)} ${nome(cod)}`, cls: "skip", dots: false };
      if (cfg.minimizado) { const em = wrap.querySelector("em"); if (em) em.textContent = cfg.pulados; return; }
      const n = wrap.querySelector(".num");
      if (n) { n.textContent = cfg.pulados; n.classList.remove("bump"); void n.offsetWidth; n.classList.add("bump"); }
      wrap.querySelector(".card")?.classList.remove("ok");
      pintaStatus(); pintaUltimo();
    };
    ui.achou = (cod) => {
      status = { txt: `${T.conectado}${bandeira(cod)} ${nome(cod)}`, cls: "ok", dots: false };
      const card = wrap.querySelector(".card");
      if (card) { card.classList.add("ok"); setTimeout(() => card.classList.remove("ok"), 2500); }
      pintaStatus();
    };
    ui.procurando = () => { status = { txt: "", cls: "", dots: true, busca: true }; pintaStatus(); };
    ui.oi = (frase) => {
      const antes = status.cls === "ok" ? status.txt + " · " : "";
      status = { txt: `${antes}💬 "${frase}"`, cls: antes ? "ok" : "oi-ok", dots: false };
      pintaStatus();
      const st = wrap.querySelector(".st"); if (st) st.title = frase;
    };

    render();
  }
  if (document.body) montar();
  else document.addEventListener("DOMContentLoaded", montar);
})();
