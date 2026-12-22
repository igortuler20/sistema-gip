// Backup completo do Firestore pelo lado do servidor (Cloud Shell), com acesso de administrador:
// descobre sozinho todas as coleções e subcoleções, inclusive as que o site não enxerga.
// Uso no Cloud Shell:  node backup/backup-servidor.mjs
// Gera ~/backups/backup-sistema-gip-AAAA-MM-DD-HH-MM.json (mesmo formato do botão do site) e mostra a contagem.
import { execSync } from "child_process";
import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";
import { homedir } from "os";

const token = execSync("gcloud auth print-access-token").toString().trim();
const H = { Authorization:`Bearer ${token}`, "x-goog-user-project":"sistema-gip", "Content-Type":"application/json" };
const RAIZ = "projects/sistema-gip/databases/(default)/documents";
const API = "https://firestore.googleapis.com/v1/";

// Valor REST do Firestore -> mesmo formato do backup do site
const conv = v => {
  const k = Object.keys(v)[0], x = v[k];
  switch(k){
    case "nullValue": return null;
    case "booleanValue": return x;
    case "integerValue": return Number(x);
    case "doubleValue": return x;
    case "stringValue": return x;
    case "timestampValue": return { __tipo:"timestamp", valor:new Date(x).toISOString() };
    case "bytesValue": return { __tipo:"bytes", valor:x };
    case "referenceValue": return { __tipo:"ref", valor:x.split("/documents/")[1] };
    case "geoPointValue": return { __tipo:"geo", valor:[x.latitude||0, x.longitude||0] };
    case "arrayValue": return (x.values||[]).map(conv);
    case "mapValue": return Object.fromEntries(Object.entries(x.fields||{}).map(([a,b]) => [a, conv(b)]));
    default: return null;
  }
};
// Pedido com limite de tempo e até 5 tentativas (a rede do Cloud Shell às vezes trava uma conexão)
async function pedir(url, opts){
  for(let t = 1; ; t++){
    try{
      const r = await fetch(url, { ...opts, headers:H, signal:AbortSignal.timeout(60000) });
      const j = await r.json(); if(r.ok) return j;
      if(r.status < 500 && r.status !== 429) throw Object.assign(new Error(JSON.stringify(j).slice(0,300)), { fatal:true });
      throw new Error(`HTTP ${r.status}`);
    }catch(e){ if(e.fatal || t >= 5) throw e; await new Promise(ok => setTimeout(ok, 1500 * t)); }
  }
}
const post = (url, body) => pedir(url, { method:"POST", body:JSON.stringify(body) });
const get = url => pedir(url, {});

async function colecoesDe(pai){
  const ids = []; let pageToken;
  do{ const j = await post(`${API}${pai}:listCollectionIds`, { pageSize:300, pageToken }); ids.push(...(j.collectionIds||[])); pageToken = j.nextPageToken; } while(pageToken);
  return ids;
}
const docs = {}, contagem = {};
let lidos = 0;
const emLotes = async (lista, fn, n = 6) => { for(let i = 0; i < lista.length; i += n) await Promise.all(lista.slice(i, i+n).map(fn)); };
async function copiarColecao(pai, col, nivel = 0){
  let pageToken; const nomes = [];
  do{
    const j = await get(`${API}${pai}/${col}?pageSize=${col === "partes" ? 2 : 100}&showMissing=true${pageToken ? `&pageToken=${pageToken}` : ""}`);
    for(const d of j.documents || []){
      const caminho = d.name.split("/documents/")[1];
      if(d.fields || d.createTime){ docs[caminho] = Object.fromEntries(Object.entries(d.fields||{}).map(([a,b]) => [a, conv(b)])); contagem[col] = (contagem[col]||0) + 1; }
      nomes.push(d.name); lidos++;
    }
    pageToken = j.nextPageToken;
  } while(pageToken);
  if(nivel === 0) console.log(`${col}: ${nomes.length} documento(s)…`);
  else if(col === "partes" || col === "banco") process.stdout.write(`  ${pai.split("/documents/")[1]}/${col}: ${nomes.length}\n`);
  // subcoleções de cada documento, 16 de cada vez
  await emLotes(nomes, async nome => { for(const sub of await colecoesDe(nome)) await copiarColecao(nome, sub, nivel + 1); });
}
for(const c of await colecoesDe(RAIZ)) await copiarColecao(RAIZ, c);
const total = Object.keys(docs).length;
const agora = new Date().toLocaleString("sv-SE", { timeZone:"America/Sao_Paulo" }).slice(0,16).replace(/[: ]/g, "-");
const pasta = join(homedir(), "backups"); mkdirSync(pasta, { recursive:true });
const arq = join(pasta, `backup-sistema-gip-${agora}.json`);
const conteudo = JSON.stringify({ formato:"gip-backup-1", projeto:"sistema-gip", origem:"servidor (Cloud Shell)", geradoEm:new Date().toISOString(), total, contagem, falhas:[], docs });
writeFileSync(arq, conteudo);
console.log(`\r${total} documentos salvos em ${arq} (${(conteudo.length/1024/1024).toFixed(2)} MB)`);
console.log(Object.entries(contagem).sort().map(([c,n]) => `${c}: ${n}`).join(" · "));
