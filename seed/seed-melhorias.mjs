// Academia: simulados dos 5 vídeos do CFO, trilha obrigatória da prova CFO e
// certificados públicos (validação) para quem já foi aprovado antes desta versão.
// Uso no Cloud Shell:  node seed/seed-melhorias.mjs     (pode rodar de novo sem problema)
import { execSync } from "child_process";
import { readFileSync } from "fs";
const PROJ = "sistema-gip";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents`;
const token = execSync("gcloud auth print-access-token").toString().trim();
const H = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
const val = v => v === null || v === undefined ? { nullValue: null }
  : v instanceof Date ? { timestampValue: v.toISOString() }
  : Array.isArray(v) ? { arrayValue: { values: v.map(val) } }
  : typeof v === "object" && v.__ts ? { timestampValue: v.__ts }
  : typeof v === "object" ? { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } }
  : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? { integerValue: String(v) }
  : { stringValue: String(v) };
const plain = f => { const k = Object.keys(f||{})[0], x = (f||{})[k];
  return k === "stringValue" ? x : k === "integerValue" ? +x : k === "doubleValue" ? x : k === "booleanValue" ? x
    : k === "timestampValue" ? { __ts: x } : k === "arrayValue" ? (x.values||[]).map(plain)
    : k === "mapValue" ? Object.fromEntries(Object.entries(x.fields||{}).map(([a, b]) => [a, plain(b)])) : null; };
const nome = p => `projects/${PROJ}/databases/(default)/documents/${p}`;
const writes = [];
const patch = (p, obj) => writes.push({ update: { name: nome(p), fields: Object.fromEntries(Object.entries(obj).map(([k, x]) => [k, val(x)])) },
  updateMask: { fieldPaths: Object.keys(obj) } });

// 1) Simulados
const SIM = JSON.parse(readFileSync(new URL("./simulados-cfo.json", import.meta.url)));
for(const [n, l] of Object.entries(SIM)) patch(`cursos/video-cfo-${n}`, { simulado: l });
// 2) Trilha: os 5 vídeos são obrigatórios antes de pedir a prova do CFO
patch("provas/cfo", { requisitos: Object.keys(SIM).map(n => `video-cfo-${n}`) });

// 3) Certificados de quem já foi aprovado
const r = await fetch(`${BASE}:runQuery`, { method: "POST", headers: H, body: JSON.stringify({ structuredQuery: {
  from: [{ collectionId: "solicitacoes" }], where: { fieldFilter: { field: { fieldPath: "aprovado" }, op: "EQUAL", value: { booleanValue: true } } } } }) });
if(!r.ok) throw new Error(`${r.status} ${await r.text()}`);
const provas = {};
let nCert = 0;
for(const row of await r.json()){
  if(!row.document) continue;
  const id = row.document.name.split("/").pop(), d = Object.fromEntries(Object.entries(row.document.fields).map(([k, x]) => [k, plain(x)]));
  if(d.status !== "corrigida") continue;
  if(!(d.provaId in provas)){ const p = await (await fetch(`${BASE}/provas/${d.provaId}`, { headers: H })).json(); provas[d.provaId] = p.fields?.sigla?.stringValue || "Curso"; }
  const h = id.toUpperCase().replace(/[^A-Z0-9]/g, ""), cod = `GIP-${h.slice(0,4)}-${h.slice(4,8)}-${h.slice(8,12)}`;
  writes.push({ update: { name: nome(`certificados/${cod}`), fields: Object.fromEntries(Object.entries({
    solicitacaoId: id, nome: d.nome, passaporte: d.passaporte, cargo: d.cargo || "", provaTitulo: d.provaTitulo, sigla: provas[d.provaId],
    nota: Math.round((d.acertosQtd||0) * 100 / (d.nQuestoes||1)), acertosQtd: d.acertosQtd||0, nQuestoes: d.nQuestoes||0,
    aprovadoPor: d.aprovadoPor || "", em: d.corrigidoEm || new Date() }).map(([k, x]) => [k, val(x)])) } });
  nCert++;
}
for(let i = 0; i < writes.length; i += 400){
  const c = await fetch(`${BASE}:commit`, { method: "POST", headers: H, body: JSON.stringify({ writes: writes.slice(i, i+400) }) });
  if(!c.ok) throw new Error(`${c.status} ${await c.text()}`);
}
console.log(`OK: ${Object.keys(SIM).length} simulados, trilha do CFO com ${Object.keys(SIM).length} vídeos, ${nCert} certificado(s) já emitido(s) liberado(s) para validação.`);
