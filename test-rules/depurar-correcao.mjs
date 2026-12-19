// Simula, no motor de regras do Firebase, a gravação da correção de uma solicitação real
// (atualização da solicitação + certificado + conclusão), com os dados reais do banco.
// Uso no Cloud Shell:  node test-rules/depurar-correcao.mjs <idDaSolicitacao>
import { execSync } from "child_process";
import { readFileSync } from "fs";
const sid = process.argv[2];
const token = execSync("gcloud auth print-access-token").toString().trim();
const H = { Authorization:`Bearer ${token}`, "x-goog-user-project":"sistema-gip" };
const BASE = "https://firestore.googleapis.com/v1/projects/sistema-gip/databases/(default)/documents";
const plain = f => { const k = Object.keys(f||{})[0], x = (f||{})[k];
  return k === "stringValue" ? x : k === "integerValue" ? +x : k === "doubleValue" ? x : k === "booleanValue" ? x : k === "timestampValue" ? x
    : k === "arrayValue" ? (x.values||[]).map(plain) : k === "mapValue" ? Object.fromEntries(Object.entries(x.fields||{}).map(([a,b]) => [a, plain(b)])) : null; };
const ler = async p => { const j = await (await fetch(`${BASE}/${p}`, { headers:H })).json(); return Object.fromEntries(Object.entries(j.fields||{}).map(([k,v]) => [k, plain(v)])); };
const s = await ler(`solicitacoes/${sid}`), g = await ler(`solicitacoes/${sid}/privado/gabarito`), u = await ler(`users/${s.uid}`), pv = await ler(`provas/${s.provaId}`);
// Opcional: --pad 25 estende a prova real até N questões (acertando as extras) e inclui as métricas novas,
// para conferir que a correção continua abaixo do limite de 1000 expressões
const pad = process.argv.indexOf("--pad") > 0 ? +process.argv[process.argv.indexOf("--pad")+1] : 0;
if(pad > g.c.length){ while(g.c.length < pad){ g.c.push(1); s.respostas.push(1); } s.nQuestoes = pad; s.tempos = Array(pad).fill(20); s.trocas = Array(pad).fill(0); s.saidas = 1;
  if(s.status === "corrigida"){ s.status = "enviada"; ["acertos","acertosQtd","aprovado","temasErro","temasTotal","corrigidoEm","avisoResultado"].forEach(k => delete s[k]); } }
const acertos = g.c.map((c,i) => s.respostas[i] === c), acertosQtd = acertos.filter(Boolean).length, aprovado = acertosQtd*100 >= s.notaMinima*s.nQuestoes;
const depois = { ...s, status:"corrigida", acertos, acertosQtd, aprovado, temasErro:{}, temasTotal:{}, corrigidoEm:"agora" };
const h = sid.toUpperCase().replace(/[^A-Z0-9]/g,""), cod = `GIP-${h.slice(0,4)}-${h.slice(4,8)}-${h.slice(8,12)}`;
const D = p => `/databases/(default)/documents/${p}`;
const mocks = [
  { function:"get", args:[{ exactValue:D(`users/${s.uid}`) }], result:{ value:{ data:u } } },
  { function:"exists", args:[{ exactValue:D(`users/${s.uid}`) }], result:{ value:true } },
  { function:"get", args:[{ exactValue:D(`solicitacoes/${sid}/privado/gabarito`) }], result:{ value:{ data:g } } },
  { function:"get", args:[{ exactValue:D(`provas/${s.provaId}`) }], result:{ value:{ data:pv } } },
  { function:"getAfter", args:[{ exactValue:D(`solicitacoes/${sid}`) }], result:{ value:{ data:depois } } },
];
const req = (method, path, data, atual) => ({ expectation:"ALLOW", functionMocks:mocks,
  request:{ auth:{ uid:s.uid }, method, path:D(path), time:new Date().toISOString(), resource:{ data } }, ...(atual ? { resource:{ data:atual } } : {}) });
const sigla = pv.sigla || "CFO";
const casos = [
  ["atualizar solicitação (correção)", req("update", `solicitacoes/${sid}`, depois, s)],
  ["criar certificado " + cod, req("create", `certificados/${cod}`, { solicitacaoId:sid, nome:s.nome, passaporte:s.passaporte, cargo:s.cargo||"", provaTitulo:s.provaTitulo, sigla, nota:Math.round(acertosQtd*100/s.nQuestoes), acertosQtd, nQuestoes:s.nQuestoes, aprovadoPor:s.aprovadoPor||"", em:"agora" })],
  ["criar conclusão", req("create", `conclusoes/${s.provaId}_${s.uid}`, { uid:s.uid, nome:s.nome, passaporte:s.passaporte, cargo:s.cargo||"", provaId:s.provaId, provaTitulo:s.provaTitulo, sigla, nota:95, acertosQtd, nQuestoes:s.nQuestoes, solicitacaoId:sid, aprovadoPor:s.aprovadoPor||"", em:"agora" })],
];
console.log(`${s.nome}: ${acertosQtd}/${s.nQuestoes}, aprovado=${aprovado}, status=${s.status}`);
const r = await fetch("https://firebaserules.googleapis.com/v1/projects/sistema-gip:test", { method:"POST", headers:{ ...H, "Content-Type":"application/json" },
  body: JSON.stringify({ source:{ files:[{ name:"firestore.rules", content:readFileSync(new URL("../firestore.rules", import.meta.url), "utf8") }] }, testSuite:{ testCases:casos.map(c => c[1]) } }) });
const j = await r.json();
if(!j.testResults){ console.log(JSON.stringify(j).slice(0,1500)); process.exit(2); }
j.testResults.forEach((t,i) => console.log(t.state === "SUCCESS" ? "PERMITIDO" : "NEGADO   ", casos[i][0], t.state === "SUCCESS" ? "" : JSON.stringify({ msgs:t.debugMessages, pos:t.errorPosition, calls:(t.functionCalls||[]).map(f => f.function + " " + JSON.stringify(f.args).slice(0,90)) }).slice(0,900)));
