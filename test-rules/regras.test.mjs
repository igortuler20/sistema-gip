// Testes das regras do Firestore no emulador. Uso:
//   cp firestore.rules test-rules/ && cd test-rules && npm i && npx -y firebase-tools@13 emulators:exec --only firestore --project demo-gip "node regras.test.mjs"   (o emulador exige as regras dentro desta pasta)
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { readFileSync } from "fs";
import { doc, getDoc, setDoc, updateDoc, writeBatch, collection, getDocs, Timestamp, serverTimestamp } from "firebase/firestore";

const env = await initializeTestEnvironment({ projectId: "demo-gip",
  firestore: { rules: readFileSync("../firestore.rules", "utf8"), host: "127.0.0.1", port: 8085 } });
const agora = Date.now(), T = ms => Timestamp.fromMillis(ms);
await env.withSecurityRulesDisabled(async c => {
  const db = c.firestore();
  await setDoc(doc(db,"users/mil"), { nome:"Joao", passaporte:"10", status:"ativo", cargo:"Soldado", tipo:"militar" });
  await setDoc(doc(db,"users/mil2"), { nome:"Ana", passaporte:"11", status:"ativo", cargo:"Soldado", tipo:"militar" });
  await setDoc(doc(db,"users/inst"), { nome:"Instrutor", passaporte:"20", status:"ativo", cargo:"Instrutor", tipo:"equipe" });
  await setDoc(doc(db,"users/sub"), { nome:"Sub", passaporte:"30", status:"ativo", cargo:"Sub Comando", tipo:"equipe" });
  await setDoc(doc(db,"provas/cfo"), { titulo:"Prova CFO", ativa:true, nQuestoes:2, notaMinima:50, duracaoMin:30, janelaMin:20, intervaloHoras:24, requisitos:["v1","v2"] });
  await setDoc(doc(db,"provas/livre"), { titulo:"Prova Livre", ativa:true, nQuestoes:2, notaMinima:50, duracaoMin:30, janelaMin:20, intervaloHoras:24 });
  // solicitação enviada, pronta para correção
  await setDoc(doc(db,"solicitacoes/AbCdEfGhIjKlMnOpQrSt"), { uid:"mil", nome:"Joao", passaporte:"10", cargo:"Soldado", provaId:"cfo", provaTitulo:"Prova CFO",
    status:"enviada", nQuestoes:2, notaMinima:50, duracaoMin:30, janelaMin:20, horario:T(agora-600000), iniciadoEm:T(agora-300000), respostas:[1,2], aprovadoPor:"Instrutor" });
  await setDoc(doc(db,"solicitacoes/AbCdEfGhIjKlMnOpQrSt/privado/gabarito"), { c:[1,2], temas:["A","B"] });
  await setDoc(doc(db,"solicitacoes/pend1"), { uid:"mil", nome:"Joao", passaporte:"10", provaId:"livre", provaTitulo:"Prova Livre", status:"pendente", horario:T(agora+3600000) });
  await setDoc(doc(db,"config/discord"), { webhook:"https://discord.com/api/webhooks/1/x" });
});
const as = uid => env.authenticatedContext(uid).firestore(), anon = env.unauthenticatedContext().firestore();
let ok = 0, fal = 0;
const t = async (nome, p) => { try{ await p; ok++; console.log("  ✔", nome); }catch(e){ fal++; console.log("  ✘", nome, "\n    ", e.message.split("\n")[0]); } };
const nova = (db, provaId) => setDoc(doc(collection(db,"solicitacoes")), { uid:"mil", nome:"Joao", passaporte:"10", cargo:"Soldado", provaId, provaTitulo:"x",
  horario:T(agora+7200000), obs:"", status:"pendente", criadoEm:serverTimestamp() });

console.log("Trilha / solicitação");
await t("sem progresso: NÃO pode pedir prova com trilha", assertFails(nova(as("mil"), "cfo")));
await t("prova sem trilha: pode pedir", assertSucceeds(nova(as("mil"), "livre")));
await t("grava o próprio progresso (1 de 2)", assertSucceeds(setDoc(doc(as("mil"),"progresso/mil"), { vistos:{ v1:serverTimestamp() }, nome:"Joao", passaporte:"10", atualizadoEm:serverTimestamp() }, { merge:true })));
await t("trilha incompleta: NÃO pode pedir", assertFails(nova(as("mil"), "cfo")));
await t("conclui o 2º conteúdo (merge)", assertSucceeds(setDoc(doc(as("mil"),"progresso/mil"), { vistos:{ v2:serverTimestamp() }, simulados:{ v1:80 } }, { merge:true })));
await t("trilha completa: pode pedir", assertSucceeds(nova(as("mil"), "cfo")));
await t("NÃO grava progresso de outra pessoa", assertFails(setDoc(doc(as("mil2"),"progresso/mil"), { vistos:{ v9:1 } }, { merge:true })));
await t("NÃO grava campo estranho no progresso", assertFails(setDoc(doc(as("mil"),"progresso/mil"), { admin:true }, { merge:true })));
await t("instrutor lê progresso de todos", assertSucceeds(getDocs(collection(as("inst"),"progresso"))));
await t("militar NÃO lê progresso alheio", assertFails(getDoc(doc(as("mil2"),"progresso/mil"))));

