// Temas dos certificados: cores e cenário de fundo ligados à história de cada medalha.
// Certificado: 1123 x 794. Área livre do texto: x 360..1090; medalha à esquerda (x 70..340).
import { E } from "./medalhas.mjs";

export const W = 1123, H = 794;

function rng(seed) { let a = [...seed].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const f = n => n.toFixed(1);

// ---------- motivos ----------
const M = {
  meandro: (t) => {
    const tile = `<pattern id="mea" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M1 20 H20 V2 H5 V15 H15 V7 H10" fill="none" stroke="${t.acento}" stroke-width="2" opacity=".55"/></pattern>`;
    return `<defs>${tile}</defs><rect x="44" y="44" width="${W - 88}" height="22" fill="url(#mea)"/><rect x="44" y="${H - 66}" width="${W - 88}" height="22" fill="url(#mea)"/>`;
  },
  chamas: (t, r) => {
    let s = `<defs><linearGradient id="fog" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#E25A12" stop-opacity=".55"/><stop offset=".6" stop-color="#F1A21E" stop-opacity=".22"/><stop offset="1" stop-color="#F7D046" stop-opacity="0"/></linearGradient></defs>`;
    for (let i = 0; i < 16; i++) {
      const x = 30 + i * 70 + r() * 30, h = 90 + r() * 120, w = 50 + r() * 40;
      s += `<path d="M${f(x - w)} ${H} Q${f(x - w * .2)} ${f(H - h * .5)} ${f(x + (r() - .5) * 30)} ${f(H - h)} Q${f(x + w * .3)} ${f(H - h * .45)} ${f(x + w)} ${H} Z" fill="url(#fog)"/>`;
    }
    for (let i = 0; i < 70; i++) s += `<circle cx="${f(40 + r() * (W - 80))}" cy="${f(H - 60 - r() * 520)}" r="${f(.8 + r() * 2.2)}" fill="#E8761C" opacity="${f(.15 + r() * .45)}"/>`;
    return s;
  },
  farol: (t, r) => {
    let s = `<defs><radialGradient id="luz" cx="0" cy="0" r="1"><stop offset="0" stop-color="#F7D046" stop-opacity=".45"/><stop offset="1" stop-color="#F7D046" stop-opacity="0"/></radialGradient></defs>`;
    s += `<g transform="translate(${W - 120} 120)">` + [-150, -125, -100, 160, 185, 205].map(a => `<path d="M0 0 L${f(Math.cos(a * Math.PI / 180) * 900)} ${f(Math.sin(a * Math.PI / 180) * 900)} L${f(Math.cos((a + 9) * Math.PI / 180) * 900)} ${f(Math.sin((a + 9) * Math.PI / 180) * 900)} Z" fill="#F7D046" opacity=".09"/>`).join("") + `<circle r="120" fill="url(#luz)"/></g>`;
    s += `<g transform="translate(${W - 120} 120) scale(1.6)" opacity=".45">${E.farol(t.acento)}</g>`;
    for (let k = 0; k < 4; k++) { let d = `M0 ${H - 40 - k * 22}`; for (let x = 0; x <= W; x += 40) d += ` Q${x + 20} ${H - 52 - k * 22 + (r() - .5) * 6} ${x + 40} ${H - 40 - k * 22}`; s += `<path d="${d}" fill="none" stroke="#3C6E9A" stroke-width="2" opacity="${f(.35 - k * .07)}"/>`; }
    return s;
  },
  trigo: (t, r) => {
    const espiga = (x, y, ang, h) => { let g = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})"><path d="M0 0 Q3 ${f(-h / 2)} 0 ${f(-h)}" stroke="${t.acento}" stroke-width="2" fill="none"/>`; for (let i = 0; i < 7; i++) { const yy = -h + 6 + i * 9; g += `<ellipse cx="-5" cy="${yy}" rx="3.2" ry="7" transform="rotate(-25 -5 ${yy})" fill="${t.acento}"/><ellipse cx="5" cy="${yy + 4}" rx="3.2" ry="7" transform="rotate(25 5 ${yy + 4})" fill="${t.acento}"/>`; } return g + "</g>"; };
    let s = `<g opacity=".35">`;
    for (let i = 0; i < 9; i++) s += espiga(80 + i * 16, H - 52, -20 + i * 5, 120 + r() * 50) + espiga(W - 80 - i * 16, H - 52, 20 - i * 5, 120 + r() * 50);
    for (let x = 60; x < W - 60; x += 14) s += `<path d="M${x} ${H - 52} l${f((r() - .5) * 8)} ${f(-10 - r() * 18)}" stroke="${t.acento}" stroke-width="1.4"/>`;
    return s + "</g>";
  },
  louros: (t) => {
    const ramo = (sx) => { let g = `<g transform="translate(${sx > 0 ? 70 : W - 70} ${H - 70}) scale(${sx} 1)"><path d="M0 0 Q90 -10 170 -120" fill="none" stroke="${t.acento}" stroke-width="2.5"/>`; for (let i = 0; i < 11; i++) { const p = i / 10, x = 170 * p - 30 * p * (1 - p) * 2, y = -120 * p * p + 10 * p, rot = -20 - p * 40; g += `<ellipse cx="${f(x)}" cy="${f(y - 9)}" rx="13" ry="5" transform="rotate(${f(rot - 30)} ${f(x)} ${f(y - 9)})" fill="${t.acento}"/><ellipse cx="${f(x + 6)}" cy="${f(y + 7)}" rx="13" ry="5" transform="rotate(${f(rot + 30)} ${f(x + 6)} ${f(y + 7)})" fill="${t.acento}"/>`; } return g + "</g>"; };
    return `<g opacity=".3">${ramo(1)}${ramo(-1)}</g>`;
  },
  nuvens: (t) => {
    const nuvem = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${t.acento}" stroke-width="3" stroke-linecap="round"><path d="M0 0 a14 14 0 1 1 20 -12 a18 18 0 1 1 34 4 a14 14 0 1 1 22 14 H-6"/><path d="M14 -6 a6 6 0 1 0 8 -6"/><path d="M44 -10 a7 7 0 1 0 9 -7"/></g>`;
    return `<g opacity=".4">${nuvem(70, 120, 1.1)}${nuvem(W - 170, 110, 1)}${nuvem(80, H - 90, .9)}${nuvem(W - 180, H - 110, 1.2)}${nuvem(W - 260, 300, .7)}</g>
      <rect x="48" y="48" width="${W - 96}" height="${H - 96}" fill="none" stroke="#8E1B1B" stroke-width="2.5" opacity=".7"/>`;
  },
  colunas: (t) => {
    const col = x => `<g transform="translate(${x} 0)" fill="${t.acento}"><rect x="-26" y="150" width="52" height="10"/><path d="M-30 160 H30 L26 172 H-26 Z"/>${[-16, -6, 4, 14].map(c => `<rect x="${c - 3}" y="172" width="5" height="430" rx="2"/>`).join("")}<rect x="-26" y="602" width="52" height="10"/><rect x="-32" y="612" width="64" height="12"/></g>`;
    return `<g opacity=".18">${col(W - 92)}</g>`;
  },
  estrelas: (t, r) => {
    let s = "";
    for (let i = 0; i < 160; i++) s += `<circle cx="${f(40 + r() * (W - 80))}" cy="${f(40 + r() * (H - 80))}" r="${f(.5 + r() * 1.6)}" fill="#F6E7B5" opacity="${f(.2 + r() * .6)}"/>`;
    for (let i = 0; i < 9; i++) { const x = 60 + r() * (W - 120), y = 60 + r() * (H - 120), k = 5 + r() * 6; s += `<path d="M${f(x)} ${f(y - k)} L${f(x + k * .25)} ${f(y - k * .25)} L${f(x + k)} ${f(y)} L${f(x + k * .25)} ${f(y + k * .25)} L${f(x)} ${f(y + k)} L${f(x - k * .25)} ${f(y + k * .25)} L${f(x - k)} ${f(y)} L${f(x - k * .25)} ${f(y - k * .25)} Z" fill="#F6E7B5" opacity=".7"/>`; }
    s += `<circle cx="${W - 120}" cy="115" r="42" fill="#F6E7B5" opacity=".18"/><circle cx="${W - 105}" cy="105" r="38" fill="${t.papel[1]}"/>`;
    return s;
  },
  pergaminho: (t, r) => { let s = `<g opacity=".12" stroke="${t.tinta}" stroke-width="1">`; for (let y = 90; y < H - 80; y += 18) s += `<path d="M${f(370 + r() * 20)} ${y} L${f(W - 70 - r() * 60)} ${y}" stroke-dasharray="${f(20 + r() * 40)} 4 ${f(5 + r() * 20)} 3"/>`; return s + "</g>"; },
  marmore: (t, r) => { let s = `<g fill="none" stroke="#8F96A3">`; for (let i = 0; i < 14; i++) { let x = r() * W, y = r() * H, d = `M${f(x)} ${f(y)}`; for (let k = 0; k < 6; k++) { x += (r() - .3) * 140; y += (r() - .5) * 90; d += ` T${f(x)} ${f(y)}`; } s += `<path d="${d}" stroke-width="${f(.6 + r() * 2)}" opacity="${f(.12 + r() * .2)}"/>`; } return s + "</g>"; },
  hieroglifos: (t, r) => {
    const g = [
      (x, y) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="none" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2.5"/><path d="M${x - 4} ${y + 5} q2 8 -4 10" fill="none" stroke-width="2"/>`,
      (x, y) => `<path d="M${x - 10} ${y} q5 -6 10 0 t10 0" fill="none" stroke-width="2"/><path d="M${x - 10} ${y + 7} q5 -6 10 0 t10 0" fill="none" stroke-width="2"/>`,
      (x, y) => `<circle cx="${x}" cy="${y - 6}" r="4" fill="none" stroke-width="2"/><path d="M${x} ${y - 2} V${y + 12} M${x - 6} ${y + 2} H${x + 6}" stroke-width="2"/>`,
      (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2"/>`,
      (x, y) => `<path d="M${x} ${y + 10} V${y - 10} q8 2 6 10" fill="none" stroke-width="2"/>`,
      (x, y) => `<path d="M${x - 8} ${y + 8} L${x} ${y - 8} L${x + 8} ${y + 8} Z" fill="none" stroke-width="2"/>`,
      (x, y) => `<path d="M${x - 9} ${y + 6} q4 -14 12 -10 q4 2 6 -4 M${x - 2} ${y - 4} l0 10 M${x + 4} ${y - 3} l0 9" fill="none" stroke-width="2"/>`,
      (x, y) => `<rect x="${x - 8}" y="${y - 5}" width="16" height="10" rx="5" fill="none" stroke-width="2"/>`,
    ];
    let s = `<g stroke="${t.suave}" fill="${t.suave}" opacity=".38">`;
    for (const y of [62]) for (let x = 70; x < W - 60; x += 28) s += g[Math.floor(r() * g.length)](x, y);
    for (const x of [62, W - 62]) for (let y = 100; y < H - 90; y += 30) s += g[Math.floor(r() * g.length)](x, y);
    return s + `</g><g opacity=".06" fill="${t.tinta}"><rect x="0" y="0" width="${W}" height="${H}" filter="url(#grao)"/></g><defs><filter id="grao"><feTurbulence baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.4 -.4"/></filter></defs>`;
  },
  mapa: (t, r) => {
    let s = `<g stroke="${t.suave}" fill="none" opacity=".18" stroke-width="1">`;
    for (let x = 60; x < W; x += 70) s += `<path d="M${x} 40 Q${x + 18} ${H / 2} ${x} ${H - 40}"/>`;
    for (let y = 70; y < H; y += 60) s += `<path d="M40 ${y} Q${W / 2} ${y + 14} ${W - 40} ${y}"/>`;
    s += "</g>";
    const ilha = (cx, cy, R) => { let d = ""; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, rr = R * (.7 + r() * .5); d += (i ? " L" : "M") + f(cx + Math.cos(a) * rr * 1.5) + " " + f(cy + Math.sin(a) * rr); } return `<path d="${d} Z" fill="${t.acento}" opacity=".1" stroke="${t.suave}" stroke-opacity=".35"/>`; };
    s += ilha(430, 640, 50) + ilha(1000, 520, 60) + ilha(560, 120, 30);
    s += `<path d="M380 600 C520 520 640 690 820 600 S960 470 1030 380" fill="none" stroke="#8E1B1B" stroke-width="2.5" stroke-dasharray="7 7" opacity=".45"/><circle cx="380" cy="600" r="5" fill="#8E1B1B" opacity=".5"/><path d="M1024 372 l12 -14 M1024 358 l12 14" stroke="#8E1B1B" stroke-width="3" opacity=".55"/>`;
    s += `<g transform="translate(${W - 110} 112) scale(1.3)" opacity=".4">${E.bussola(t.suave)}</g>`;
    return s;
  },
  geometria: (t, r) => {
    let s = `<g fill="none" stroke="${t.suave}" stroke-width="1.3" opacity=".22">`;
    s += `<circle cx="${W - 150}" cy="150" r="80"/><path d="M${W - 230} 150 H${W - 70} M${W - 150} 150 L${W - 93} 93"/><path d="M${W - 230} 150 L${W - 150} 70 L${W - 70} 150"/>`;
    s += `<path d="M380 700 L520 560 L560 700 Z"/><path d="M520 560 V700" stroke-dasharray="4 4"/><circle cx="470" cy="660" r="30"/>`;
    s += `<path d="M${W - 260} 640 L${W - 80} 600"/><path d="M${W - 175} 622 L${W - 190} 660 H${W - 160} Z"/><circle cx="${W - 245}" cy="626" r="14"/>`;
    s += `<path d="M420 120 A120 120 0 0 1 600 80"/><path d="M420 120 L600 80"/>`;
    s += `</g><g font-family="Georgia,serif" font-style="italic" fill="${t.suave}" opacity=".25" font-size="26"><text x="${W - 200}" y="270">πr²</text><text x="400" y="540">Δ</text><text x="${W - 300}" y="570">F·d = F'·d'</text><text x="620" y="110">a² + b² = c²</text></g>`;
    return s;
  },
  escudos: (t) => { let s = `<g opacity=".22">`; for (let x = 110; x < W - 60; x += 76) s += `<g transform="translate(${x} ${H - 110}) scale(.55)">${E.lambda(t.acento)}</g>`; return s + "</g>"; },
  arcos: (t) => { let s = `<g fill="none" stroke="${t.acento}" stroke-width="3" opacity=".22">`; for (let x = 380; x < W - 60; x += 90) s += `<path d="M${x} ${H - 52} V${H - 150} Q${x + 40} ${H - 200} ${x + 80} ${H - 150} V${H - 52}"/><path d="M${x + 36} ${H - 192} h8 v10 h-8 Z" fill="${t.acento}"/>`; s += `<path d="M370 ${H - 52} H${W - 60}" stroke-width="4"/></g>`; s += `<g transform="translate(${W - 120} 118) scale(1.4)" opacity=".3">${E.portal(t.acento)}</g>`; return s; },
  romano: (t) => `${M.louros(t)}<g font-family="Georgia,serif" font-weight="700" fill="${t.acento}" opacity=".16" font-size="64" letter-spacing="6"><text x="${W - 70}" y="130" text-anchor="end">SPQR</text></g>`,
  constelacao: (t, r) => {
    const pts = [[820, 90], [870, 120], [930, 105], [960, 150], [1010, 130], [900, 170], [940, 210], [1000, 220], [860, 200]];
    let s = `<g opacity=".5"><path d="M820 90 L870 120 L930 105 L960 150 L1010 130 M870 120 L900 170 L960 150 M900 170 L940 210 L1000 220 M900 170 L860 200" stroke="${t.suave}" stroke-width="1" fill="none" opacity=".6"/>` + pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${t.acento}"/>`).join("") + "</g>";
    s += `<g opacity=".28" fill="#2E6B3A">`; for (let i = 0; i < 26; i++) { const lado = i % 2, x = lado ? W - 60 - r() * 150 : 60 + r() * 150, y = H - 60 - r() * 140; s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(10 + r() * 8)}" ry="5" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"/>`; } return s + "</g>";
  },
  pista: (t) => { let s = `<g fill="none" stroke="${t.acento}" stroke-width="2" opacity=".25">`; for (let k = 0; k < 5; k++) s += `<path d="M370 ${H - 60 - k * 16} Q${W / 2 + 120} ${H - 90 - k * 16} ${W - 60} ${H - 150 - k * 20}"/>`; return s + `</g><g font-family="Georgia,serif" font-weight="700" fill="${t.acento}" opacity=".12" font-size="140"><text x="${W - 80}" y="210" text-anchor="end">42</text></g>`; },
  doze: (t) => { let s = `<g fill="${t.acento}" opacity=".35">`; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2, x = 725 + Math.cos(a) * 230, y = 430 + Math.sin(a) * 230; s += `<path d="M${f(x)} ${f(y - 9)} L${f(x + 2.6)} ${f(y - 2.8)} L${f(x + 9)} ${f(y - 2.8)} L${f(x + 4)} ${f(y + 1.6)} L${f(x + 5.8)} ${f(y + 8)} L${f(x)} ${f(y + 4.2)} L${f(x - 5.8)} ${f(y + 8)} L${f(x - 4)} ${f(y + 1.6)} L${f(x - 9)} ${f(y - 2.8)} L${f(x - 2.6)} ${f(y - 2.8)} Z"/>`; } return s + "</g>"; },
  penas: (t, r) => { let s = `<g opacity=".3">`; for (let i = 0; i < 12; i++) { const x = 380 + r() * (W - 460), y = 80 + r() * (H - 200), a = -60 + r() * 120, k = .7 + r() * .7; s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${f(k)})"><path d="M0 -40 Q16 -10 0 40 Q-16 -10 0 -40 Z" fill="#E8761C"/><path d="M0 -38 V44" stroke="#8E2A0C" stroke-width="1.5"/></g>`; } return s + "</g>"; },
  sakura: (t, r) => {
    const flor = (x, y, k) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-7" rx="5" ry="7.5" transform="rotate(${a})" fill="#F2A7B8"/>`).join("")}<circle r="2.4" fill="#C8102E"/></g>`;
    let s = `<circle cx="${W - 230}" cy="380" r="170" fill="#C8102E" opacity=".09"/>`;
    s += `<path d="M${W - 40} ${H - 60} C${W - 120} ${H - 110} ${W - 150} ${H - 190} ${W - 200} ${H - 260} M${W - 130} ${H - 140} C${W - 90} ${H - 200} ${W - 70} ${H - 260} ${W - 60} ${H - 330}" stroke="#3A2A22" stroke-width="6" fill="none" stroke-linecap="round" opacity=".5"/>`;
    for (let i = 0; i < 22; i++) s += flor(W - 55 - r() * 170, H - 90 - r() * 260, .8 + r() * .8);
    for (let i = 0; i < 24; i++) { const x = 380 + r() * (W - 440), y = 250 + r() * (H - 330); s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="4" ry="6.5" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="#F2A7B8" opacity="${f(.35 + r() * .4)}"/>`; }
    return s;
  },
  noite: (t, r) => `<defs><radialGradient id="lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F6C453" stop-opacity=".5"/><stop offset="1" stop-color="#F6C453" stop-opacity="0"/></radialGradient></defs><circle cx="205" cy="420" r="260" fill="url(#lamp)"/>` + M.estrelas(t, r).replace(/<circle cx="\d+" cy="115"[^>]*\/><circle cx="\d+" cy="105"[^>]*\/>/, ""),
  selo: (t, ch) => `<g transform="translate(${W - 150} 560) rotate(-6)"><rect x="-34" y="-34" width="68" height="68" rx="6" fill="none" stroke="#B4141E" stroke-width="4" opacity=".85"/><rect x="-28" y="-28" width="56" height="56" rx="4" fill="#B4141E" opacity=".82"/><text y="16" text-anchor="middle" font-family="'Noto Serif CJK SC','Songti SC','SimSun',serif" font-weight="700" font-size="42" fill="#FBEFE2">${ch}</text></g>`,
};

// ---------- tema de cada medalha ----------
const T = (papel, tinta, suave, nome, acento, motivos, extra = {}) => ({ papel, tinta, suave, nome, acento, motivos, ...extra });
export const TEMAS = {
  prometeu:    T(["#FFF8EC", "#FBE6C6", "#F2BE83"], "#3A1A08", "#6B3A1A", "#7A1E0E", "#B5471B", ["chamas"]),
  alexandria:  T(["#F6FAFD", "#DFEBF4", "#BCD1E2"], "#0B2A4A", "#3C5A78", "#0B2A5B", "#A8812F", ["farol"]),
  cincinato:   T(["#FCF8EA", "#F2E8C6", "#DDCB90"], "#2F2A14", "#5C5230", "#1E5A32", "#8A6D1C", ["trigo"]),
  confucio:    T(["#FFF8EC", "#F7E7CA", "#E8CB9C"], "#3A1010", "#6B2A1A", "#8E1B1B", "#B8892B", ["nuvens"], { selo: "師" }),
  platao:      T(["#FCFBF8", "#EFEBE2", "#DAD3C2"], "#22201A", "#55503F", "#0B2A5B", "#A38A4A", ["meandro", "colunas", "marmore"]),
  minerva:     T(["#17284A", "#0E1A36", "#070E20"], "#F2E6C4", "#C8BFA4", "#F6D77A", "#E3B341", ["estrelas"], { escuro: true }),
  aristoteles: T(["#F8F2E4", "#EBDDBE", "#D7C190"], "#2A2214", "#5C4E30", "#3D2B6B", "#8A6D1C", ["meandro", "pergaminho"]),
  temis:       T(["#FBFBFC", "#EEEFF2", "#D6D9DF"], "#1E2128", "#4E5360", "#1E2128", "#8A7A4A", ["marmore"]),
  roseta:      T(["#ECE5D6", "#DACFB8", "#C1B08F"], "#2A2218", "#5A4C38", "#3E2A14", "#8C6A3A", ["hieroglifos"]),
  marcopolo:   T(["#F9F0DA", "#EDDDB5", "#D7C086"], "#2C2414", "#5C4C2C", "#0E5E6F", "#9A6B12", ["mapa"]),
  arquimedes:  T(["#F7F5ED", "#E9E4D3", "#D3CAAD"], "#1F2A3A", "#4A5568", "#1252C5", "#B8892B", ["geometria"]),
  agoge:       T(["#F8EEE5", "#ECD6C4", "#D5B193"], "#2C1410", "#5C3428", "#7A0E0E", "#9A6B12", ["meandro", "escudos"]),
  jano:        T(["#F6F8FC", "#E4EAF4", "#CAD5E7"], "#16233A", "#45556E", "#1252C5", "#8A7A4A", ["arcos"]),
  centuriao:   T(["#FCF4E7", "#F1DEC1", "#DEBC8B"], "#2C1410", "#5C3A28", "#8E1B1B", "#B8892B", ["romano"]),
  quiron:      T(["#F3F6ED", "#E0E9D3", "#C0D1A9"], "#1B2A16", "#435A3A", "#1E5A32", "#8A7A3A", ["constelacao"]),
  legionario:  T(["#F8ECE5", "#ECD0C1", "#D4A78F"], "#2C1410", "#5C3428", "#7A0E0E", "#B8892B", ["romano"]),
  fidipides:   T(["#F5F9FD", "#E3EDF8", "#C5D7ED"], "#14233A", "#43546E", "#1252C5", "#B8892B", ["pista", "louros"]),
  hercules:    T(["#F9F0DD", "#EEDAB1", "#D8B778"], "#2C2010", "#5C4A2A", "#5B4636", "#9A6B12", ["meandro", "doze"]),
  fenix:       T(["#FFF5EA", "#FDDBB8", "#F5AA6C"], "#3A1608", "#6E3418", "#B23A0C", "#C2410C", ["chamas", "penas"]),
  bushido:     T(["#FCF9F2", "#F2EBDC", "#E1D4B9"], "#1A1A1A", "#4A4540", "#1A1A1A", "#C8102E", ["sakura"], { selo: "武" }),
  nightingale: T(["#182641", "#0F1A33", "#080E20"], "#F3EAD3", "#C9C0A8", "#F6D77A", "#E5A524", ["noite"], { escuro: true }),
};

export function cenario(id, emblema) {
  const t = TEMAS[id], r = rng(id);
  const fundo = t.motivos.map(m => M[m](t, r)).join("");
  const marca = `<g transform="translate(725 430) scale(5.2)" opacity="${t.escuro ? .07 : .06}">${E[emblema](t.escuro ? "#FFFFFF" : t.tinta)}</g>`;
  const frente = t.selo ? M.selo(t, t.selo) : "";
  return { fundo: marca + fundo, frente };
}
