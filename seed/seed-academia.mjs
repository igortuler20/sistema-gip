// Carga inicial da Academia: prova CFO (banco de 200 questões), conteúdo Curso CFO e cargos da militar.
// Uso no Cloud Shell:  node seed/seed-academia.mjs banco.json
// Escreve com o token do gcloud (dono do projeto), por isso não passa pelas regras do app.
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
const agora = new Date();
const temas = [...new Set(banco.map(q => q.tema))];
const writes = [];
writes.push({ update: { name: nome("provas/cfo"), fields: fields({
  titulo: "Prova do Curso CFO", descricao: "Avaliação final do Curso de Formação de Oficiais: comunicação, acompanhamento, abordagem, legalidade, uso da força e procedimentos.",
  nQuestoes: 20, notaMinima: 65, duracaoMin: 30, janelaMin: 20, ativa: true, totalQuestoes: banco.length, temas,
  criadoPor: "Sistema GIP", criadoEm: agora, atualizadoPor: "Sistema GIP", atualizadoEm: agora }) } });
for(let i = 0; i < banco.length; i += 60)
  writes.push({ update: { name: nome(`provas/cfo/banco/${i/60}`), fields: fields({ questoes: banco.slice(i, i+60) }) } });
writes.push({ update: { name: nome("cursos/curso-cfo"), fields: fields({
  titulo: "Curso CFO · Curso de Formação de Oficiais", descricao: "Material completo do CFO: comunicação e códigos, patrulha, acompanhamento, abordagens, legalidade, uso da força, giroflex, perímetro e Código 5.",
  tipo: "conteudo", publicado: true, paraTodas: true, patentes: [], visivelPara: ["todos"], url: "https://claude.ai/artifact/2CwUnM6bcSYFgfS5kCgTNY",
  nPartes: 0, tamanho: 0, ordem: 1, criadoPor: "Tommy Napier", criadoEm: agora, atualizadoPor: "Tommy Napier", atualizadoEm: agora }) } });
const cfg = await ler("config/academia");
if(!cfg || !cfg.fields || !cfg.fields.cargos){
  const ant = cfg?.fields?.patentes?.arrayValue?.values?.map(v => v.stringValue);
  const cargos = ant && ant.length ? ant : ["Recruta","Soldado","Cabo","3º Sargento","2º Sargento","1º Sargento","Subtenente","Aspirante","2º Tenente","1º Tenente","Capitão","Major","Tenente-Coronel","Coronel","Corregedor","SSP","Ministro da Defesa"];
  writes.push({ update: { name: nome("config/academia"), fields: fields({ cargos, atualizadoPor: "Sistema GIP", atualizadoEm: agora }) }, updateMask: { fieldPaths: ["cargos","atualizadoPor","atualizadoEm"] } });
}
await commit(writes);
console.log(`ACADEMIA-OK prova cfo com ${banco.length} questões em ${temas.length} assuntos; ${writes.length} gravações.`);
