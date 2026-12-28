// Gera certificado-medalha.html (página do site): certificado + discurso de cada medalha.
// node medalhas/gerar-pagina.mjs
import fs from "node:fs";
import { execSync } from "node:child_process";
import { MEDALHAS, NIVEIS, svgMedalha } from "./medalhas.mjs";
import { DISCURSOS, MARCAS } from "./discursos.mjs";
import { TEMAS, cenario } from "./temas.mjs";

const raiz = new URL("../", import.meta.url).pathname;
// logo pequena embutida (o SVG precisa dela dentro para exportar PNG)
execSync(`python3 -c "from PIL import Image; im=Image.open('${raiz}logo-gip.png').convert('RGBA'); im.thumbnail((260,260)); im.save('/tmp/logo-cert.png', optimize=True)"`);
const LOGO = "data:image/png;base64," + fs.readFileSync("/tmp/logo-cert.png").toString("base64");

const SVGS = {};
for (const m of MEDALHAS) {
  if (m.graus) [0, 1, 2].forEach(g => SVGS[m.id + "-" + g] = svgMedalha(m, g));
  else SVGS[m.id] = svgMedalha(m);
}
for (const m of MEDALHAS) if (!DISCURSOS[m.id]) throw new Error("sem discurso: " + m.id);
const CENAS = {}; for (const m of MEDALHAS) CENAS[m.id] = { ...TEMAS[m.id], ...cenario(m.id, m.emblema) };
const DADOS = MEDALHAS.map(({ id, nome, nivel, lema, premia, porque, graus }) => ({ id, nome, nivel, lema, premia, porque, graus }));

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Certificado de Medalha · GIP</title>
<link rel="icon" href="/logo-gip.png">
<style>
:root{--bg:#05070B;--bg2:#081323;--panel:#0C1626;--line:#1A2840;--blue:#1252C5;--blue2:#0066FF;--text:#F2F5FA;--muted:#8C97A8;--soft:#C0C7D1;--gold:#E3B341}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);color:var(--text);font:14px/1.5 Inter,system-ui,sans-serif;background-image:radial-gradient(ellipse at 50% -10%,#1252c533,transparent 60%)}
.wrap{max-width:1400px;margin:0 auto;padding:22px 18px 50px;display:grid;grid-template-columns:340px 1fr;gap:20px}
header{grid-column:1/-1;display:flex;align-items:center;gap:14px}
header img{width:48px}header h1{font:700 26px Georgia,serif}header p{color:var(--muted);font-size:13px}
.painel{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:18px;align-self:start;position:sticky;top:16px}
label{display:block;font-size:11px;color:var(--soft);font-weight:700;text-transform:uppercase;letter-spacing:.6px;margin:14px 0 6px}
label:first-child{margin-top:0}
input,select{width:100%;background:var(--bg2);border:1px solid var(--line);border-radius:10px;padding:9px 11px;color:var(--text);font:inherit;outline:none}
input:focus,select:focus{border-color:var(--blue2)}
.linha{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.btns{display:grid;gap:8px;margin-top:18px}
.btn{border:1px solid var(--line);background:#111D31;color:var(--text);border-radius:10px;padding:10px 14px;font-weight:600;cursor:pointer;font:inherit;font-weight:600}
.btn:hover{border-color:#2a3d5e;background:#16243c}.btn.pri{background:var(--blue);border-color:var(--blue)}.btn.pri:hover{background:var(--blue2)}
.graus{display:flex;gap:6px}.graus button{flex:1;padding:7px;border-radius:8px;border:1px solid var(--line);background:var(--bg2);color:var(--soft);cursor:pointer;font:inherit;font-size:12px}
.graus button.on{border-color:var(--gold);color:var(--gold)}
.dica{font-size:12px;color:var(--muted);margin-top:6px}
.prev{background:#0a1220;border:1px solid var(--line);border-radius:14px;padding:16px}
.prev svg.cert{width:100%;height:auto;display:block;border-radius:4px;box-shadow:0 20px 60px #000a}
.disc{margin-top:18px;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:18px}
.disc h2{font:700 20px Georgia,serif;margin-bottom:10px;display:flex;align-items:center;gap:10px}
.disc h2 .btn{margin-left:auto;font-size:13px;padding:7px 12px}
.disc p{color:var(--soft);margin-bottom:10px;font-size:15px;line-height:1.65}
.disc p b{color:var(--text)}
.toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#111D31;border:1px solid var(--line);border-radius:10px;padding:10px 16px}
@media(max-width:900px){.wrap{grid-template-columns:1fr}.painel{position:static}}
@media print{@page{size:A4 landscape;margin:0}
  body{background:#fff}.wrap>*:not(.prev),header,.disc,.toast{display:none!important}
  .wrap{display:block;padding:0;max-width:none}.prev{border:0;padding:0;background:none}
  .prev svg.cert{width:297mm;height:210mm;box-shadow:none;border-radius:0;page-break-after:always}}
</style>
</head>
<body>
<div class="wrap">
  <header><img src="/logo-gip.png" alt=""><div><h1>Certificado de Medalha</h1><p>Escolha a medalha, preencha o nome e baixe o certificado. O discurso de entrega já sai com o nome.</p></div></header>
  <div class="painel">
    <label>Medalha</label><select id="med"></select>
    <div id="grauBox"><label>Grau</label><div class="graus" id="graus"></div></div>
    <label>Patente / cargo do oficial</label><input id="pat" placeholder="Ex.: 2º Tenente" maxlength="40">
    <label>Nome do oficial</label><input id="nome" placeholder="Ex.: Tommy Napier" maxlength="48">
    <label>Data da entrega</label><input id="data" type="date">
    <div class="linha">
      <div><label>Assinatura 1</label><input id="ass1" placeholder="Nome" maxlength="36"></div>
      <div><label>Cargo</label><input id="car1" value="Comando GIP" maxlength="30"></div>
    </div>
    <div class="linha">
      <div><label>Assinatura 2</label><input id="ass2" placeholder="Nome" maxlength="36"></div>
      <div><label>Cargo</label><input id="car2" value="Sub Comando GIP" maxlength="30"></div>
    </div>
    <label>Nº do certificado</label><input id="num" maxlength="24">
    <div class="btns">
      <button class="btn pri" id="png">⬇️ Baixar imagem (PNG)</button>
      <button class="btn" id="pdf">🖨️ Salvar em PDF / imprimir</button>
    </div>
    <p class="dica">No PDF, escolha "Salvar como PDF" e o formato paisagem.</p>
  </div>
  <div>
    <div class="prev" id="prev"></div>
    <div class="disc"><h2>🎙️ Discurso de entrega <button class="btn" id="copiar">📋 Copiar</button></h2><div id="disc"></div></div>
  </div>
</div>
<script>
const MEDALHAS = ${JSON.stringify(DADOS)};
const NIVEIS = ${JSON.stringify(NIVEIS)};
const SVGS = ${JSON.stringify(SVGS)};
const DISCURSOS = ${JSON.stringify(DISCURSOS)};
const MARCAS = ${JSON.stringify(MARCAS)};
const CENAS = ${JSON.stringify(CENAS)};
const LOGO = "${LOGO}";
const GRAUS = ["bronze", "prata", "ouro"];
const COR = { ouro:{a:"#A87A1E",b:"#E3B341",c:"#F6E7B5"}, prata:{a:"#6B7686",b:"#AEB7C3",c:"#E6EAEF"}, bronze:{a:"#7E4A1E",b:"#C47A3A",c:"#F0D3B5"} };
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
const S = { med: MEDALHAS[0].id, grau: 0 };

function metal(m) { return m.nivel === "maxima" ? "ouro" : m.nivel === "rara" ? "prata" : m.graus ? GRAUS[S.grau] : "bronze"; }
function dataExtenso(v) {
  const d = v ? new Date(v + "T12:00:00") : new Date();
  return d.toLocaleDateString("pt-BR", { day:"numeric", month:"long", year:"numeric" });
}
function quebrar(txt, max) { const p = txt.split(" "), l = []; let a = ""; for (const w of p) { if ((a + " " + w).trim().length > max) { l.push(a.trim()); a = w; } else a += " " + w; } if (a.trim()) l.push(a.trim()); return l; }

function rosacea(cx, cy, R, A, n, voltas, cor, op, w) {
  let s = "";
  for (let k = 0; k < voltas; k++) {
    let d = "";
    for (let i = 0; i <= 360; i++) { const a = i * Math.PI / 180, r = R + A * Math.sin(n * a + k * Math.PI / voltas * 2); d += (i ? "L" : "M") + (cx + Math.cos(a) * r).toFixed(1) + " " + (cy + Math.sin(a) * r).toFixed(1); }
    s += \`<path d="\${d}Z" fill="none" stroke="\${cor}" stroke-width="\${w}" opacity="\${op}"/>\`;
  }
  return s;
}
function guilhoche(x1, x2, y, cor, op) {
  let s = "";
  for (let k = 0; k < 3; k++) { let d = ""; for (let x = x1; x <= x2; x += 2) { const yy = y + 5 * Math.sin((x - x1) / 9 + k * 2.1) * Math.cos((x - x1) / 41); d += (x === x1 ? "M" : "L") + x + " " + yy.toFixed(1); } s += \`<path d="\${d}" fill="none" stroke="\${cor}" stroke-width=".8" opacity="\${op}"/>\`; }
  return s;
}
function lacre(cx, cy, t) {
  const cera = t.escuro ? "#B8892B" : (t.lacre || "#9E1B22");
  let d = ""; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, r = 38 + (i % 2 ? 3.5 : -1) + Math.sin(i * 1.7) * 1.5; d += (i ? "L" : "M") + (cx + Math.cos(a) * r).toFixed(1) + " " + (cy + Math.sin(a) * r).toFixed(1); }
  return \`<g><path d="M\${cx - 16} \${cy + 22} L\${cx - 30} \${cy + 74} L\${cx - 20} \${cy + 66} L\${cx - 10} \${cy + 78} L\${cx - 2} \${cy + 26} Z" fill="\${t.acento}"/><path d="M\${cx + 16} \${cy + 22} L\${cx + 30} \${cy + 74} L\${cx + 20} \${cy + 66} L\${cx + 10} \${cy + 78} L\${cx + 2} \${cy + 26} Z" fill="\${t.acento}" opacity=".85"/>
    <radialGradient id="cera" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="\${cera}" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
    <path d="\${d}Z" fill="\${cera}"/><path d="\${d}Z" fill="url(#cera)"/>
    <circle cx="\${cx}" cy="\${cy}" r="28" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="2"/><circle cx="\${cx}" cy="\${cy}" r="25" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1"/>
    <text x="\${cx}" y="\${cy + 7}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="20" letter-spacing="1" fill="#000" fill-opacity=".35">GIP</text>
    <text x="\${cx}" y="\${cy + 6}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="20" letter-spacing="1" fill="#fff" fill-opacity=".55">GIP</text>
    <text x="\${cx}" y="\${cy - 12}" text-anchor="middle" font-size="7" fill="#fff" fill-opacity=".5">★ ★ ★</text><text x="\${cx}" y="\${cy + 21}" text-anchor="middle" font-family="Georgia,serif" font-size="6.5" letter-spacing="1.5" fill="#fff" fill-opacity=".5">BRAVA</text></g>\`;
}
function coroaLouros(cx, cy, R, cor) {
  let s = \`<g fill="\${cor}" opacity=".55">\`;
  for (const lado of [-1, 1]) for (let i = 0; i < 13; i++) {
    const ang = (90 + lado * (18 + i * 10)) * Math.PI / 180, x = cx + Math.cos(ang) * R, y = cy + Math.sin(ang) * R, rot = (90 + lado * (18 + i * 10)) + (lado > 0 ? 90 : -90);
    s += \`<ellipse cx="\${(x + Math.cos(ang) * 7).toFixed(1)}" cy="\${(y + Math.sin(ang) * 7).toFixed(1)}" rx="11" ry="4.2" transform="rotate(\${(rot + lado * 35).toFixed(0)} \${(x + Math.cos(ang) * 7).toFixed(1)} \${(y + Math.sin(ang) * 7).toFixed(1)})"/><ellipse cx="\${(x - Math.cos(ang) * 7).toFixed(1)}" cy="\${(y - Math.sin(ang) * 7).toFixed(1)}" rx="11" ry="4.2" transform="rotate(\${(rot - lado * 35).toFixed(0)} \${(x - Math.cos(ang) * 7).toFixed(1)} \${(y - Math.sin(ang) * 7).toFixed(1)})"/>\`;
  }
  return s + \`<path d="M\${cx - 10} \${cy + R + 6} Q\${cx} \${cy + R - 4} \${cx + 10} \${cy + R + 6}" stroke="\${cor}" stroke-width="3" fill="none"/></g>\`;
}
const arabesco = (x, y, sx, cor) => \`<g transform="translate(\${x} \${y}) scale(\${sx} 1)" fill="none" stroke="\${cor}" stroke-width="1.3" stroke-linecap="round"><path d="M0 0 C20 -10 40 8 62 0 C74 -5 82 -12 92 -6 C98 -2 96 5 90 5 C85 5 84 -1 88 -2"/><path d="M30 2 C36 10 46 10 50 4"/><circle cx="0" cy="0" r="2" fill="\${cor}"/></g>\`;

function certificado(m, o) {
  const t = CENAS[m.id], k = COR[metal(m)], W = 1123, H = 794;
  const medSvg = SVGS[m.graus ? m.id + "-" + o.grau : m.id].replace(/ width="200" height="300"/, "").replace("<svg ", '<svg x="70" y="168" width="270" height="405" ');
  const nome = o.nome || "Nome do Oficial";
  const fsNome = nome.length > 30 ? 36 : nome.length > 22 ? 44 : 52;
  const grauTxt = m.graus ? " · Grau " + GRAUS[o.grau][0].toUpperCase() + GRAUS[o.grau].slice(1) : "";
  const premia = quebrar(m.premia, 70);
  const frase = (m.porque.match(/^.+?[.!?](?=\\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ"“])/) || [m.porque])[0];
  let origem = quebrar(frase, 92); if (origem.length > 2) { origem = origem.slice(0, 2); origem[1] = origem[1].replace(/[\\s,;:]*$/, "") + "…"; }
  const cx = 725, y0 = o.patente ? 352 : 340, ly = y0 + 18;
  const yP = 512, yO = yP + premia.length * 24 + 6, yD = yO + origem.length * 19 + 20;
  const ink = t.escuro ? "#FFFFFF" : t.acento;
  const canto = (x, y, sx, sy) => \`<g transform="translate(\${x} \${y}) scale(\${sx} \${sy})" fill="none" stroke="\${t.acento}" stroke-width="2"><path d="M0 70 L0 0 L70 0"/><path d="M10 58 L10 10 L58 10"/><circle cx="10" cy="10" r="5" fill="\${t.acento}"/><path d="M24 24 Q46 10 68 24 M24 24 Q10 46 24 68"/><path d="M24 24 L40 40" stroke-width="1.2"/><circle cx="44" cy="44" r="3" fill="\${t.acento}"/></g>\`;
  const T = (x, y, txt, at) => \`<text x="\${x}" y="\${y}" text-anchor="middle" \${at}>\${txt}</text>\`;
  return \`<svg class="cert" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 \${W} \${H}" width="\${W}" height="\${H}">
  <defs>
    <radialGradient id="pap" cx=".55" cy=".45" r=".8"><stop offset="0" stop-color="\${t.papel[0]}"/><stop offset=".72" stop-color="\${t.papel[1]}"/><stop offset="1" stop-color="\${t.papel[2]}"/></radialGradient>
    <linearGradient id="faixa" x1="0" x2="1"><stop offset="0" stop-color="\${t.acento}" stop-opacity="0"/><stop offset=".5" stop-color="\${t.acento}"/><stop offset="1" stop-color="\${t.acento}" stop-opacity="0"/></linearGradient>
    <linearGradient id="painel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="\${t.acento}" stop-opacity=".1"/><stop offset=".5" stop-color="\${t.acento}" stop-opacity=".04"/><stop offset="1" stop-color="\${t.acento}" stop-opacity=".12"/></linearGradient>
  </defs>
  <rect width="\${W}" height="\${H}" fill="url(#pap)"/>
  \${t.fundo}
  \${rosacea(cx, 420, 210, 14, 18, 6, ink, t.escuro ? .07 : .09, .7)}
  \${rosacea(70, 70, 46, 6, 12, 4, ink, .25, .6)}\${rosacea(W - 70, 70, 46, 6, 12, 4, ink, .25, .6)}\${rosacea(70, H - 70, 46, 6, 12, 4, ink, .25, .6)}\${rosacea(W - 70, H - 70, 46, 6, 12, 4, ink, .25, .6)}
  <rect x="16" y="16" width="\${W - 32}" height="\${H - 32}" fill="none" stroke="\${t.acento}" stroke-width="4"/>
  <rect x="25" y="25" width="\${W - 50}" height="\${H - 50}" fill="none" stroke="\${t.acento}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray=".1 7" opacity=".8"/>
  <rect x="33" y="33" width="\${W - 66}" height="\${H - 66}" fill="none" stroke="\${k.b}" stroke-width="1.3"/>
  <rect x="38" y="38" width="\${W - 76}" height="\${H - 76}" fill="none" stroke="\${t.acento}" stroke-width=".6" opacity=".6"/>
  \${canto(44, 44, 1, 1)}\${canto(W - 44, 44, -1, 1)}\${canto(44, H - 44, 1, -1)}\${canto(W - 44, H - 44, -1, -1)}
  <rect x="62" y="96" width="286" height="\${H - 192}" rx="14" fill="url(#painel)" stroke="\${t.acento}" stroke-opacity=".45" stroke-width="1.2"/>
  <rect x="70" y="104" width="270" height="\${H - 208}" rx="10" fill="none" stroke="\${t.acento}" stroke-opacity=".3" stroke-width=".8" stroke-dasharray="3 3"/>
  \${rosacea(205, 432, 112, 8, 24, 5, t.acento, .22, .6)}
  \${coroaLouros(205, 432, 104, t.acento)}
  \${guilhoche(100, 310, 610, t.acento, .5)}
  \${T(205, 132, "CONDECORAÇÃO", \`font-family="Georgia,serif" font-size="12" letter-spacing="4" fill="\${t.suave}"\`)}
  \${T(205, 150, esc(NIVEIS[m.nivel].nome.toUpperCase()), \`font-family="Georgia,serif" font-weight="700" font-size="11" letter-spacing="3" fill="\${t.acento}"\`)}
  <image href="\${LOGO}" x="\${cx - 44}" y="48" width="88" height="88"/>
  \${T(cx, 158, "GRUPAMENTO DE INSTRUÇÃO POLICIAL · DEPARTAMENTO DE POLÍCIA BRAVA", \`font-family="Georgia,serif" font-size="11.5" letter-spacing="3" fill="\${t.suave}"\`)}
  \${T(cx, 206, "CERTIFICADO DE CONDECORAÇÃO", \`font-family="Georgia,serif" font-weight="700" font-size="31" letter-spacing="3" fill="\${t.tinta}"\`)}
  <rect x="\${cx - 230}" y="220" width="460" height="2.5" fill="url(#faixa)"/>
  <path d="M\${cx - 8} 221 L\${cx} 213 L\${cx + 8} 221 L\${cx} 229 Z" fill="\${t.acento}"/>
  \${arabesco(cx - 82, 262, -1, t.acento)}\${arabesco(cx + 82, 262, 1, t.acento)}
  \${T(cx, 268, "A GIP confere a", \`font-family="Georgia,serif" font-style="italic" font-size="19" fill="\${t.suave}"\`)}
  \${o.patente ? T(cx, 300, esc(o.patente.toUpperCase()), \`font-family="Georgia,serif" font-size="16" letter-spacing="3" fill="\${t.suave}"\`) : ""}
  \${T(cx, y0, esc(nome), \`font-family="Georgia,'Times New Roman',serif" font-style="italic" font-weight="700" font-size="\${fsNome}" fill="\${t.nome}"\`)}
  \${guilhoche(cx - 270, cx + 270, ly, t.acento, .55)}
  \${T(cx, 404, "a", \`font-family="Georgia,serif" font-style="italic" font-size="18" fill="\${t.suave}"\`)}
  \${T(cx, 446, "MEDALHA " + esc(m.nome.toUpperCase()), \`font-family="Georgia,serif" font-weight="700" font-size="\${m.nome.length > 16 ? 27 : 34}" letter-spacing="2" fill="\${t.acento}"\`)}
  \${T(cx, 474, esc(NIVEIS[m.nivel].nome.toUpperCase()) + esc(grauTxt.toUpperCase()) + "  ·  “" + esc(m.lema) + "”", \`font-family="Georgia,serif" font-size="13.5" letter-spacing="2" fill="\${t.suave}"\`)}
  \${premia.map((l, i) => T(cx, yP + i * 24, esc(l), \`font-family="Georgia,serif" font-style="italic" font-size="18" fill="\${t.tinta}"\`)).join("")}
  \${origem.map((l, i) => T(cx, yO + 14 + i * 19, esc(l), \`font-family="Georgia,serif" font-size="13" fill="\${t.suave}" opacity=".9"\`)).join("")}
  \${T(cx, yD + 14, "Brava, " + esc(dataExtenso(o.data)) + ".", \`font-family="Georgia,serif" font-size="15" fill="\${t.suave}"\`)}
  \${[[cx - 195, o.ass1, o.car1], [cx + 195, o.ass2, o.car2]].map(([x, n, c]) => \`
    <path d="M\${x - 115} 690 L\${x + 115} 690" stroke="\${t.tinta}" stroke-width="1.2"/>
    \${T(x, 682, esc(n || ""), \`font-family="'Brush Script MT','Segoe Script','Lucida Handwriting',cursive" font-size="26" fill="\${t.nome}"\`)}
    \${T(x, 709, esc(n || "_______________"), \`font-family="Georgia,serif" font-size="14" fill="\${t.tinta}"\`)}
    \${T(x, 727, esc((c || "").toUpperCase()), \`font-family="Georgia,serif" font-size="11.5" letter-spacing="1.5" fill="\${t.suave}"\`)}\`).join("")}
  \${t.frente}
  \${lacre(cx, 690, t)}
  \${medSvg}
  \${T(205, 640, "Nº " + esc(o.num), \`font-family="Georgia,serif" font-size="11" letter-spacing="1" fill="\${t.suave}"\`)}
  \${T(205, 658, "Validação: sistema-gip.web.app", \`font-family="Georgia,serif" font-size="10" fill="\${t.suave}" opacity=".8"\`)}
</svg>\`.replace(/id="([\\w-]+)"/g, 'id="$1_' + m.id + '"').replace(/url\\(#([\\w-]+)\\)/g, 'url(#$1_' + m.id + ')').replace(/href="#([\\w-]+)"/g, 'href="#$1_' + m.id + '"');
}

function opcoes() {
  return { nome: $("#nome").value.trim(), patente: $("#pat").value.trim(), data: $("#data").value, ass1: $("#ass1").value.trim(), car1: $("#car1").value.trim(),
    ass2: $("#ass2").value.trim(), car2: $("#car2").value.trim(), num: $("#num").value.trim(), grau: S.grau };
}
function discurso(m, o) {
  const nome = [o.patente, o.nome].filter(Boolean).join(" ") || "[NOME]";
  let t = DISCURSOS[m.id].replaceAll("{NOME}", "\\u0000" + nome + "\\u0001");
  if (m.graus) t = t.replaceAll("{N}", MARCAS[m.id][o.grau]).replaceAll("{GRAU}", GRAUS[o.grau]);
  return t;
}
function render() {
  const m = MEDALHAS.find(x => x.id === S.med), o = opcoes();
  $("#grauBox").style.display = m.graus ? "" : "none";
  $("#graus").innerHTML = m.graus ? m.graus.map((g, i) => \`<button class="\${S.grau === i ? "on" : ""}" data-g="\${i}">\${["🟫","⬜","🟨"][i]} \${esc(g)}</button>\`).join("") : "";
  document.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { S.grau = +b.dataset.g; render(); });
  $("#prev").innerHTML = certificado(m, o);
  $("#disc").innerHTML = discurso(m, o).split(/\\n\\n+/).map(p => "<p>" + esc(p).replace(/\\u0000/g, "<b>").replace(/\\u0001/g, "</b>") + "</p>").join("");
}
async function baixarPng() {
  const m = MEDALHAS.find(x => x.id === S.med), svg = $("#prev svg").outerHTML;
  const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement("canvas"); c.width = 2246; c.height = 1588;
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  const a = document.createElement("a"); a.download = "Certificado " + m.nome + " - " + ($("#nome").value.trim() || "oficial") + ".png";
  a.href = c.toDataURL("image/png"); a.click();
}
function toast(t) { const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2500); }

const grupos = ["maxima", "rara", "comum"];
$("#med").innerHTML = grupos.map(n => \`<optgroup label="\${NIVEIS[n].nome}">\${MEDALHAS.filter(m => m.nivel === n).map(m => \`<option value="\${m.id}">\${m.nome}</option>\`).join("")}</optgroup>\`).join("");
$("#data").value = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
$("#num").value = "GIP-MED-" + Math.random().toString(36).slice(2, 8).toUpperCase();
const q = new URLSearchParams(location.search);
if (q.get("m") && MEDALHAS.some(m => m.id === q.get("m"))) S.med = q.get("m");
$("#med").value = S.med;
$("#med").onchange = e => { S.med = e.target.value; S.grau = 0; render(); };
["nome", "pat", "data", "ass1", "car1", "ass2", "car2", "num"].forEach(id => $("#" + id).oninput = render);
$("#png").onclick = () => baixarPng().catch(e => toast("Não consegui gerar a imagem: " + e.message));
$("#pdf").onclick = () => window.print();
$("#copiar").onclick = async () => { const m = MEDALHAS.find(x => x.id === S.med); await navigator.clipboard.writeText(discurso(m, opcoes()).replace(/[\\u0000\\u0001]/g, "")); toast("Discurso copiado"); };
// modo exemplo: todos os certificados (para gerar PDF de amostra)
if (q.has("todos")) {
  const o = { nome: "", patente: "", data: "", ass1: "", car1: "Comando GIP", ass2: "", car2: "Sub Comando GIP", num: "GIP-MED-EXEMPLO", grau: 2 };
  document.body.innerHTML = '<div class="wrap" style="display:block"><div class="prev">' + MEDALHAS.map(m => certificado(m, o)).join("") + "</div></div>";
} else render();
</script>
</body>
</html>`;
fs.writeFileSync(raiz + "certificado-medalha.html", html);
console.log("certificado-medalha.html", (html.length / 1024).toFixed(0) + " KB");
