// Situação no CFO de uma lista de IDs. Uso no Cloud Shell: node test-rules/cfo-lote.mjs 1738,11911,15678
// (os IDs vão só no comando; nada é salvo)
import { execSync } from "child_process";
const ids = [...new Set(String(process.argv[2] || "").split(/[^0-9]+/).filter(Boolean))];
if(!ids.length){ console.log("Uso: node test-rules/cfo-lote.mjs <IDs separados por vírgula>"); process.exit(1); }
const token = execSync("gcloud auth print-access-token").toString().trim();
const base = "https://firestore.googleapis.com/v1/projects/sistema-gip/databases/(default)/documents";
const val = v => v == null ? null : ("stringValue" in v ? v.stringValue : "integerValue" in v ? +v.integerValue : "booleanValue" in v ? v.booleanValue
  : "timestampValue" in v ? new Date(v.timestampValue) : "doubleValue" in v ? v.doubleValue : null);
async function todos(col, campos){
  const out = []; let page = "";
  do {
    const u = `${base}/${col}?pageSize=300${campos.map(c => "&mask.fieldPaths=" + c).join("")}${page ? "&pageToken=" + page : ""}`;
    const r = await fetch(u, { headers:{ Authorization:`Bearer ${token}` } }); const j = await r.json();
    if(!r.ok){ console.log("ERRO:", JSON.stringify(j).slice(0, 300)); process.exit(2); }
    (j.documents || []).forEach(d => out.push(Object.fromEntries(Object.entries(d.fields || {}).map(([k,v]) => [k, val(v)]))));
    page = j.nextPageToken || "";
  } while(page);
  return out;
}
const sols = (await todos("solicitacoes", ["passaporte","provaId","provaTitulo","status","aprovado","anulada","acertosQtd","nQuestoes","teste","horario","janelaMin","iniciadoEm","duracaoMin"]))
  .filter(s => !s.teste && (s.provaId === "cfo" || /cfo/i.test(s.provaTitulo || "")));
const users = await todos("users", ["passaporte","status"]);
const agora = Date.now();
const grupos = { nunca:[], semConta:[], pediu:[], fazendo:[], reprovou:[], aprovado:[] };
for(const id of ids){
  const L = sols.filter(s => String(s.passaporte) === id);
  const conta = users.find(u => String(u.passaporte) === id);
  const feita = s => s.status === "corrigida" || s.status === "enviada" || (s.status === "em_andamento" && s.iniciadoEm && agora > +s.iniciadoEm + (s.duracaoMin||30)*60000);
  if(L.some(s => s.status === "corrigida" && s.aprovado && !s.anulada)){ const s = L.find(s => s.status === "corrigida" && s.aprovado && !s.anulada); grupos.aprovado.push(`${id}(${Math.round(s.acertosQtd*100/s.nQuestoes)}%)`); continue; }
  if(L.some(feita)){ grupos.reprovou.push(`${id}(${L.filter(feita).length}x${L.some(s=>s.anulada)?",anulada":""}${L.some(s=>s.status==="enviada")?",sem correcao":""})`); continue; }
  if(L.some(s => s.status === "em_andamento" || (s.status === "aprovada" && agora < +s.horario + (s.janelaMin||20)*60000) || s.status === "pendente")){ grupos.fazendo.push(`${id}(${L.map(s=>s.status).join("/")})`); continue; }
  if(L.length){ grupos.pediu.push(`${id}(${L.map(s=>s.status==="aprovada"?"perdeu horario":s.status).join("/")})`); continue; }
  (conta ? grupos.nunca : grupos.semConta).push(conta ? `${id}(conta ${conta.status})` : id);
}
const nomes = { nunca:"NUNCA PEDIU (tem conta)", semConta:"NUNCA PEDIU (sem conta no sistema)", pediu:"PEDIU MAS NUNCA FEZ", fazendo:"PEDIDO OU PROVA EM ANDAMENTO", reprovou:"FEZ E NAO PASSOU", aprovado:"APROVADO" };
console.log(`== ${ids.length} IDs · ${sols.length} provas CFO no banco ==`);
for(const [k, n] of Object.entries(nomes)) console.log(`${n} [${grupos[k].length}]: ${grupos[k].join(" ") || "-"}`);
