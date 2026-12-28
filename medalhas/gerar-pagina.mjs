// Gera certificado-medalha.html (página do site): certificado + discurso de cada medalha.
// node medalhas/gerar-pagina.mjs
import fs from "node:fs";
import { execSync } from "node:child_process";
import { MEDALHAS, NIVEIS, svgMedalha } from "./medalhas.mjs";
import { DISCURSOS, MARCAS } from "./discursos.mjs";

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

function certificado(m, o) {
  const k = COR[metal(m)], W = 1123, H = 794;
  const medSvg = SVGS[m.graus ? m.id + "-" + o.grau : m.id].replace(/ width="200" height="300"/, "").replace("<svg ", '<svg x="70" y="180" width="270" height="405" ');
  const nome = o.nome || "Nome do Oficial";
  const fsNome = nome.length > 30 ? 36 : nome.length > 22 ? 44 : 52;
  const grauTxt = m.graus ? " · Grau " + GRAUS[o.grau][0].toUpperCase() + GRAUS[o.grau].slice(1) : "";
  const premia = quebrar(m.premia, 70);
  const cx = 720;
  const canto = (x, y, sx, sy) => \`<g transform="translate(\${x} \${y}) scale(\${sx} \${sy})" fill="none" stroke="\${k.a}" stroke-width="2"><path d="M0 60 L0 0 L60 0"/><path d="M10 50 L10 10 L50 10"/><circle cx="10" cy="10" r="4" fill="\${k.a}"/><path d="M22 22 Q40 10 58 22 M22 22 Q10 40 22 58"/></g>\`;
  return \`<svg class="cert" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 \${W} \${H}" width="\${W}" height="\${H}">
  <defs>
    <radialGradient id="pap" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#FFFDF6"/><stop offset=".75" stop-color="#F7EFD9"/><stop offset="1" stop-color="#EADBB5"/></radialGradient>
    <linearGradient id="faixa" x1="0" x2="1"><stop offset="0" stop-color="\${k.a}"/><stop offset=".5" stop-color="\${k.b}"/><stop offset="1" stop-color="\${k.a}"/></linearGradient>
    <pattern id="gui" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="9" fill="none" stroke="\${k.a}" stroke-opacity=".07" stroke-width="1"/></pattern>
  </defs>
  <rect width="\${W}" height="\${H}" fill="url(#pap)"/>
  <rect width="\${W}" height="\${H}" fill="url(#gui)"/>
  <image href="\${LOGO}" x="\${cx - 170}" y="230" width="340" height="340" opacity=".06"/>
  <rect x="22" y="22" width="\${W - 44}" height="\${H - 44}" fill="none" stroke="\${k.a}" stroke-width="3"/>
  <rect x="34" y="34" width="\${W - 68}" height="\${H - 68}" fill="none" stroke="\${k.b}" stroke-width="1.2"/>
  \${canto(40, 40, 1, 1)}\${canto(W - 40, 40, -1, 1)}\${canto(40, H - 40, 1, -1)}\${canto(W - 40, H - 40, -1, -1)}
  <image href="\${LOGO}" x="\${cx - 44}" y="52" width="88" height="88"/>
  <text x="\${cx}" y="160" text-anchor="middle" font-family="Georgia,serif" font-size="12" letter-spacing="3" fill="#3B3426">GRUPAMENTO DE INSTRUÇÃO POLICIAL · DEPARTAMENTO DE POLÍCIA BRAVA</text>
  <text x="\${cx}" y="212" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="31" letter-spacing="3" fill="#1C1A14">CERTIFICADO DE CONDECORAÇÃO</text>
  <rect x="\${cx - 200}" y="226" width="400" height="3" fill="url(#faixa)"/>
  <text x="\${cx}" y="272" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="19" fill="#4A4232">A GIP confere a</text>
  \${o.patente ? \`<text x="\${cx}" y="306" text-anchor="middle" font-family="Georgia,serif" font-size="17" letter-spacing="2" fill="#4A4232">\${esc(o.patente.toUpperCase())}</text>\` : ""}
  <text x="\${cx}" y="\${o.patente ? 360 : 345}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-style="italic" font-weight="700" font-size="\${fsNome}" fill="#0B2A5B">\${esc(nome)}</text>
  <path d="M\${cx - 260} \${o.patente ? 378 : 366} L\${cx + 260} \${o.patente ? 378 : 366}" stroke="\${k.a}" stroke-width="1" stroke-dasharray="2 4"/>
  <text x="\${cx}" y="420" text-anchor="middle" font-family="Georgia,serif" font-size="18" fill="#4A4232">a</text>
  <text x="\${cx}" y="462" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="\${m.nome.length > 16 ? 27 : 34}" letter-spacing="2" fill="\${k.a}">MEDALHA \${esc(m.nome.toUpperCase())}</text>
  <text x="\${cx}" y="490" text-anchor="middle" font-family="Georgia,serif" font-size="14" letter-spacing="2" fill="#6B604A">\${esc(NIVEIS[m.nivel].nome.toUpperCase())}\${esc(grauTxt.toUpperCase())} · “\${esc(m.lema)}”</text>
  \${premia.map((l, i) => \`<text x="\${cx}" y="\${528 + i * 24}" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="18" fill="#2E2A20">\${esc(l)}</text>\`).join("")}
  <text x="\${cx}" y="\${540 + premia.length * 24 + 10}" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#4A4232">Brava, \${esc(dataExtenso(o.data))}.</text>
  \${[[cx - 175, o.ass1, o.car1], [cx + 175, o.ass2, o.car2]].map(([x, n, c]) => \`
    <path d="M\${x - 120} 688 L\${x + 120} 688" stroke="#3B3426" stroke-width="1.2"/>
    <text x="\${x}" y="680" text-anchor="middle" font-family="'Brush Script MT','Segoe Script','Lucida Handwriting',cursive" font-size="26" fill="#0B2A5B">\${esc(n || "")}</text>
    <text x="\${x}" y="708" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="#1C1A14">\${esc(n || "_______________")}</text>
    <text x="\${x}" y="726" text-anchor="middle" font-family="Georgia,serif" font-size="12" letter-spacing="1.5" fill="#6B604A">\${esc((c || "").toUpperCase())}</text>\`).join("")}
  \${medSvg}
  <text x="205" y="640" text-anchor="middle" font-family="Georgia,serif" font-size="11" letter-spacing="1" fill="#6B604A">Nº \${esc(o.num)}</text>
  <text x="205" y="660" text-anchor="middle" font-family="Georgia,serif" font-size="10" fill="#8A7E64">Validação: sistema-gip.web.app</text>
</svg>\`;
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
