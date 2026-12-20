// Espelho do banco do Sistema GIP: acompanha o Firestore em tempo real e copia tudo para um SQLite nesta máquina.
// Só lê o Firebase (a credencial não tem permissão de escrita). Uso: node espelho.mjs
import { initializeApp, cert, applicationDefault } from "firebase-admin/app";
import { getFirestore, Timestamp, GeoPoint, DocumentReference } from "firebase-admin/firestore";
import { existsSync, readFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Armazem } from "./armazem.mjs";

const DIR = dirname(fileURLToPath(import.meta.url));
const CFG = {
  projeto: process.env.ESPELHO_PROJETO || "sistema-gip",
  chave: process.env.ESPELHO_CHAVE || join(DIR, "chave.json"),
  dados: process.env.ESPELHO_DADOS || join(DIR, "dados"),
  backupHora: +(process.env.ESPELHO_BACKUP_HORA ?? 4),     // hora do backup diário (horário da VPS)
  backupDias: +(process.env.ESPELHO_BACKUP_DIAS ?? 30),    // quantos backups diários manter
  versoesDias: +(process.env.ESPELHO_VERSOES_DIAS ?? 180), // por quanto tempo guardar versões anteriores
};
// Subcoleções acompanhadas além das coleções principais (descobertas sozinhas)
const SUBCOLECOES = ["banco", "privado", "presenca", "chat"];
// Ponte de conexão da sala de aula: temporária, não vale a cópia
const IGNORAR = ["conexoes", "ice"];

const log = (...a) => console.log(new Date().toISOString(), ...a);
mkdirSync(CFG.dados, { recursive: true });
const arm = new Armazem(join(CFG.dados, "espelho.sqlite"));

const credencial = existsSync(CFG.chave) ? cert(JSON.parse(readFileSync(CFG.chave, "utf8"))) : applicationDefault();
if(!existsSync(CFG.chave)) log(`Aviso: ${CFG.chave} não existe; usando as credenciais padrão desta máquina.`);
initializeApp({ credential: credencial, projectId: CFG.projeto });
const db = getFirestore();

// Converte os tipos do Firestore em JSON legível (datas em ISO 8601)
function serializar(v){
  if(v === null || v === undefined) return v ?? null;
  if(v instanceof Timestamp) return v.toDate().toISOString();
  if(v instanceof GeoPoint) return { lat: v.latitude, lng: v.longitude };
  if(v instanceof DocumentReference) return { ref: v.path };
  if(Buffer.isBuffer(v) || v instanceof Uint8Array) return { bytes: Buffer.from(v).toString("base64") };
  if(Array.isArray(v)) return v.map(serializar);
  if(typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, serializar(x)]));
  return v;
}
const ignorado = caminho => caminho.split("/").some((s, i) => i % 2 === 0 && IGNORAR.includes(s));

const ouvindo = new Map();
let ultimaMudanca = Date.now();
function ouvir(colecao){
  if(ouvindo.has(colecao) || IGNORAR.includes(colecao)) return;
  let tentativa = 0;
  const iniciar = () => {
    let primeira = true;
    const unsub = db.collectionGroup(colecao).onSnapshot(snap => {
      tentativa = 0;
      const r = arm.transacao(() => {
        let gravados = 0, removidos = 0;
        for(const ch of snap.docChanges()){
          const caminho = ch.doc.ref.path;
          if(ignorado(caminho)) continue;
          if(ch.type === "removed"){ if(arm.remover(caminho)) removidos++; }
          else if(arm.gravar(caminho, serializar(ch.doc.data()), ch.doc.updateTime?.toDate().toISOString())) gravados++;
        }
        if(primeira){ removidos += arm.reconciliar(colecao, snap.docs.map(d => d.ref.path).filter(c => !ignorado(c))); }
        return { gravados, removidos };
      });
      if(primeira) log(`${colecao}: ${snap.size} documento(s) acompanhados` + (r.gravados || r.removidos ? ` (${r.gravados} novos/alterados, ${r.removidos} removidos desde a última vez)` : ""));
      else if(r.gravados || r.removidos) log(`${colecao}: ${r.gravados} novo(s)/alterado(s), ${r.removidos} removido(s)`);
      primeira = false; ultimaMudanca = Date.now();
      arm.estado("ultima_sincronizacao", new Date().toISOString());
    }, erro => {
      const espera = Math.min(300, 5 * 2 ** tentativa++);
      log(`${colecao}: conexão perdida (${erro.code || ""} ${erro.message}). Tentando de novo em ${espera}s.`);
      try{ unsub(); }catch(e){}
      ouvindo.set(colecao, setTimeout(iniciar, espera * 1000));
    });
    ouvindo.set(colecao, unsub);
  };
  iniciar();
}

// Coleções principais: descobertas no Firebase (e verificadas de novo a cada 6 h, para pegar módulos novos)
async function descobrir(){
  try{
    const cols = (await db.listCollections()).map(c => c.id);
    for(const c of [...cols, ...SUBCOLECOES]) ouvir(c);
  }catch(e){ log("Falha ao listar as coleções:", e.code || "", e.message); }
}

// Backup diário e limpeza de versões antigas
let ultimoBackup = "";
async function rotinaDiaria(){
  const agora = new Date(), dia = agora.toISOString().slice(0, 10);
  if(agora.getHours() !== CFG.backupHora || ultimoBackup === dia) return;
  ultimoBackup = dia;
  try{
    const arq = await arm.backup(join(CFG.dados, "backups"), CFG.backupDias);
    const v = arm.limparVersoes(CFG.versoesDias);
    log(`Backup diário salvo em ${arq}` + (v ? ` · ${v} versão(ões) antiga(s) descartada(s)` : ""));
  }catch(e){ log("Falha no backup diário:", e.message); }
}

function resumo(){
  const r = arm.resumo();
  log(`Espelho: ${r.reduce((s, x) => s + x.ativos, 0)} documentos ativos em ${r.length} coleções` +
    ` · última sincronização ${new Date(ultimaMudanca).toISOString()}`);
}

log(`Espelho do projeto ${CFG.projeto} iniciado. Banco local: ${join(CFG.dados, "espelho.sqlite")}`);
arm.estado("iniciado_em", new Date().toISOString());
await descobrir();
setInterval(descobrir, 6 * 3600 * 1000);
setInterval(rotinaDiaria, 60 * 1000);
setInterval(resumo, 3600 * 1000);
setTimeout(resumo, 30 * 1000);
const parar = () => { log("Encerrando o espelho."); process.exit(0); };
process.on("SIGTERM", parar); process.on("SIGINT", parar);
