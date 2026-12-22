// Restaura um backup do sistema GIP (arquivo do botão "Fazer backup agora" ou do backup-servidor.mjs).
// Uso no Cloud Shell (envie o arquivo pelo menu ⋮ > Upload):
//   node backup/restaurar.mjs ~/backup-sistema-gip-....json                → só confere: mostra o que seria gravado
//   node backup/restaurar.mjs ~/backup-sistema-gip-....json --gravar       → grava TODOS os documentos do arquivo
//   node backup/restaurar.mjs arquivo.json --gravar --so recrutamentos     → grava só uma coleção (e as subcoleções dela)
// Grava por cima do documento de mesmo caminho; não apaga nada que exista no banco e não esteja no arquivo.
import { execSync } from "child_process";
import { readFileSync } from "fs";

const [arquivo, ...op] = process.argv.slice(2);
if(!arquivo){ console.log("Uso: node backup/restaurar.mjs <arquivo.json> [--gravar] [--so <coleção>]"); process.exit(1); }
const gravar = op.includes("--gravar"), so = op.includes("--so") ? op[op.indexOf("--so")+1] : null;
const bk = JSON.parse(readFileSync(arquivo, "utf8"));
if(bk.formato !== "gip-backup-1"){ console.log("Arquivo não reconhecido como backup do sistema GIP."); process.exit(1); }

const rest = v => {
  if(v === null || v === undefined) return { nullValue:null };
  if(typeof v === "boolean") return { booleanValue:v };
  if(typeof v === "number") return Number.isInteger(v) ? { integerValue:String(v) } : { doubleValue:v };
  if(typeof v === "string") return { stringValue:v };
  if(Array.isArray(v)) return { arrayValue:{ values:v.map(rest) } };
  if(v.__tipo === "timestamp") return { timestampValue:v.valor };
  if(v.__tipo === "bytes") return { bytesValue:v.valor };
  if(v.__tipo === "ref") return { referenceValue:`projects/sistema-gip/databases/(default)/documents/${v.valor}` };
  if(v.__tipo === "geo") return { geoPointValue:{ latitude:v.valor[0], longitude:v.valor[1] } };
  return { mapValue:{ fields:Object.fromEntries(Object.entries(v).map(([k,x]) => [k, rest(x)])) } };
};
const caminhos = Object.keys(bk.docs).filter(c => !so || c === so || c.startsWith(so + "/"));
console.log(`Backup de ${bk.geradoEm} (${bk.geradoPor || bk.origem || ""}): ${bk.total} documentos no arquivo, ${caminhos.length} selecionados.`);
const porCol = {}; caminhos.forEach(c => { const k = c.split("/")[0]; porCol[k] = (porCol[k]||0) + 1; });
console.log(Object.entries(porCol).sort().map(([c,n]) => `${c}: ${n}`).join(" · "));
if(!gravar){ console.log("\nNada foi gravado. Para restaurar de verdade, rode de novo com --gravar."); process.exit(0); }

const token = execSync("gcloud auth print-access-token").toString().trim();
const URL = "https://firestore.googleapis.com/v1/projects/sistema-gip/databases/(default)/documents:commit";
let feitos = 0;
for(let i = 0; i < caminhos.length; i += 400){
  const writes = caminhos.slice(i, i+400).map(c => ({ update:{ name:`projects/sistema-gip/databases/(default)/documents/${c}`, fields:rest(bk.docs[c]).mapValue.fields } }));
  const r = await fetch(URL, { method:"POST", headers:{ Authorization:`Bearer ${token}`, "x-goog-user-project":"sistema-gip", "Content-Type":"application/json" }, body:JSON.stringify({ writes }) });
  if(!r.ok){ console.log(`\nERRO no lote ${i/400+1}:`, (await r.text()).slice(0,400)); process.exit(2); }
  feitos += writes.length; process.stdout.write(`\r${feitos} de ${caminhos.length} gravados…`);
}
console.log(`\nRestauração concluída: ${feitos} documentos gravados.`);
