// Impressão digital (sha256) dos bancos de questões das provas, para conferir se mudaram. Não mostra questões.
// Uso no Cloud Shell: node test-rules/banco-hash.mjs
import { execSync } from "child_process";
import { createHash } from "crypto";
const token = execSync("gcloud auth print-access-token").toString().trim();
const base = "https://firestore.googleapis.com/v1/projects/sistema-gip/databases/(default)/documents";
const val = v => v == null ? null : "stringValue" in v ? v.stringValue : "integerValue" in v ? +v.integerValue : "booleanValue" in v ? v.booleanValue
  : "doubleValue" in v ? v.doubleValue : "arrayValue" in v ? (v.arrayValue.values || []).map(val)
  : "mapValue" in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, val(x)])) : null;
const get = async p => { const r = await fetch(`${base}/${p}?pageSize=300`, { headers:{ Authorization:`Bearer ${token}` } }); return r.json(); };
const canon = q => ({ tema:q.tema ?? "", q:q.q ?? q.texto ?? "", op:q.op ?? q.opcoes ?? [], c:q.c ?? q.correta ?? -1, exp:q.exp ?? "", pega:!!q.pega });
const provas = (await get("provas")).documents || [];
for(const p of provas){
  const id = p.name.split("/").pop(), f = Object.fromEntries(Object.entries(p.fields || {}).map(([k, v]) => [k, val(v)]));
  const docs = ((await get(`provas/${id}/banco`)).documents || []).sort((a, b) => +a.name.split("/").pop() - +b.name.split("/").pop() || a.name.localeCompare(b.name));
  const qs = docs.flatMap(d => (val(d.fields?.questoes) || []).map(canon));
  const h = createHash("sha256").update(JSON.stringify(qs)).digest("hex").slice(0, 16);
  console.log(`PROVA ${id} | ${f.titulo || "-"} | ${qs.length} questoes | docs ${docs.map(d => d.name.split("/").pop()).join(",")} | hash ${h} | atualizado ${f.atualizadoPor || "-"}`);
}