console.log("Correção + certificado");
const cod = "GIP-ABCD-EFGH-IJKL", sid = "AbCdEfGhIjKlMnOpQrSt";
const cert = over => ({ solicitacaoId:sid, nome:"Joao", passaporte:"10", cargo:"Soldado", provaTitulo:"Prova CFO", sigla:"CFO", nota:100, acertosQtd:2, nQuestoes:2, aprovadoPor:"Instrutor", em:serverTimestamp(), ...over });
const corrigir = (db, c, codigo=cod) => { const b = writeBatch(db);
  b.update(doc(db,"solicitacoes",sid), { status:"corrigida", acertos:[true,true], acertosQtd:2, aprovado:true, temasErro:{}, temasTotal:{A:1,B:1}, corrigidoEm:serverTimestamp() });
  b.set(doc(db,"certificados",codigo), c);
  b.set(doc(db,"conclusoes","cfo_mil"), { uid:"mil", nome:"Joao", passaporte:"10", provaId:"cfo", provaTitulo:"Prova CFO", nota:100, solicitacaoId:sid, em:serverTimestamp() });
  return b.commit(); };
await t("NÃO cria certificado com nome trocado", assertFails(corrigir(as("mil"), cert({ nome:"Outro" }))));
await t("NÃO cria certificado com código que não bate", assertFails(corrigir(as("mil"), cert(), "GIP-ZZZZ-EFGH-IJKL")));
await t("correção aprovada + certificado + conclusão (mesma gravação)", assertSucceeds(corrigir(as("mil"), cert())));
await t("qualquer pessoa sem login consulta o código", assertSucceeds(getDoc(doc(anon,"certificados",cod))));
await t("ninguém lista os certificados", assertFails(getDocs(collection(anon,"certificados"))));
await t("NÃO altera certificado", assertFails(updateDoc(doc(as("mil"),"certificados",cod), { nota:10 })));

console.log("Avisos do Discord");
await t("instrutor marca aviso enviado", assertSucceeds(updateDoc(doc(as("inst"),"solicitacoes/pend1"), { avisoPedido:true })));
await t("instrutor NÃO muda status junto com o aviso", assertFails(updateDoc(doc(as("inst"),"solicitacoes/pend1"), { avisoResultado:true, status:"aprovada" })));
await t("militar NÃO marca aviso", assertFails(updateDoc(doc(as("mil"),"solicitacoes/pend1"), { avisoResultado:true })));
await t("instrutor lê o webhook", assertSucceeds(getDoc(doc(as("inst"),"config/discord"))));
await t("militar NÃO lê o webhook", assertFails(getDoc(doc(as("mil"),"config/discord"))));
await t("instrutor NÃO altera o webhook", assertFails(setDoc(doc(as("inst"),"config/discord"), { webhook:"x" })));
await t("Sub Comando altera o webhook", assertSucceeds(setDoc(doc(as("sub"),"config/discord"), { webhook:"https://discord.com/api/webhooks/2/y" })));
await t("dono ainda cancela a solicitação", assertSucceeds(updateDoc(doc(as("mil"),"solicitacoes/pend1"), { status:"cancelada", canceladoEm:serverTimestamp() })));

console.log("Identidade na solicitação e no histórico");
const pedido = over => setDoc(doc(collection(as("mil"),"solicitacoes")), { uid:"mil", nome:"Joao", passaporte:"10", cargo:"Soldado", provaId:"livre", provaTitulo:"x",
  horario:T(agora+7200000), obs:"", status:"pendente", criadoEm:serverTimestamp(), ...over });
await t("NÃO pede prova com nome de outra pessoa", assertFails(pedido({ nome:"Ana" })));
await t("NÃO pede prova com ID de outra pessoa", assertFails(pedido({ passaporte:"11" })));
await t("pede prova com o próprio nome e ID", assertSucceeds(pedido({})));
const registro = (uid, over) => setDoc(doc(collection(as(uid),"logs")), { acao:"Teste", detalhe:"", porUid:uid, porNome:"Joao", alvoUid:null, alvoNome:null, em:serverTimestamp(), ...over });
await t("grava o histórico com o próprio nome", assertSucceeds(registro("mil", {})));
await t("NÃO grava histórico em nome de outra pessoa", assertFails(registro("mil", { porNome:"Sub" })));
await t("NÃO grava campo estranho no histórico", assertFails(registro("mil", { cargo:"Comando" })));

console.log("IDs");
await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(),"ids/10"), { versao:0, uid:"mil" }); });
await t("sem login consulta um ID (login)", assertSucceeds(getDoc(doc(anon,"ids/10"))));
await t("sem login NÃO lista os IDs", assertFails(getDocs(collection(anon,"ids"))));
await t("militar NÃO lista os IDs", assertFails(getDocs(collection(as("mil"),"ids"))));
await t("Sub Comando lista os IDs (backup)", assertSucceeds(getDocs(collection(as("sub"),"ids"))));

console.log(`\nRESULTADO: ${ok} ok, ${fal} falha(s)`);
await env.cleanup(); process.exit(fal ? 1 : 0);
