/* Dibujos que se ven tras las puertas cuando un juego no trae su propia portada. */
{
  const casa = (x, y, w, h, c = "#fff", s = "#b9cff0") =>
    `<path fill="${c}" d="M${x} ${y}h${w}v${h}h-${w}z"/><path fill="${s}" d="M${x + w * .72} ${y}h${w * .28}v${h}h-${w * .28}z"/><path fill="#35508a" d="M${x + w * .2} ${y + 18}h${w * .22}v26h-${w * .22}z"/>`;
  const torre = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})"><path fill="#b39b78" d="M-15 0v-92h30V0z"/><path fill="#84705a" d="M5 0v-92h10V0z"/><path fill="#c9b38e" d="M-19-92h38v-6h-38z"/><path fill="#2b2a33" d="M-7-62v-16a6 6 0 0 1 12 0v16z"/><path fill="#a58a70" d="M-16-98L0-142l16 44z"/><path fill="#7a6552" d="M0-142l16 44H5z"/></g>`;
  const rana = (x, y) => `<g transform="translate(${x} ${y})"><path fill="#1d5c2e" d="M-15 6q-4-12 6-12 2-10 10-10t10 10q8 0 5 12z"/><path fill="#48a04f" d="M-9 4q0-16 10-16t9 16z"/><circle cx="-4" cy="-13" r="3.6" fill="#ffd02e"/><circle cx="6" cy="-13" r="3.6" fill="#ffd02e"/></g>`;
  /* la fuente de la plaza de España: pilar de azulejos, farolas, vaso azul y ranas */
  const fuente = `<ellipse cx="150" cy="342" rx="146" ry="48" fill="#0003"/><path fill="#9a5a34" d="M6 300a144 46 0 0 0 288 0v26a144 46 0 0 1-288 0z"/>
    <g fill="#e6c34a">${[...Array(13)].map((_, i) => { const a = Math.PI * (i + 1) / 14; return `<path d="M${150 - 144 * Math.cos(a) - 7 * Math.sin(a) - 1} ${306 + 46 * Math.sin(a)}h${14 * Math.sin(a) + 2}v13h-${14 * Math.sin(a) + 2}z" fill="${i % 2 ? "#3f8f6b" : "#e6c34a"}"/>`; }).join("")}</g>
    <ellipse cx="150" cy="300" rx="144" ry="46" fill="#dcb894"/><ellipse cx="150" cy="301" rx="124" ry="37" fill="#14258a"/><path fill="#2d52dc" d="M30 309a124 37 0 0 0 240 0q-40-16-120-16t-120 16z"/>
    <g stroke="#9fc4ff" stroke-width="2" fill="none" opacity=".7"><path d="M60 312q16-6 32 0M196 322q18-6 36 0M128 330q14-5 28 0"/></g>
    <path fill="#7c3f22" d="M108 306V184h84v122q-42 12-84 0z"/><path fill="#5a2b18" d="M168 311V184h24v122q-10 4-24 5z"/>
    <path fill="#e6c34a" d="M100 176h100v10H100zM106 284h86v6h-86z"/><path fill="#2f6fb5" d="M104 186h92v6h-92z"/>
    <path fill="#e6c34a" d="M118 272v-42a20 20 0 0 1 40 0v42z"/><path fill="#1f5fb0" d="M123 272v-41a15 15 0 0 1 30 0v41z"/><path fill="#fff" d="M133 268v-26l5-10 5 10v26z"/>
    <path fill="#3f8f6b" d="M172 206h14v66h-14zM118 196h40v6h-40z"/>
    <path fill="#8a4826" d="M122 176v-54h56v54z"/><path fill="#5a2b18" d="M162 176v-54h16v54z"/><path fill="#e6c34a" d="M116 116h68v8h-68z"/><path fill="#2f6fb5" d="M130 134h24v32h-24z"/><path fill="#e6c34a" d="M136 140h12v20h-12z"/><path fill="#8a4826" d="M134 116l6-24h20l6 24z"/>
    <g fill="none" stroke="#15181f" stroke-width="4"><path d="M150 94V58M126 130q-26 6-30-8M174 130q26 6 30-8"/></g>
    ${[[150, 58], [96, 122], [204, 122]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path fill="#fff1b8" d="M-9-26H9L6 0H-6z"/><path fill="#15181f" d="M-12-26L0-40l12 14zM-7-2H7v5H-7zM-1.5-26h3V0h-3z"/></g>`).join("")}
    <g fill="none" stroke="#dff0ff" stroke-width="3" stroke-linecap="round"><path d="M70 296q22-34 40-6M232 296q-20-34-38-6M154 316q-2-22-10-10"/></g>${rana(62, 304)}${rana(240, 304)}${rana(156, 328)}`;
  const D = {
    fuente: `<path fill="#e9dcc4" d="M0 0h300v400H0z"/><path fill="#fff" d="M0 0h300v190H0z"/><path fill="#d3def2" d="M0 176h300v14H0z"/><g fill="#33415e"><path d="M22 20h34v62H22zM244 20h34v62h-34zM24 120h36v62H24z"/></g><path fill="none" stroke="#14181f" stroke-width="3" d="M14 84h50M14 62h50M18 62v22M28 62v22M38 62v22M48 62v22M58 62v22M236 84h50M236 62h50M240 62v22M250 62v22M260 62v22M270 62v22M282 62v22"/><circle cx="254" cy="142" r="32" fill="#2b7a3f"/><path stroke="#5a3a22" stroke-width="7" d="M254 170v30"/><g transform="translate(0 20)">${fuente}</g>`,
    cometa: `<path fill="#2f9be8" d="M0 0h300v400H0z"/><circle cx="62" cy="130" r="34" fill="#fff0a8"/>
      <path fill="#fff" opacity=".9" d="M-20 255q20-34 56-22 22-32 60-8 34-8 40 30zM190 170q12-22 36-14 18-20 42-4 30-4 34 18z"/>
      <path fill="#1270b8" d="M0 290h300v60H0z"/><path fill="#f5cf7a" d="M0 340q150-36 300 6v60H0z"/>
      <path fill="none" stroke="#fff" stroke-width="3" d="M182 178Q150 290 92 352"/>
      <path fill="#e0243a" d="M200 60l62 66-80 54-34-82z"/><path fill="#a91429" d="M200 60l62 66-80 54z"/><path fill="#ffd02e" d="M148 98l114 28-80 54z" opacity=".95"/>
      <path fill="none" stroke="#e0243a" stroke-width="7" stroke-linecap="round" d="M182 180q34 20 8 44t16 48"/>
      <circle cx="84" cy="318" r="12" fill="#6b3a22"/><path fill="#14213f" d="M72 332h24l8 46H64z"/>`,
    molino: `<path fill="#1f6fdc" d="M0 0h300v400H0z"/><path fill="#fff" d="M-10 130q16-30 46-20 20-26 50-4 28-4 30 24zM206 70q12-22 36-14 22-18 42 4 24 0 26 20z"/>
      <path fill="#7f9a52" d="M0 318q150-26 300 0v90H0z"/><path fill="#5d7a3c" d="M0 350q150-30 300 6v50H0z"/>
      <path stroke="#4b3a2e" stroke-width="9" stroke-linecap="round" d="M206 160L292 330"/>
      <path fill="#fff" d="M84 336l6-166h124l6 166q-68 18-136 0z"/><path fill="#c3d2ec" d="M176 170h38l6 166q-20 6-38 8z"/>
      <path fill="#b5502c" d="M80 174l66-92h12l66 92q-72 16-144 0z"/><path fill="#8a3719" d="M152 82h6l66 92q-20 5-40 7z"/><path fill="#6b2a14" d="M143 72h18v12h-18z"/>
      <path fill="#3b241a" d="M136 346v-62h34v62z"/><path fill="#2b2f3d" d="M112 204h20v24h-20z"/>
      <g stroke="#4b3a2e" stroke-linecap="round" fill="none"><path stroke-width="12" d="M100 160L66 156"/><g stroke-width="6"><path d="M66 156L30 40M66 156L178 110M66 156L96 274M66 156L-40 198"/></g><path stroke-width="1.5" d="M30 40L178 110 96 274-40 198z"/></g><circle cx="66" cy="156" r="9" fill="#2f2018"/>
      <ellipse cx="238" cy="362" rx="38" ry="11" fill="#a9a08c"/><path fill="#857c69" d="M200 362v12q38 20 76 0v-12q-38 20-76 0z"/>`,
    ibis: `<path fill="#ff8a4a" d="M0 0h300v400H0z"/><circle cx="90" cy="110" r="46" fill="#ffe0a0"/>
      <path fill="#c65a34" d="M0 260l60-30 50 40 40 130H0z"/><path fill="#8a3420" d="M300 170l-62 30-22 70-40 40-20 90h144z"/><path fill="#6a2416" d="M300 220l-40 40-10 140h50z"/>
      <path fill="#16202e" d="M86 226q60-30 112-14 18-30 40-22 12 6 8 18-10 20-44 30-60 24-116-12z"/><path fill="#22384a" d="M120 220Q96 130 30 92q4 70 66 138zM150 216q16-90 84-120-6 76-44 122z"/>
      <path fill="#e0243a" d="M224 192q16-10 24 4 4 10-6 14-16 0-18-18z"/><path fill="none" stroke="#e0243a" stroke-width="6" stroke-linecap="round" d="M246 200q34 4 40 36"/><circle cx="236" cy="198" r="3" fill="#fff"/>`,
    cobijada: `<path fill="#101a4d" d="M0 0h300v400H0z"/><circle cx="222" cy="84" r="40" fill="#fff3c4"/>${casa(-20, 110, 100, 300, "#8ea4d8", "#50659f")}${casa(228, 150, 100, 260, "#8ea4d8", "#50659f")}
      <path fill="#ffd257" d="M0 128h22v26H0zM248 168h22v26h-22z"/><path fill="#33457f" d="M80 400l36-130h80l32 130z"/>
      <path fill="#05070f" d="M150 92q34 4 42 62 4 40 0 62l-14 26q34 70 42 166H80q8-96 42-166l-14-26q-4-22 0-62 8-58 42-62z"/><path fill="#1c2547" d="M150 92q34 4 42 62 4 40 0 62l-14 26q34 70 42 166h-48q4-110-16-166 18-60-6-150z"/>
      <path fill="#e8b48e" d="M120 150q16-12 34 0v22q-18 10-34 0z"/><path fill="#05070f" d="M116 146h18v32h-18z"/><circle cx="143" cy="161" r="6" fill="#fff"/><circle cx="143" cy="161" r="3.6" fill="#14213f"/><path fill="none" stroke="#33406f" stroke-width="3" d="M122 242q28 10 56 0"/>`,
    gato: `<path fill="#1e57c9" d="M0 0h300v400H0z"/>${torre(226, 190, 1.05)}<path fill="#a08a6c" d="M110 190v-54h22v-10h44v10h34v54z"/>${casa(-10, 200, 110, 220)}${casa(96, 176, 100, 240, "#eaf1fc")}${casa(190, 186, 120, 230)}
      <path fill="#fff" d="M-10 400V316q16-20 32 0 16-20 32 0 16-20 32 0 16-20 32 0 16-20 32 0 16-20 32 0 16-20 32 0 16-20 32 0 16-20 32 0 16-20 32 0v90z"/><path fill="#c6d6f2" d="M-10 352h330v14H-10z"/>
      <path fill="#16161f" d="M86 312q-8-78 40-100 0-20-2-50l26 20h20l24-20q4 30-2 52-4 22-22 28 18 38 14 70z"/><path fill="none" stroke="#16161f" stroke-width="15" stroke-linecap="round" d="M96 302q-62 6-52-50 4-22-12-30"/>
      <circle cx="148" cy="206" r="8" fill="#ffd02e"/><circle cx="176" cy="206" r="8" fill="#ffd02e"/><path fill="#16161f" d="M146 199h4v14h-4zM174 199h4v14h-4z"/><path fill="#f08a9a" d="M158 219h8l-4 5z"/>`,
  };
  D.pueblo = `<path fill="#2f9be8" d="M0 0h300v400H0z"/><circle cx="210" cy="100" r="40" fill="#fff0a8"/>${casa(110, 150, 80, 250)}${casa(30, 210, 100, 200)}${casa(170, 230, 110, 180)}<path fill="#2b7a45" d="M0 350q150-50 300 0v60H0z"/>`;
  window.fuente = `<svg viewBox="0 0 300 400" aria-hidden="true">${fuente}</svg>`;
  window.dibujo = n => `<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${D[n] || D.pueblo}</svg>`;
}
