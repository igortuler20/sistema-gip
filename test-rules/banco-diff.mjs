// Mostra uma impressão curta de cada questão do banco CFO (ou as questões pedidas por número, por extenso).
// Uso: node test-rules/banco-diff.mjs            → lista de hashes (8 letras) por questão
//      node test-rules/banco-diff.mjs 5,17,30    → mostra essas questões em JSON (base64, uma por linha)
import { execSync } from "child_process";
import { createHash } from "crypto";
const token = execSync("gcloud auth print-access-token").toString().trim();
const base = "https://firestore.googleapis.com/v1/projects/sistema-gip/databases/(default)/documents";
const val = v => v == null ? null : "stringValue" in v ? v.stringValue : "integerValue" in v ? +v.integerValue : "booleanValue" in v ? v.booleanValue
  : "doubleValue" in v ? v.doubleValue : "arrayValue" in v ? (v.arrayValue.values || []).map(val)
  : "mapValue" in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, val(x)])) : null;
const r = await (await fetch(`${base}/provas/cfo/banco?pageSize=50`, { headers:{ Authorization:`Bearer ${token}` } })).json();
const docs = (r.documents || []).sort((a, b) => +a.name.split("/").pop() - +b.name.split("/").pop());
const qs = docs.flatMap(d => val(d.fields.questoes) || []);
const canon = q => ({ tema:q.tema ?? "", q:q.q ?? "", op:q.op ?? [], c:q.c ?? -1, exp:q.exp ?? "", pega:!!q.pega });
const pedidas = String(process.argv[2] || "").split(",").filter(Boolean).map(Number);
if(!pedidas.length){ console.log("N=" + qs.length + " " + qs.map(q => createHash("sha256").update(JSON.stringify(canon(q))).digest("hex").slice(0, 6)).join(" ")); console.log("CHAVES " + [...new Set(qs.flatMap(Object.keys))].join(",")); }
else for(const i of pedidas) console.log(`Q${i} ${Buffer.from(JSON.stringify(qs[i])).toString("base64")}`);
