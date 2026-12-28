import fs from "node:fs";
import { MEDALHAS, NIVEIS, svgMedalha } from "./medalhas.mjs";
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const logo = "data:image/png;base64," + fs.readFileSync(new URL("../logo-gip.png", import.meta.url)).toString("base64");
const secao = nv => {
  const ms = MEDALHAS.filter(m => m.nivel === nv);
  return `<section><div class="sh"><h2>${{maxima:"Honrarias máximas",rara:"Raras",comum:"Comuns"}[nv]}</h2><span>${NIVEIS[nv].quem} · ${ms.length} medalhas</span></div><div class="grid">${ms.map(m => `
    <article class="c ${nv}"><div class="img">${m.graus ? `<div class="graus">${[0,1,2].map(g=>`<div class="g">${svgMedalha(m,g)}<small>${["Bronze","Prata","Ouro"][g]}</small></div>`).join("")}</div>` : svgMedalha(m)}</div>
      <h3>${esc(m.nome)}</h3><p class="lema">“${esc(m.lema)}”</p>
      <p><b>Premia:</b> ${esc(m.premia)}</p>${m.graus ? `<p class="gr">${m.graus.map((g,i)=>`<span class="${["b","p","o"][i]}">${esc(g)}</span>`).join("")}</p>` : ""}
      <p class="hist"><b>Por que esse nome:</b> ${esc(m.porque)}</p></article>`).join("")}</div></section>`;
};
fs.writeFileSync(new URL("./galeria.html", import.meta.url), `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Medalhas da GIP</title>
<style>
:root{--bg:#05070B;--panel:#0C1626;--line:#1A2840;--text:#F2F5FA;--muted:#8C97A8;--soft:#C0C7D1;--gold:#E3B341}
*{box-sizing:border-box;margin:0}body{background:var(--bg);color:var(--text);font:14px/1.5 Inter,system-ui,sans-serif;padding:28px 18px 60px;
background-image:radial-gradient(ellipse at 50% -10%,#1252c533,transparent 60%)}
header{text-align:center;max-width:720px;margin:0 auto 34px}header img{width:84px;filter:drop-shadow(0 0 18px #1252c588)}
h1{font:700 38px Georgia,serif;letter-spacing:1px;margin:10px 0 6px}header p{color:var(--soft)}
section{max-width:1180px;margin:0 auto 40px}.sh{display:flex;align-items:baseline;gap:14px;border-bottom:1px solid var(--line);padding-bottom:8px;margin-bottom:18px;flex-wrap:wrap}
h2{font:700 24px Georgia,serif;color:var(--gold)}.sh span{color:var(--muted);font-size:13px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}
.c{background:linear-gradient(180deg,#0f1b2e,#0a1322);border:1px solid var(--line);border-radius:14px;padding:16px;text-align:center;transition:.2s}
.c:hover{transform:translateY(-3px);border-color:#2a3d5e}.c.maxima{border-color:#5a4a1a;box-shadow:0 0 0 1px #e3b34122,0 12px 40px #e3b34114}
.img svg{width:150px;height:auto;filter:drop-shadow(0 8px 14px #0009)}.graus{display:flex;justify-content:center;gap:2px}.graus svg{width:82px}.g small{display:block;color:var(--muted);font-size:11px}
h3{font:700 20px Georgia,serif;margin:8px 0 2px}.lema{font-style:italic;color:var(--gold);font-size:12px;margin-bottom:10px}
.c p{color:var(--soft);font-size:13px;margin-top:6px;text-align:left}.hist{color:var(--muted)!important;font-size:12px!important;border-top:1px solid var(--line);padding-top:8px;margin-top:10px!important}
.gr{display:flex;gap:6px;flex-wrap:wrap}.gr span{font-size:11px;border-radius:999px;padding:1px 8px;border:1px solid}.gr .b{color:#f0b382;border-color:#6e3e14}.gr .p{color:#dfe4ea;border-color:#6b7686}.gr .o{color:#f5d77a;border-color:#9a6b12}
</style></head><body><header><img src="${logo}" alt="GIP"><h1>Medalhas da GIP</h1><p>${MEDALHAS.length} medalhas inspiradas em figuras e símbolos universais da história e da mitologia, em três níveis: honrarias máximas (ouro), raras (prata com borda de ouro) e comuns (bronze, algumas com graus bronze, prata e ouro).</p></header>
${secao("maxima")}${secao("rara")}${secao("comum")}</body></html>`);
console.log("ok");
