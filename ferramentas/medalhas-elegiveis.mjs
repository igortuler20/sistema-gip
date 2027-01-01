// Confere, só lendo o banco, quem já cumpriu os critérios das medalhas que o sistema consegue contar.
// Uso no Cloud Shell:  TOKEN=$(gcloud auth print-access-token) node ferramentas/medalhas-elegiveis.mjs
const PROJ = "sistema-gip", TOKEN = process.env.TOKEN;
if(!TOKEN) { console.log("Falta TOKEN (gcloud auth print-access-token)."); process.exit(1); }
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents`;

const val = v => {
  if(!v) return null;
  if("stringValue" in v) return v.stringValue;
  if("integerValue" in v) return Number(v.integerValue);
  if("doubleValue" in v) return v.doubleValue;
  if("booleanValue" in v) return v.booleanValue;
  if("timestampValue" in v) return new Date(v.timestampValue);
  if("nullValue" in v) return null;
  if("mapValue" in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, val(x)]));
  if("arrayValue" in v) return (v.arrayValue.values || []).map(val);
  return null;
};
async function todos(col){
  const out = []; let tk = "";
  do{
    const r = await fetch(`${BASE}/${col}?pageSize=300${tk ? "&pageToken=" + tk : ""}`, { headers:{ Authorization:"Bearer " + TOKEN } });
    const j = await r.json(); if(j.error) { console.log(col, "erro:", j.error.message); return out; }
    for(const d of j.documents || []) out.push({ _id:d.name.split("/").pop(), ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, x]) => [k, val(x)])) });
    tk = j.nextPageToken || "";
  } while(tk);
  return out;
}
const chaves = (nome, L) => { const s = {}; L.forEach(d => Object.keys(d).forEach(k => s[k] = (s[k] || 0) + 1)); console.log(`\n[${nome}] ${L.length} docs · campos: ${Object.keys(s).sort().join(", ")}`); };
const diaBR = d => d instanceof Date ? new Date(d.getTime() - 3*3600e3).toISOString().slice(0, 10) : "?";
const horaBR = d => d instanceof Date ? new Date(d.getTime() - 3*3600e3).getUTCHours() : -1;
const conta = (L, f) => { const m = {}; L.forEach(x => { const k = f(x); if(k != null && k !== "") m[k] = (m[k] || 0) + 1; }); return m; };

const [users, recs0, sols, aulas, apoios, ranking] = await Promise.all(["users","recrutamentos","solicitacoes","aulas","apoios","ranking"].map(todos));
const recs = recs0.filter(r => !r.excluido).map(r => ({ ...r, recrutadorUid: r.aplicadorUid }));
[["users",users],["recrutamentos",recs0],["solicitacoes",sols],["aulas",aulas],["apoios",apoios],["ranking",ranking]].forEach(([n, L]) => chaves(n, L));
const nome = uid => { const u = users.find(x => x._id === uid); return u ? `${u.nome} (${u.cargo || u.patente || "—"})` : uid; };
const graus = (n, lim) => lim.filter(x => n >= x).length;

console.log("\n===== RESULTADO =====");
// Jano: recrutamentos conduzidos (25/100/250) · Fidípides: 10+ num único dia
const porRec = conta(recs, r => r.recrutadorUid);
console.log("\nJano (recrutamentos conduzidos: 25 / 100 / 250):");
Object.entries(porRec).sort((a, b) => b[1] - a[1]).forEach(([u, n]) => console.log(`  ${nome(u)}: ${n}${graus(n, [25,100,250]) ? "  → GRAU " + graus(n, [25,100,250]) : ""}`));
console.log("\nFidípides (10+ recrutamentos num único dia):");
const porDia = conta(recs, r => r.recrutadorUid ? r.recrutadorUid + "|" + diaBR(r.criadoEm) : null);
const fid = Object.entries(porDia).filter(([, n]) => n >= 10);
fid.length ? fid.forEach(([k, n]) => console.log(`  ${nome(k.split("|")[0])}: ${n} em ${k.split("|")[1]}`)) : console.log("  ninguém");
const maxDia = Object.entries(porDia).sort((a, b) => b[1] - a[1])[0]; if(maxDia) console.log(`  (maior marca: ${nome(maxDia[0].split("|")[0])}, ${maxDia[1]} em ${maxDia[0].split("|")[1]})`);
// Centurião: aulas e provas aplicadas (10/50/150)
const corrig = sols.filter(s => s.status === "corrigida");
const aplic = conta(corrig, s => s.aplicadorUid || s.aprovadoPorUid || s.corrigidoPorUid);
const deAula = conta(aulas, a => a.instrutorUid);
const cent = {}; [aplic, deAula].forEach(m => Object.entries(m).forEach(([u, n]) => cent[u] = (cent[u] || 0) + n));
console.log("\nCenturião (aulas + provas aplicadas: 10 / 50 / 150):");
Object.entries(cent).sort((a, b) => b[1] - a[1]).forEach(([u, n]) => console.log(`  ${nome(u)}: ${n} (${aplic[u] || 0} provas, ${deAula[u] || 0} aulas)${graus(n, [10,50,150]) ? "  → GRAU " + graus(n, [10,50,150]) : ""}`));
// Quíron: aprovados no CFO com ele como instrutor (5/25/75)
const quir = conta(corrig.filter(s => s.aprovado === true && (s.provaId || "").includes("cfo")), s => s.aplicadorUid || s.aprovadoPorUid);
console.log("\nQuíron (aprovados no CFO com o instrutor: 5 / 25 / 75):");
Object.keys(quir).length ? Object.entries(quir).sort((a, b) => b[1] - a[1]).forEach(([u, n]) => console.log(`  ${nome(u)}: ${n}${graus(n, [5,25,75]) ? "  → GRAU " + graus(n, [5,25,75]) : ""}`)) : console.log("  ninguém");
// Fênix: reprovado que voltou e passou com 85%+
console.log("\nFênix (reprovou e depois passou com 85% ou mais):");
const porAluno = {}; corrig.forEach(s => { const k = s.uid + "|" + s.provaId; (porAluno[k] = porAluno[k] || []).push(s); });
const pct = s => s.nQuestoes ? Math.round(100 * (s.acertosQtd ?? 0) / s.nQuestoes) : (s.nota ?? 0);
let fen = 0; Object.values(porAluno).forEach(L => { L.sort((a, b) => (a.corrigidoEm?.getTime?.() || 0) - (b.corrigidoEm?.getTime?.() || 0));
  const i = L.findIndex(s => s.aprovado === false); if(i >= 0){ const ok = L.slice(i + 1).find(s => s.aprovado === true && pct(s) >= 85); if(ok){ fen++; console.log(`  ${nome(ok.uid)} · ${ok.provaId} · ${pct(ok)}%`); } } });
if(!fen) console.log("  ninguém");
// Minerva: 1º no ranking do CFO no mês ou gabarito perfeito
console.log("\nMinerva (1º do ranking do CFO no mês, ou gabarito perfeito):");
const meses = {}; ranking.filter(r => (r.provaId || "").includes("cfo")).forEach(r => { const m = diaBR(r.em).slice(0, 7); (meses[m] = meses[m] || []).push(r); });
Object.entries(meses).forEach(([m, L]) => { L.sort((a, b) => b.acertos - a.acertos || a.segundos - b.segundos); console.log(`  ${m}: 1º ${L[0].nome} (${L[0].acertos}/${L[0].total}, ${L[0].segundos}s)`); });
const perf = corrig.filter(s => s.nQuestoes && s.acertosQtd === s.nQuestoes); perf.forEach(s => console.log(`  gabarito perfeito: ${nome(s.uid)} · ${s.provaId}`));
if(!Object.keys(meses).length && !perf.length) console.log("  ninguém");
// Marco Polo: apoiador de outra unidade com 10+ apoios
console.log("\nMarco Polo (10+ apoios à GIP):");
const ap = conta(apoios.filter(a => a.status !== "recusado" && a.status !== "negado"), a => a.apoiadorNome ? a.apoiadorNome + " (ID " + a.apoiadorId + ")" : a.apoiadorId);
Object.entries(ap).sort((a, b) => b[1] - a[1]).slice(0, 8).forEach(([k, n]) => console.log(`  ${k}: ${n}${n >= 10 ? "  → CUMPRIU" : ""}`));
// Legionário: tempo de casa (3/6/12 meses) · equipe da GIP
console.log("\nLegionário (tempo de casa: 3 / 6 / 12 meses):");
const eq = users.filter(u => u.tipo !== "militar" && u.status === "ativo" && u.criadoEm instanceof Date);
const maisAntigo = eq.sort((a, b) => a.criadoEm - b.criadoEm)[0];
if(maisAntigo) console.log(`  cadastro mais antigo: ${maisAntigo.nome}, desde ${diaBR(maisAntigo.criadoEm)} (${Math.floor((Date.now() - maisAntigo.criadoEm) / 86400e3)} dias)`);
// Florence Nightingale: atendimentos de madrugada (0h–6h)
console.log("\nFlorence Nightingale (recrutamentos e aulas de madrugada, 0h às 6h):");
const mad = {}; recs.forEach(r => { const h = horaBR(r.criadoEm); if(h >= 0 && h < 6 && r.recrutadorUid) mad[r.recrutadorUid] = (mad[r.recrutadorUid] || 0) + 1; });
aulas.forEach(a => { const h = horaBR(a.iniciadaEm); if(h >= 0 && h < 6 && a.instrutorUid) mad[a.instrutorUid] = (mad[a.instrutorUid] || 0) + 1; });
Object.keys(mad).length ? Object.entries(mad).sort((a, b) => b[1] - a[1]).forEach(([u, n]) => console.log(`  ${nome(u)}: ${n}`)) : console.log("  ninguém");
console.log("\nFIM-MEDALHAS");
