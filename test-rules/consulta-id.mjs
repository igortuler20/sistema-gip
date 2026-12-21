// Mostra as provas de um ID (passaporte). Uso no Cloud Shell: node test-rules/consulta-id.mjs 17099
import { execSync } from "child_process";
const id = String(process.argv[2] || "").trim();
if(!id){ console.log("Uso: node test-rules/consulta-id.mjs <ID>"); process.exit(1); }
const token = execSync("gcloud auth print-access-token").toString().trim();
const base = "https://firestore.googleapis.com/v1/projects/sistema-gip/databases/(default)/documents";
const val = v => v == null ? null : ("stringValue" in v ? v.stringValue : "integerValue" in v ? +v.integerValue : "booleanValue" in v ? v.booleanValue
  : "timestampValue" in v ? new Date(v.timestampValue) : "doubleValue" in v ? v.doubleValue : "arrayValue" in v ? (v.arrayValue.values||[]).map(val) : null);
const hora = d => d ? d.toLocaleString("pt-BR", { timeZone:"America/Sao_Paulo", dateStyle:"short", timeStyle:"short" }) : "—";
const docs = [];
for(const v of [{ stringValue:id }, { integerValue:id }]){
  const r = await fetch(`${base}:runQuery`, { method:"POST", headers:{ Authorization:`Bearer ${token}`, "Content-Type":"application/json" },
    body: JSON.stringify({ structuredQuery:{ from:[{ collectionId:"solicitacoes" }], where:{ fieldFilter:{ field:{ fieldPath:"passaporte" }, op:"EQUAL", value:v } } } }) });
  const j = await r.json();
  if(!r.ok){ console.log("ERRO:", JSON.stringify(j).slice(0, 500)); process.exit(2); }
  j.filter(x => x.document).forEach(x => docs.push({ id:x.document.name.split("/").pop(), ...Object.fromEntries(Object.entries(x.document.fields).map(([k,v]) => [k, val(v)])) }));
}
if(!docs.length){ console.log(`Nenhuma prova encontrada para o ID ${id}.`); process.exit(0); }
const quando = s => +(s.corrigidoEm || s.enviadoEm || s.iniciadoEm || s.horario || s.criadoEm || 0);
docs.sort((a,b) => quando(b) - quando(a));
console.log(`${docs[0].nome} · ID ${id} · ${docs.length} solicitação(ões), da mais recente para a mais antiga:`);
for(const s of docs){
  const seg = s.enviadoEm && s.iniciadoEm ? Math.round((s.enviadoEm - s.iniciadoEm)/1000) : null;
  const nota = s.status === "corrigida" ? `${s.acertosQtd}/${s.nQuestoes} = ${Math.round(s.acertosQtd*100/s.nQuestoes)}% · ${s.anulada ? "ANULADA" : s.aprovado ? "APROVADO" : "REPROVADO"}` : `situação: ${s.status}`;
  console.log(`- [${s.id}] ${s.provaTitulo} · ${nota}${s.agendadoPor?` · agendada por ${s.agendadoPor}`:""}${s.aprovadoPor?` · aprovada por ${s.aprovadoPor}`:""}${s.duracaoMin?` · duração ${s.duracaoMin}min`:""} · horário ${hora(s.horario)}${s.enviadoEm ? ` · enviada ${hora(s.enviadoEm)}` : ""}${seg != null ? ` · tempo ${Math.floor(seg/60)}min ${seg%60}s` : ""}${s.saidas ? ` · saídas ${s.saidas}` : ""}${s.motivoEnvio ? ` · envio: ${s.motivoEnvio}` : ""}`);
}
