// Banco v2 da prova CFO: troca as questões e ajusta a configuração (25 questões, 75%, 20 min).
// Uso no Cloud Shell:  openssl enc -d -aes-256-cbc -pbkdf2 -in seed/banco-cfo.enc -out /tmp/b.json && node seed/seed-banco-v2.mjs /tmp/b.json && rm /tmp/b.json
// Escreve com o token do gcloud (dono do projeto). Só mexe nos campos listados da prova; o resto fica como está.
import { readFileSync } from "fs";
import { execSync } from "child_process";
const PROJ = "sistema-gip";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents`;
const token = execSync("gcloud auth print-access-token").toString().trim();
const H = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
const val = v => v === null ? { nullValue: null }
  : v instanceof Date ? { timestampValue: v.toISOString() }
  : Array.isArray(v) ? { arrayValue: { values: v.map(val) } }
  : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v })
  : typeof v === "object" ? { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } }
  : { stringValue: String(v) };
const fields = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, val(x)]));
const nome = p => `projects/${PROJ}/databases/(default)/documents/${p}`;
async function commit(writes){
  const r = await fetch(`${BASE}:commit`, { method:"POST", headers:H, body: JSON.stringify({ writes }) });
  if(!r.ok) throw new Error(`${r.status} ${await r.text()}`);
}
async function ler(p){
  const r = await fetch(`${BASE}/${p}`, { headers:H });
  if(r.status === 404) return null;
  if(!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  return r.json();
}
const banco = JSON.parse(readFileSync(process.argv[2], "utf8"));
const ok = banco.every(q => q.q && Array.isArray(q.op) && q.op.length === 4 && Number.isInteger(q.c) && q.exp);
if(!ok || banco.length < 150) throw new Error("Arquivo do banco inválido.");
const agora = new Date(), temas = [...new Set(banco.map(q => q.tema))];
const writes = [];
const cfg = { nQuestoes: 25, notaMinima: 75, duracaoMin: 20, totalQuestoes: banco.length, temas, atualizadoPor: "Sistema GIP (banco v2)", atualizadoEm: agora };
writes.push({ update: { name: nome("provas/cfo"), fields: fields(cfg) }, updateMask: { fieldPaths: Object.keys(cfg) } });
const LOTE = 60, lotes = Math.ceil(banco.length / LOTE);
for(let i = 0; i < lotes; i++)
  writes.push({ update: { name: nome(`provas/cfo/banco/${i}`), fields: fields({ questoes: banco.slice(i*LOTE, (i+1)*LOTE).map(q => ({ tema:q.tema, q:q.q, op:q.op, c:q.c, exp:q.exp, pega:!!q.pega })) }) } });
for(let i = lotes; i < lotes + 5; i++) if(await ler(`provas/cfo/banco/${i}`)) writes.push({ delete: nome(`provas/cfo/banco/${i}`) });
await commit(writes);
console.log(`BANCO-V2-OK ${banco.length} questões em ${temas.length} assuntos, ${banco.filter(q=>q.pega).length} pegadinhas; prova: 25 questões, 75%, 20 min.`);
