// Testa as regras novas no motor de regras do próprio Firebase (API firebaserules:test),
// com documentos simulados. Não precisa de emulador. Uso no Cloud Shell:
//   node test-rules/api.test.mjs
import { execSync } from "child_process";
import { readFileSync } from "fs";
const token = execSync("gcloud auth print-access-token").toString().trim();
let src = readFileSync(new URL("../firestore.rules", import.meta.url), "utf8");
// Rota só de teste para exercitar a função da trilha isoladamente (o create real exige timestamps,
// que a API de testes não representa)
src = src.replace("    // Qualquer outra coleção fica bloqueada", "    match /teste_trilha/{x} { allow create: if trilhaOk(request.resource.data.provaId); }\n    // Qualquer outra coleção fica bloqueada");
// O prazo depende de timestamps, que a API de testes não representa: neste teste o prazo é dado como cumprido
src = src.replace("&& request.time <= prazo(resource.data)\n          // métricas", "&& true\n          // métricas");
// Idem para o horário do servidor nas métricas (o site sempre manda serverTimestamp)
// Idem para o horário do agendamento manual
src = src.replace("&& request.resource.data.horario is timestamp && request.resource.data.horario > request.time // agendar-manual", "&& true");
// Idem para o novo horário do reagendamento
src = src.replace("&& request.resource.data.horario is timestamp && request.resource.data.horario > request.time // novo horário no futuro", "&& true");
src = src.replace("&& cresce('sessoes', 1)\n        && request.resource.data.atualizadoEm == request.time;", "&& cresce('sessoes', 1);");
// Apoio de outras guarnições: os horários (serverTimestamp e prazo de 24h) não são representáveis na API de testes
src = src.replace("request.resource.data.criadoEm == request.time; // hora-apoio", "true;")
  .replace("request.resource.data.respondidoEm == request.time // hora-apoio", "true")
  .replace("request.resource.data.prorrogadoEm == request.time); // hora-apoio", "true);")
  .replace("\n        && request.time < r.criadoEm + duration.value(2, 'h'); // janela-apoio", ";")
  .replace("return request.time < resource.data.get('prorrogadoEm', resource.data.criadoEm) + duration.value(24, 'h'); // prazo-apoio", "return true;");
// Edital COT: o horário de envio (serverTimestamp) também não é representável
src = src.replace("request.resource.data.criadoEm == request.time; // hora-cand", "true;");
src = src.replace("request.resource.data.em == request.time; // hora-penal", "true;");
if(/hora-penal/.test(src)) { console.log("ERRO: marcador do Curso Penal não substituído"); process.exit(1); }
if(/hora-cand/.test(src)) { console.log("ERRO: marcador do edital não substituído"); process.exit(1); }
if(/-apoio/.test(src.replace(/\/\/ ---------- Apoio/g, ""))) { console.log("ERRO: marcador de horário do apoio não substituído"); process.exit(1); }
const D = p => `/databases/(default)/documents/${p}`;
const U = { mil:{nome:"Joao",passaporte:"10",status:"ativo",cargo:"Soldado",tipo:"militar"}, mil2:{nome:"Ana",passaporte:"11",status:"ativo",cargo:"Soldado",tipo:"militar"},
  inst:{nome:"Instrutor",passaporte:"20",status:"ativo",cargo:"Instrutor",tipo:"equipe"}, sub:{nome:"Sub",passaporte:"30",status:"ativo",cargo:"Sub Comando",tipo:"equipe"},
  rec:{nome:"Recrutador",passaporte:"40",status:"ativo",cargo:"Recrutador",tipo:"equipe"} };
const usuarios = Object.entries(U).flatMap(([id, d]) => [
  { function:"get", args:[{ exactValue: D(`users/${id}`) }], result:{ value:{ data:d } } },
  { function:"exists", args:[{ exactValue: D(`users/${id}`) }], result:{ value:true } } ]);
const mock = (fn, path, value) => ({ function:fn, args:[{ exactValue: D(path) }], result:{ value } });
const caso = (nome, esperado, uid, method, path, { novo, atual, mocks = [] } = {}) => ({ nome, tc: {
  expectation: esperado, functionMocks: [...usuarios, ...mocks],
  request: { ...(uid ? { auth:{ uid } } : {}), method, path: D(path), time:"2026-12-18T16:00:00Z", ...(novo ? { resource:{ data:novo } } : {}) },
  ...(atual ? { resource:{ data:atual } } : {}) } });

const provaTrilha = mock("get", "provas/cfo", { data:{ requisitos:["v1","v2"] } });
const sid = "AbCdEfGhIjKlMnOpQrSt", cod = "GIP-ABCD-EFGH-IJKL";
const sol = { uid:"mil", nome:"Joao", passaporte:"10", provaTitulo:"Prova CFO", status:"corrigida", aprovado:true, acertosQtd:2, nQuestoes:2 };
const cert = o => ({ solicitacaoId:sid, nome:"Joao", passaporte:"10", cargo:"Soldado", provaTitulo:"Prova CFO", sigla:"CFO", nota:100, acertosQtd:2, nQuestoes:2, aprovadoPor:"Instrutor", ...o });
const solMock = mock("getAfter", `solicitacoes/${sid}`, { data:sol });
const recr = { aplicadorUid:"rec", candidatoNome:"Fulano", candidatoId:"10", notaFinal:40, aprovado:false, excluido:false, numero:1 };
const pend = { uid:"mil", nome:"Joao", passaporte:"10", provaId:"livre", provaTitulo:"Prova Livre", status:"pendente" };

const emAnd = { uid:"mil", nome:"Joao", passaporte:"10", provaId:"cfo", status:"em_andamento", nQuestoes:3, respostas:[-1,-1,-1] };
const salva = o => ({ ...emAnd, respostas:[1,2,-1], ...o });
const aula = { titulo:"CFO ao vivo", instrutorUid:"inst", instrutorNome:"Instrutor", status:"ao_vivo", comAudio:false };
const aulaMock = mock("get", "aulas/a1", { data:aula });
const pres = { nome:"Joao", passaporte:"10", cargo:"Soldado", entrouEm:"x", ultimoSinal:"y", segundos:60 };
const recNovo = { aplicadorUid:"rec", excluido:false, candidatoNome:"Fulano", candidatoId:"55", modo:"direto", candidatoSexo:"M", notaFinal:80, observacao:"bom", numero:7 };
const cont = mock("getAfter", "meta/contadores", { data:{ recrutamento:7 } });
const blNovo = { nome:"Fulano", motivo:"desrespeito na prova", ate:null, ativo:true, incluidoPor:"Sub", incluidoPorUid:"sub" };
const met = { leituras:100, escritas:10, bytes:5000, sessoes:2 };
const erro = { msg:"permission-denied: x", tipo:"firebase", detalhe:"", pagina:"academia", uid:"mil", nome:"Joao", cargo:"Soldado", navegador:"Chrome", versao:"v" };
const penalReg = o => ({ uid:"mil", nome:"Joao", passaporte:"10", cargo:"Soldado", aprovado:true, situacoes:[{ tipo:"prim" },{ tipo:"multa" }], em:"x", versao:1, ...o });
const penalMock = o => mock("getAfter", "penal/PqRsTuVwXyZaBcDeFgHi", { data:penalReg(o) });
const penalConc = o => ({ uid:"mil", nome:"Joao", passaporte:"10", cargo:"Soldado", provaId:"penal", provaTitulo:"Curso Penal", sigla:"PENAL", nota:100, acertosQtd:2, nQuestoes:2, penalId:"PqRsTuVwXyZaBcDeFgHi", aprovadoPor:"", em:"x", ...o });
const penalCert = o => ({ penalId:"PqRsTuVwXyZaBcDeFgHi", nome:"Joao", passaporte:"10", cargo:"Soldado", provaTitulo:"Curso Penal", sigla:"PENAL", nota:100, acertosQtd:2, nQuestoes:2, aprovadoPor:"", em:"x", ...o });
const solRk = { uid:"mil", nome:"Joao", provaId:"cfo", status:"corrigida", aprovado:true, acertosQtd:23, nQuestoes:25, duracaoMin:10 };
const rk = { uid:"mil", nome:"Joao", cargo:"Soldado", provaId:"cfo", provaTitulo:"Prova do Curso CFO", acertos:23, total:25, segundos:600 };
const solM = d => mock("get", "solicitacoes/r1", { data:{ ...solRk, ...d } });
const solCorr = { uid:"mil", nome:"Joao", provaId:"cfo", status:"corrigida", aprovado:true, acertosQtd:24, nQuestoes:25 };
const anula = { ...solCorr, anulada:true, aprovado:false, motivoAnulacao:"cola comprovada", anuladaPor:"Sub", anuladaPorUid:"sub" };
const agd = { uid:"mil", nome:"Joao", passaporte:"10", provaId:"cfo", status:"aprovada", janelaMin:20, nQuestoes:25 };
const reag = { ...agd, janelaMin:30, motivoReagendamento:"sem instrutor", reagendadoPor:"Instrutor", reagendadoPorUid:"inst", reagendamentos:1 };
const man = { uid:"mil", nome:"Joao", passaporte:"10", cargo:"Soldado", provaId:"cfo", provaTitulo:"Prova CFO", obs:"", status:"pendente", agendadoPor:"Instrutor", agendadoPorUid:"inst" };
const pvAtiva = mock("get", "provas/cfo", { data:{ ativa:true } });
const ins = { uid:"mil", div:"cot", nome:"Joao", passaporte:"10", cargo:"Soldado", idade:21, video:"https://youtu.be/abc", obs:"Quero agregar nas ações", status:"pendente", discordOk:false };
const cotSemCfg = mock("exists", "divisoes/cot", false), coreFechada = [mock("exists", "divisoes/core", true), mock("get", "divisoes/core", { data:{ aberta:false } })];
const cotFechada = [mock("exists", "divisoes/cot", true), mock("get", "divisoes/cot", { data:{ aberta:false } })];
const apNovo = { recId:"R1", recNumero:7, candidatoId:"55", candidatoNome:"Fulano", recrutadorUid:"rec", recrutadorNome:"Recrutador", recrutadorId:"40", apoiadorId:"10", apoiadorNome:"Joao", apoiadorUnidade:"1º BPM", funcao:"acompanhou", status:"aguardando", criadoEm:"x", tardio:false };
const recApoio = (o = {}) => mock("getAfter", "recrutamentos/R1", { data:{ aplicadorUid:"rec", candidatoId:"55", numero:7, excluido:false, ...o } });
const conf = { ...apNovo, status:"confirmado", respondidoEm:"t", apoiadorUid:"mil", apoiadorNome:"Joao", provaUrl:"https://medal.tv/clip/abc", provaHash:"a".repeat(64) };
const val = { ...conf, status:"validado", validadoPor:"Sub", validadoPorUid:"sub", validadoEm:"t", motivoValidacao:"" };
const imgSim = mock("existsAfter", "apoios/R1_10/prova/img", true), imgNao = mock("existsAfter", "apoios/R1_10/prova/img", false);
const paiApoio = mock("get", "apoios/R1_10", { data:apNovo });
const casosApoio = [
  caso("apoio: recrutador indica oficial de outra guarnição", "ALLOW", "rec", "create", "apoios/R1_10", { novo:apNovo, mocks:[recApoio()] }),
  caso("apoio: recrutador NÃO se indica", "DENY", "rec", "create", "apoios/R1_40", { novo:{ ...apNovo, apoiadorId:"40" }, mocks:[recApoio()] }),
  caso("apoio: id do documento tem que bater", "DENY", "rec", "create", "apoios/R1_11", { novo:apNovo, mocks:[recApoio()] }),
  caso("apoio: NÃO nasce confirmado", "DENY", "rec", "create", "apoios/R1_10", { novo:{ ...apNovo, status:"confirmado" }, mocks:[recApoio()] }),
  caso("apoio: NÃO indica em recrutamento de outro", "DENY", "rec", "create", "apoios/R1_10", { novo:apNovo, mocks:[recApoio({ aplicadorUid:"inst" })] }),
  caso("apoio: NÃO indica o próprio conscrito", "DENY", "rec", "create", "apoios/R1_55", { novo:{ ...apNovo, apoiadorId:"55" }, mocks:[recApoio()] }),
  caso("apoio: militar NÃO indica", "DENY", "mil", "create", "apoios/R1_11", { novo:{ ...apNovo, apoiadorId:"11", recrutadorUid:"mil", recrutadorId:"10" }, mocks:[recApoio({ aplicadorUid:"mil" })] }),
  caso("apoio: apoiador confirma com link", "ALLOW", "mil", "update", "apoios/R1_10", { novo:conf, atual:apNovo }),
  caso("apoio: confirmar SEM prova recusado", "DENY", "mil", "update", "apoios/R1_10", { novo:{ ...conf, provaUrl:undefined }, atual:apNovo }),
  caso("apoio: outro oficial NÃO confirma por ele", "DENY", "mil2", "update", "apoios/R1_10", { novo:{ ...conf, apoiadorUid:"mil2", apoiadorNome:"Ana" }, atual:apNovo }),
  caso("apoio: apoiador NÃO se valida", "DENY", "mil", "update", "apoios/R1_10", { novo:{ ...conf, status:"validado" }, atual:apNovo }),
  caso("apoio: apoiador nega", "ALLOW", "mil", "update", "apoios/R1_10", { novo:{ ...apNovo, status:"recusado", respondidoEm:"t", apoiadorUid:"mil", apoiadorNome:"Joao", resposta:"não estava lá" }, atual:apNovo }),
  caso("apoio: confirma com imagem enviada", "ALLOW", "mil", "update", "apoios/R1_10", { novo:{ ...conf, provaUrl:undefined, provaImg:true }, atual:apNovo, mocks:[imgSim] }),
  caso("apoio: imagem que não foi enviada", "DENY", "mil", "update", "apoios/R1_10", { novo:{ ...conf, provaUrl:undefined, provaImg:true }, atual:apNovo, mocks:[imgNao] }),
  caso("apoio: Sub valida", "ALLOW", "sub", "update", "apoios/R1_10", { novo:val, atual:conf }),
  caso("apoio: recrutador NÃO valida", "DENY", "rec", "update", "apoios/R1_10", { novo:{ ...val, validadoPorUid:"rec" }, atual:conf }),
  caso("apoio: Sub NÃO valida apoio que ele mesmo indicou", "DENY", "sub", "update", "apoios/R1_10", { novo:val, atual:{ ...conf, recrutadorUid:"sub" } }),
  caso("apoio: NÃO valida o que ainda não foi confirmado", "DENY", "sub", "update", "apoios/R1_10", { novo:{ ...val, respondidoEm:undefined, apoiadorUid:undefined, provaUrl:undefined, provaHash:undefined }, atual:apNovo }),
  caso("apoio: invalidar exige motivo", "DENY", "sub", "update", "apoios/R1_10", { novo:{ ...val, status:"invalidado" }, atual:conf }),
  caso("apoio: Sub invalida validado com motivo", "ALLOW", "sub", "update", "apoios/R1_10", { novo:{ ...val, status:"invalidado", motivoValidacao:"clipe é de outro dia" }, atual:val }),
  caso("apoio: recrutador cancela antes da resposta", "ALLOW", "rec", "update", "apoios/R1_10", { novo:{ ...apNovo, status:"cancelado", canceladoEm:"t" }, atual:apNovo }),
  caso("apoio: recrutador NÃO cancela confirmado", "DENY", "rec", "update", "apoios/R1_10", { novo:{ ...conf, status:"cancelado", canceladoEm:"t" }, atual:conf }),
  caso("apoio: Sub renova prazo", "ALLOW", "sub", "update", "apoios/R1_10", { novo:{ ...apNovo, prorrogadoEm:"t", prorrogadoPor:"Sub" }, atual:apNovo }),
  caso("apoio: apoiador lê o seu", "ALLOW", "mil", "get", "apoios/R1_10", { atual:apNovo }),
  caso("apoio: outro militar NÃO lê", "DENY", "mil2", "get", "apoios/R1_10", { atual:apNovo }),
  caso("apoio: apoiador envia o print", "ALLOW", "mil", "create", "apoios/R1_10/prova/img", { novo:{ img:"data:image/jpeg;base64,AAAA", hash:"b".repeat(64) }, mocks:[paiApoio] }),
  caso("apoio: outro NÃO envia print por ele", "DENY", "mil2", "create", "apoios/R1_10/prova/img", { novo:{ img:"data:image/jpeg;base64,AAAA", hash:"b".repeat(64) }, mocks:[paiApoio] }),
];
const cand = { nome:"Lucas Ferraz", passaporte:"18452", idade:21, discord:"lucasf", turnos:["noite","madrugada"], experiencia:"nunca", clipe:"https://medal.tv/clip/abc", motivo:"Quero viver ação de verdade com a equipe da COT.", status:"recebida", discordOk:false, criadoEm:"t" };
const edSem = mock("exists", "editais/cot", false), edFech = [mock("exists", "editais/cot", true), mock("get", "editais/cot", { data:{ aberto:false } })];
const edAb = [mock("exists", "editais/cot", true), mock("get", "editais/cot", { data:{ aberto:true } })];
const avCand = { ...cand, status:"teste", retorno:"Compareça sábado às 20h", avaliadoPor:"Sub", avaliadoPorUid:"sub", avaliadoEm:"t" };
const casosEdital = [
  caso("edital: candidato sem conta envia", "ALLOW", null, "create", "candidaturasCot/c1", { novo:cand, mocks:[edSem] }),
  caso("edital: envia com edital aberto", "ALLOW", null, "create", "candidaturasCot/c1", { novo:cand, mocks:edAb }),
  caso("edital: NÃO envia com edital fechado", "DENY", null, "create", "candidaturasCot/c1", { novo:cand, mocks:edFech }),
  caso("edital: NÃO nasce aprovado", "DENY", null, "create", "candidaturasCot/c1", { novo:{ ...cand, status:"aprovado" }, mocks:[edSem] }),
  caso("edital: clipe é opcional", "ALLOW", null, "create", "candidaturasCot/c1", { novo:{ ...cand, clipe:"" }, mocks:[edSem] }),
  caso("edital: envia com ID do Discord", "ALLOW", null, "create", "candidaturasCot/c1", { novo:{ ...cand, discordId:"123456789012345678" }, mocks:[edSem] }),
  caso("edital: ID do Discord inválido recusado", "DENY", null, "create", "candidaturasCot/c1", { novo:{ ...cand, discordId:"abc" }, mocks:[edSem] }),
  caso("edital: ID do Discord curto recusado", "DENY", null, "create", "candidaturasCot/c1", { novo:{ ...cand, discordId:"12345" }, mocks:[edSem] }),
  caso("edital: clipe inválido recusado", "DENY", null, "create", "candidaturasCot/c1", { novo:{ ...cand, clipe:"javascript:alert(1)" }, mocks:[edSem] }),
  caso("edital: Sub configura webhook do edital", "ALLOW", "sub", "create", "editaisHook/cot", { novo:{ url:"https://discord.com/api/webhooks/123/abc_DEF", atualizadoPor:"Sub", atualizadoEm:"t" } }),
  caso("edital: webhook fora do Discord recusado", "DENY", "sub", "create", "editaisHook/cot", { novo:{ url:"https://evil.com/x", atualizadoPor:"Sub", atualizadoEm:"t" } }),
  caso("edital: militar NÃO lê o webhook", "DENY", "mil", "get", "editaisHook/cot", { atual:{ url:"https://discord.com/api/webhooks/1/a" } }),
  caso("edital: visitante NÃO lê o webhook", "DENY", null, "get", "editaisHook/cot", { atual:{ url:"https://discord.com/api/webhooks/1/a" } }),
  caso("edital: campo extra recusado", "DENY", null, "create", "candidaturasCot/c1", { novo:{ ...cand, admin:true }, mocks:[edSem] }),
  caso("edital: turno inventado recusado", "DENY", null, "create", "candidaturasCot/c1", { novo:{ ...cand, turnos:["sempre"] }, mocks:[edSem] }),
  caso("edital: motivo curto recusado", "DENY", null, "create", "candidaturasCot/c1", { novo:{ ...cand, motivo:"quero" }, mocks:[edSem] }),
  caso("edital: ID com letras recusado", "DENY", null, "create", "candidaturasCot/c1", { novo:{ ...cand, passaporte:"12a" }, mocks:[edSem] }),
  caso("edital: candidato consulta pelo protocolo", "ALLOW", null, "get", "candidaturasCot/c1", { atual:cand }),
  caso("edital: visitante NÃO lista candidaturas", "DENY", null, "list", "candidaturasCot/c1", { atual:cand }),
  caso("edital: militar NÃO lista candidaturas", "DENY", "mil", "list", "candidaturasCot/c1", { atual:cand }),
  caso("edital: Sub lista candidaturas", "ALLOW", "sub", "list", "candidaturasCot/c1", { atual:cand }),
  caso("edital: Instrutor NÃO avalia", "DENY", "inst", "update", "candidaturasCot/c1", { novo:{ ...avCand, avaliadoPorUid:"inst" }, atual:cand }),
  caso("edital: Sub chama para teste", "ALLOW", "sub", "update", "candidaturasCot/c1", { novo:avCand, atual:cand }),
  caso("edital: Sub NÃO altera dados do candidato", "DENY", "sub", "update", "candidaturasCot/c1", { novo:{ ...avCand, nome:"Outro" }, atual:cand }),
  caso("edital: visitante NÃO se aprova", "DENY", null, "update", "candidaturasCot/c1", { novo:{ ...cand, status:"aprovado" }, atual:cand }),
  caso("edital: Sub marca envio ao Discord", "ALLOW", "sub", "update", "candidaturasCot/c1", { novo:{ ...cand, discordOk:true }, atual:cand }),
  caso("edital: qualquer um lê a configuração", "ALLOW", null, "get", "editais/cot", { atual:{ aberto:true } }),
  caso("edital: Sub configura", "ALLOW", "sub", "update", "editais/cot", { novo:{ aberto:true, vagas:10, prazo:"15/01", requisitos:"Ter mic", atualizadoPor:"Sub", atualizadoEm:"t" }, atual:{ aberto:false } }),
  caso("edital: Instrutor NÃO configura", "DENY", "inst", "update", "editais/cot", { novo:{ aberto:true }, atual:{ aberto:false } }),
  caso("edital: visitante NÃO abre o edital", "DENY", null, "create", "editais/cot", { novo:{ aberto:true } }),
  caso("edital: Sub apaga candidatura", "ALLOW", "sub", "delete", "candidaturasCot/c1", { atual:cand }),
  caso("edital: visitante NÃO apaga", "DENY", null, "delete", "candidaturasCot/c1", { atual:cand }),
];
const coreSem = mock("exists", "editais/core", false), coreFech = [mock("exists", "editais/core", true), mock("get", "editais/core", { data:{ aberto:false } })];
const casosCore = [
  caso("edital CORE: candidato sem conta envia", "ALLOW", null, "create", "candidaturasCore/c1", { novo:cand, mocks:[coreSem] }),
  caso("edital CORE: NÃO envia com edital fechado", "DENY", null, "create", "candidaturasCore/c1", { novo:cand, mocks:coreFech }),
  caso("edital CORE: fechar a COT não fecha a CORE", "ALLOW", null, "create", "candidaturasCore/c1", { novo:cand, mocks:[...edFech, coreSem] }),
  caso("edital CORE: NÃO nasce aprovado", "DENY", null, "create", "candidaturasCore/c1", { novo:{ ...cand, status:"aprovado" }, mocks:[coreSem] }),
  caso("edital CORE: visitante NÃO lista", "DENY", null, "list", "candidaturasCore/c1", { atual:cand }),
  caso("edital CORE: Sub lista e analisa", "ALLOW", "sub", "list", "candidaturasCore/c1", { atual:cand }),
  caso("edital CORE: qualquer um lê a configuração", "ALLOW", null, "get", "editais/core", { atual:{ aberto:true } }),
  caso("edital CORE: Sub configura", "ALLOW", "sub", "update", "editais/core", { novo:{ aberto:true, vagas:5, prazo:"20/01", requisitos:"Ter mic", atualizadoPor:"Sub", atualizadoEm:"t" }, atual:{ aberto:false } }),
  caso("edital CORE: Instrutor NÃO configura", "DENY", "inst", "update", "editais/core", { novo:{ aberto:true }, atual:{ aberto:false } }),
  caso("edital: edital inventado NÃO existe", "DENY", null, "get", "editais/xyz", { atual:{ aberto:true } }),
];
const casos = [...casosEdital, ...casosCore, ...casosApoio,
  caso("prova: salva tentativas de print e navegador", "ALLOW", "mil", "update", "solicitacoes/s1", { novo:{ ...emAnd, respostas:[0,1,2], tentativasPrint:2, navegador:"Google Chrome 131" }, atual:emAnd }),
  caso("prova: navegador gigante recusado", "DENY", "mil", "update", "solicitacoes/s1", { novo:{ ...emAnd, respostas:[0,1,2], navegador:"x".repeat(300) }, atual:emAnd }),
  caso("divisão: militar se inscreve na COT", "ALLOW", "mil", "create", "inscricoesDivisao/cot_mil", { novo:ins, mocks:[cotSemCfg] }),
  caso("divisão: id do documento tem que ser o dele", "DENY", "mil", "create", "inscricoesDivisao/cot_mil2", { novo:ins, mocks:[cotSemCfg] }),
  caso("divisão: não se inscreve com ID de outro", "DENY", "mil", "create", "inscricoesDivisao/cot_mil", { novo:{ ...ins, passaporte:"11" }, mocks:[cotSemCfg] }),
  caso("divisão: não se inscreve já aprovado", "DENY", "mil", "create", "inscricoesDivisao/cot_mil", { novo:{ ...ins, status:"aprovado" }, mocks:[cotSemCfg] }),
  caso("divisão: CORE fechada recusa", "DENY", "mil", "create", "inscricoesDivisao/core_mil", { novo:{ ...ins, div:"core" }, mocks:coreFechada }),
  caso("divisão: COT fechada pelo Comando recusa", "DENY", "mil", "create", "inscricoesDivisao/cot_mil", { novo:ins, mocks:cotFechada }),
  caso("divisão: idade inválida", "DENY", "mil", "create", "inscricoesDivisao/cot_mil", { novo:{ ...ins, idade:5 }, mocks:[cotSemCfg] }),
  caso("divisão: vídeo sem link", "DENY", "mil", "create", "inscricoesDivisao/cot_mil", { novo:{ ...ins, video:"meu video" }, mocks:[cotSemCfg] }),
  caso("divisão: outro militar não lê", "DENY", "mil2", "get", "inscricoesDivisao/cot_mil", { atual:ins }),
  caso("divisão: Sub lê", "ALLOW", "sub", "get", "inscricoesDivisao/cot_mil", { atual:ins }),
  caso("divisão: instrutor não lê", "DENY", "inst", "get", "inscricoesDivisao/cot_mil", { atual:ins }),
  caso("divisão: dono marca discordOk", "ALLOW", "mil", "update", "inscricoesDivisao/cot_mil", { novo:{ ...ins, discordOk:true }, atual:ins }),
  caso("divisão: dono NÃO se aprova", "DENY", "mil", "update", "inscricoesDivisao/cot_mil", { novo:{ ...ins, status:"aprovado", avaliadoPorUid:"mil" }, atual:ins }),
  caso("divisão: Sub aprova", "ALLOW", "sub", "update", "inscricoesDivisao/cot_mil", { novo:{ ...ins, status:"aprovado", retorno:"bem-vindo", avaliadoPor:"Sub", avaliadoPorUid:"sub" }, atual:ins }),
  caso("divisão: dono cancela pendente", "ALLOW", "mil", "delete", "inscricoesDivisao/cot_mil", { atual:ins }),
  caso("divisão: dono não apaga aprovada", "DENY", "mil", "delete", "inscricoesDivisao/cot_mil", { atual:{ ...ins, status:"aprovado" } }),
  caso("divisão: Sub configura COT", "ALLOW", "sub", "create", "divisoes/cot", { novo:{ aberta:true, nome:"", descricao:"Ações pequenas", atualizadoPor:"Sub" } }),
  caso("divisão: instrutor não configura", "DENY", "inst", "create", "divisoes/cot", { novo:{ aberta:true, descricao:"x" } }),
  caso("divisão: Sub salva webhook", "ALLOW", "sub", "create", "divisoesHook/cot", { novo:{ url:"https://discord.com/api/webhooks/123/abc-DEF_9", atualizadoPor:"Sub" } }),
  caso("divisão: webhook de outro site recusado", "DENY", "sub", "create", "divisoesHook/cot", { novo:{ url:"https://evil.com/x", atualizadoPor:"Sub" } }),
  caso("divisão: militar lê o webhook (para enviar)", "ALLOW", "mil", "get", "divisoesHook/cot", { atual:{ url:"https://discord.com/api/webhooks/1/a" } }),
  caso("divisão: ninguém lista os webhooks", "DENY", "sub", "list", "divisoesHook/cot", { atual:{ url:"x" } }),
  caso("agendar: instrutor agenda prova para militar", "ALLOW", "inst", "create", "solicitacoes/n1", { novo:man, mocks:[pvAtiva] }),
  caso("agendar: militar NÃO agenda para outro", "DENY", "mil2", "create", "solicitacoes/n1", { novo:{ ...man, agendadoPorUid:"mil2" }, mocks:[pvAtiva] }),
  caso("agendar: NÃO assina por outro instrutor", "DENY", "sub", "create", "solicitacoes/n1", { novo:man, mocks:[pvAtiva] }),
  caso("agendar: NÃO cria já aprovada", "DENY", "inst", "create", "solicitacoes/n1", { novo:{ ...man, status:"aprovada" }, mocks:[pvAtiva] }),
  caso("agendar: ID tem que bater com o cadastro", "DENY", "inst", "create", "solicitacoes/n1", { novo:{ ...man, passaporte:"99" }, mocks:[pvAtiva] }),
  caso("agendar: prova inativa", "DENY", "inst", "create", "solicitacoes/n1", { novo:man, mocks:[mock("get", "provas/cfo", { data:{ ativa:false } })] }),
  caso("reagendar: instrutor reagenda prova aprovada", "ALLOW", "inst", "update", "solicitacoes/g1", { novo:reag, atual:agd }),
  caso("reagendar: aluno NÃO reagenda", "DENY", "mil", "update", "solicitacoes/g1", { novo:{ ...reag, reagendadoPorUid:"mil" }, atual:agd }),
  caso("reagendar: NÃO reagenda prova já iniciada", "DENY", "inst", "update", "solicitacoes/g1", { novo:{ ...reag, status:"em_andamento" }, atual:{ ...agd, status:"em_andamento" } }),
  caso("reagendar: NÃO troca as questões junto", "DENY", "inst", "update", "solicitacoes/g1", { novo:{ ...reag, nQuestoes:5 }, atual:agd }),
  caso("reagendar: NÃO assina por outro", "DENY", "inst", "update", "solicitacoes/g1", { novo:{ ...reag, reagendadoPorUid:"sub" }, atual:agd }),
  caso("reagendar: tolerância fora do limite", "DENY", "inst", "update", "solicitacoes/g1", { novo:{ ...reag, janelaMin:500 }, atual:agd }),
  caso("anular: Sub Comando anula prova com motivo", "ALLOW", "sub", "update", "solicitacoes/a1", { novo:anula, atual:solCorr }),
  caso("anular: NÃO anula sem motivo", "DENY", "sub", "update", "solicitacoes/a1", { novo:{ ...anula, motivoAnulacao:"" }, atual:solCorr }),
  caso("anular: instrutor NÃO anula", "DENY", "inst", "update", "solicitacoes/a1", { novo:{ ...anula, anuladaPorUid:"inst" }, atual:solCorr }),
  caso("anular: aluno NÃO mexe na anulação", "DENY", "mil", "update", "solicitacoes/a1", { novo:{ ...anula, anuladaPorUid:"mil" }, atual:solCorr }),
  caso("anular: NÃO aproveita para mudar a nota", "DENY", "sub", "update", "solicitacoes/a1", { novo:{ ...anula, acertosQtd:5 }, atual:solCorr }),
  caso("prova: envio guarda o motivo (saídas)", "ALLOW", "mil", "update", "solicitacoes/e1", { novo:salva({ status:"enviada", motivoEnvio:"saidas", saidas:3 }), atual:emAnd }),
  caso("prova: NÃO aceita motivo de envio inventado", "DENY", "mil", "update", "solicitacoes/e1", { novo:salva({ status:"enviada", motivoEnvio:"hack" }), atual:emAnd }),
  caso("ranking: aluno publica a própria prova", "ALLOW", "mil", "create", "ranking/r1", { novo:rk, mocks:[solM({})] }),
  caso("ranking: NÃO aceita tempo inventado", "DENY", "mil", "create", "ranking/r1", { novo:{ ...rk, segundos:95 }, mocks:[solM({})] }),
  caso("ranking: NÃO aceita acertos inflados", "DENY", "mil", "create", "ranking/r1", { novo:{ ...rk, acertos:25 }, mocks:[solM({})] }),
  caso("ranking: NÃO publica prova reprovada", "DENY", "mil", "create", "ranking/r1", { novo:rk, mocks:[solM({ aprovado:false })] }),
  caso("ranking: NÃO entra prova antiga (20 questões)", "DENY", "mil", "create", "ranking/r1", { novo:{ ...rk, total:20 }, mocks:[solM({ nQuestoes:20 })] }),
  caso("ranking: outro aluno NÃO publica a de alguém", "DENY", "mil2", "create", "ranking/r1", { novo:rk, mocks:[solM({})] }),
  caso("ranking: instrutor completa o ranking", "ALLOW", "inst", "create", "ranking/r1", { novo:rk, mocks:[solM({})] }),
  caso("ranking: militar vê", "ALLOW", "mil", "get", "ranking/r1", { atual:rk }),
  caso("ranking: militar NÃO apaga", "DENY", "mil", "delete", "ranking/r1", { atual:rk }),
  caso("métricas: militar soma o uso do dia", "ALLOW", "mil", "update", "metricas/2026-12-20", { novo:{ ...met, leituras:400, escritas:11 }, atual:met }),
  caso("métricas: NÃO diminui o uso", "DENY", "mil", "update", "metricas/2026-12-20", { novo:{ ...met, leituras:50 }, atual:met }),
  caso("métricas: NÃO soma 1 milhão de uma vez", "DENY", "mil", "update", "metricas/2026-12-20", { novo:{ ...met, leituras:1000100 }, atual:met }),
  caso("métricas: NÃO aceita campo estranho", "DENY", "mil", "update", "metricas/2026-12-20", { novo:{ ...met, hack:1 }, atual:met }),
  caso("métricas: Sub Comando lê", "ALLOW", "sub", "get", "metricas/2026-12-20", { atual:met }),
  caso("métricas: instrutor NÃO lê", "DENY", "inst", "get", "metricas/2026-12-20", { atual:met }),
  caso("erros: militar NÃO lê", "DENY", "mil", "get", "erros/e1", { atual:erro }),
  caso("erros: Sub Comando lê", "ALLOW", "sub", "get", "erros/e1", { atual:erro }),
  caso("erros: Sub Comando limpa", "ALLOW", "sub", "delete", "erros/e1", { atual:erro }),
  caso("erros: militar NÃO apaga", "DENY", "mil", "delete", "erros/e1", { atual:erro }),
  caso("blacklist: recrutador vê a lista", "ALLOW", "rec", "get", "blacklist/55", { atual:blNovo }),
  caso("blacklist: militar NÃO vê a lista", "DENY", "mil", "get", "blacklist/55", { atual:blNovo }),
  caso("blacklist: Sub Comando adiciona ID", "ALLOW", "sub", "create", "blacklist/55", { novo:blNovo }),
  caso("blacklist: recrutador NÃO adiciona", "DENY", "rec", "create", "blacklist/55", { novo:{ ...blNovo, incluidoPorUid:"rec" } }),
  caso("blacklist: instrutor NÃO adiciona", "DENY", "inst", "create", "blacklist/55", { novo:{ ...blNovo, incluidoPorUid:"inst" } }),
  caso("blacklist: NÃO aceita ID com letras", "DENY", "sub", "create", "blacklist/5a", { novo:blNovo }),
  caso("blacklist: Sub Comando remove (desativa)", "ALLOW", "sub", "update", "blacklist/55", { novo:{ ...blNovo, ativo:false, motivoRemocao:"cumpriu", removidoPor:"Sub", removidoPorUid:"sub" }, atual:blNovo }),
  caso("blacklist: ninguém apaga o registro", "DENY", "sub", "delete", "blacklist/55", { atual:blNovo }),
  caso("recrutamento: ID livre pode ser avaliado", "ALLOW", "rec", "create", "recrutamentos/r9", { novo:recNovo, mocks:[cont, mock("exists","blacklist/55",false)] }),
  caso("recrutamento: ID na blacklist NÃO pode ser avaliado", "DENY", "rec", "create", "recrutamentos/r9", { novo:recNovo, mocks:[cont, mock("exists","blacklist/55",true), mock("get","blacklist/55",{ data:blNovo })] }),
  caso("recrutamento: ID removido da blacklist pode ser avaliado", "ALLOW", "rec", "create", "recrutamentos/r9", { novo:recNovo, mocks:[cont, mock("exists","blacklist/55",true), mock("get","blacklist/55",{ data:{ ...blNovo, ativo:false } })] }),
  caso("aula: instrutor abre aula", "ALLOW", "inst", "create", "aulas/a1", { novo:aula }),
  caso("aula: militar NÃO abre aula", "DENY", "mil", "create", "aulas/a1", { novo:{ ...aula, instrutorUid:"mil" } }),
  caso("aula: NÃO abre em nome de outro", "DENY", "inst", "create", "aulas/a1", { novo:{ ...aula, instrutorUid:"sub" } }),
  caso("aula: militar vê a aula", "ALLOW", "mil", "get", "aulas/a1", { atual:aula }),
  caso("aula: instrutor encerra a própria", "ALLOW", "inst", "update", "aulas/a1", { novo:{ ...aula, status:"encerrada", presentes:3 }, atual:aula }),
  caso("aula: Sub Comando encerra aula de outro", "ALLOW", "sub", "update", "aulas/a1", { novo:{ ...aula, status:"encerrada" }, atual:aula }),
  caso("aula: militar NÃO encerra", "DENY", "mil", "update", "aulas/a1", { novo:{ ...aula, status:"encerrada" }, atual:aula }),
  caso("presença: soma 30 s ao próprio tempo", "ALLOW", "mil", "update", "aulas/a1/presenca/mil", { novo:{ ...pres, segundos:90 }, atual:pres }),
  caso("presença: NÃO soma 10 min de uma vez", "DENY", "mil", "update", "aulas/a1/presenca/mil", { novo:{ ...pres, segundos:660 }, atual:pres }),
  caso("presença: NÃO diminui o tempo", "DENY", "mil", "update", "aulas/a1/presenca/mil", { novo:{ ...pres, segundos:10 }, atual:pres }),
  caso("presença: NÃO grava a de outro", "DENY", "mil2", "update", "aulas/a1/presenca/mil", { novo:{ ...pres, segundos:90 }, atual:pres }),
  caso("conexão: aluno pede a transmissão", "ALLOW", "mil", "create", "aulas/a1/conexoes/mil", { novo:{ pedido:"p1", nome:"Joao" }, mocks:[aulaMock] }),
  caso("conexão: instrutor responde com a oferta", "ALLOW", "inst", "update", "aulas/a1/conexoes/mil", { novo:{ pedido:"p1", oferta:{ id:"o1" } }, atual:{ pedido:"p1" }, mocks:[aulaMock] }),
  caso("conexão: outro aluno NÃO lê", "DENY", "mil2", "get", "aulas/a1/conexoes/mil", { atual:{ pedido:"p1" }, mocks:[aulaMock] }),
  caso("conexão: outro aluno NÃO grava caminho de rede", "DENY", "mil2", "create", "aulas/a1/conexoes/mil/ice/x", { novo:{ de:"aluno" }, mocks:[aulaMock] }),
  caso("chat: militar NÃO apaga mensagem", "DENY", "mil", "delete", "aulas/a1/chat/m1", { atual:{ uid:"mil2", texto:"oi" } }),
  caso("chat: instrutor apaga mensagem", "ALLOW", "inst", "delete", "aulas/a1/chat/m1", { atual:{ uid:"mil2", texto:"oi" } }),
  caso("prova: salva respostas com tempo, trocas e saídas", "ALLOW", "mil", "update", "solicitacoes/e1", { novo:salva({ tempos:[12,30,0], trocas:[0,1,0], saidas:1 }), atual:emAnd }),
  caso("prova: envia com as métricas", "ALLOW", "mil", "update", "solicitacoes/e1", { novo:salva({ status:"enviada", tempos:[12,30,4], trocas:[0,1,0], saidas:0 }), atual:emAnd }),
  caso("prova: salva só respostas (versão antiga)", "ALLOW", "mil", "update", "solicitacoes/e1", { novo:salva({}), atual:emAnd }),
  caso("prova: NÃO aceita tempos com tamanho errado", "DENY", "mil", "update", "solicitacoes/e1", { novo:salva({ tempos:[1,2] }), atual:emAnd }),
  caso("prova: NÃO aceita saídas como texto", "DENY", "mil", "update", "solicitacoes/e1", { novo:salva({ saidas:"0" }), atual:emAnd }),
  caso("prova: NÃO aceita campo estranho", "DENY", "mil", "update", "solicitacoes/e1", { novo:salva({ acertosQtd:3 }), atual:emAnd }),
  caso("prova: outro militar NÃO grava métricas", "DENY", "mil2", "update", "solicitacoes/e1", { novo:salva({ tempos:[1,1,1] }), atual:emAnd }),
  caso("trilha: sem progresso, NÃO pode pedir", "DENY", "mil", "create", "teste_trilha/a", { novo:{ provaId:"cfo" }, mocks:[provaTrilha, mock("exists","progresso/mil",false)] }),
  caso("trilha: 1 de 2 concluídos, NÃO pode pedir", "DENY", "mil", "create", "teste_trilha/a", { novo:{ provaId:"cfo" }, mocks:[provaTrilha, mock("exists","progresso/mil",true), mock("get","progresso/mil",{ data:{ vistos:{ v1:"x" } } })] }),
  caso("trilha: 2 de 2 concluídos, pode pedir", "ALLOW", "mil", "create", "teste_trilha/a", { novo:{ provaId:"cfo" }, mocks:[provaTrilha, mock("exists","progresso/mil",true), mock("get","progresso/mil",{ data:{ vistos:{ v1:"x", v2:"y", v3:"z" } } })] }),
  caso("trilha: prova sem conteúdos obrigatórios, pode pedir", "ALLOW", "mil", "create", "teste_trilha/a", { novo:{ provaId:"livre" }, mocks:[mock("get","provas/livre",{ data:{ titulo:"x" } }), mock("exists","progresso/mil",false)] }),
  caso("progresso: grava o próprio", "ALLOW", "mil", "create", "progresso/mil", { novo:{ vistos:{ v1:"x" }, simulados:{ v1:80 }, nome:"Joao", passaporte:"10" } }),
  caso("progresso: NÃO grava campo estranho", "DENY", "mil", "create", "progresso/mil", { novo:{ vistos:{}, admin:true } }),
  caso("progresso: NÃO grava o de outra pessoa", "DENY", "mil2", "update", "progresso/mil", { novo:{ vistos:{ v9:"x" } }, atual:{ vistos:{} } }),
  caso("progresso: instrutor lê o de todos", "ALLOW", "inst", "get", "progresso/mil", { atual:{ vistos:{} } }),
  caso("progresso: militar NÃO lê o alheio", "DENY", "mil2", "get", "progresso/mil", { atual:{ vistos:{} } }),
  caso("certificado: criado junto com a correção aprovada", "ALLOW", "mil", "create", `certificados/${cod}`, { novo:cert(), mocks:[solMock] }),
  caso("certificado: NÃO aceita nome trocado", "DENY", "mil", "create", `certificados/${cod}`, { novo:cert({ nome:"Outro" }), mocks:[solMock] }),
  caso("certificado: NÃO aceita código que não bate", "DENY", "mil", "create", "certificados/GIP-ZZZZ-EFGH-IJKL", { novo:cert(), mocks:[solMock] }),
  caso("certificado: NÃO cria se reprovou", "DENY", "mil", "create", `certificados/${cod}`, { novo:cert(), mocks:[mock("getAfter", `solicitacoes/${sid}`, { data:{ ...sol, aprovado:false } })] }),
  caso("certificado: NÃO cria o de outra pessoa", "DENY", "mil2", "create", `certificados/${cod}`, { novo:cert(), mocks:[solMock] }),
  caso("certificado: consulta pública sem login", "ALLOW", null, "get", `certificados/${cod}`, { atual:cert() }),
  caso("certificado: ninguém lista todos", "DENY", null, "list", "certificados/x", {}),
  caso("certificado: NÃO pode ser alterado", "DENY", "mil", "update", `certificados/${cod}`, { novo:cert({ nota:10 }), atual:cert() }),
  caso("discord: instrutor marca aviso enviado", "ALLOW", "inst", "update", "solicitacoes/p1", { novo:{ ...pend, avisoPedido:true }, atual:pend }),
  caso("discord: instrutor NÃO muda status junto", "DENY", "inst", "update", "solicitacoes/p1", { novo:{ ...pend, avisoPedido:true, status:"aprovada" }, atual:pend }),
  caso("discord: militar NÃO marca aviso", "DENY", "mil", "update", "solicitacoes/p1", { novo:{ ...pend, avisoResultado:true }, atual:pend }),
  caso("discord: instrutor lê o webhook", "ALLOW", "inst", "get", "config/discord", { atual:{ webhook:"x" } }),
  caso("discord: militar NÃO lê o webhook", "DENY", "mil", "get", "config/discord", { atual:{ webhook:"x" } }),
  caso("discord: instrutor NÃO altera o webhook", "DENY", "inst", "create", "config/discord", { novo:{ webhook:"x" } }),
  caso("discord: Sub Comando altera o webhook", "ALLOW", "sub", "create", "config/discord", { novo:{ webhook:"x" } }),
  caso("recrutamento: recrutador lê o webhook do canal", "ALLOW", "rec", "get", "config/discordRec", { atual:{ webhook:"x" } }),
  caso("recrutamento: militar NÃO lê o webhook do canal", "DENY", "mil", "get", "config/discordRec", { atual:{ webhook:"x" } }),
  caso("recrutamento: instrutor NÃO altera o webhook do canal", "DENY", "inst", "create", "config/discordRec", { novo:{ webhook:"x" } }),
  caso("recrutamento: Sub Comando altera o webhook do canal", "ALLOW", "sub", "create", "config/discordRec", { novo:{ webhook:"x", imagem:true } }),
  caso("recrutamento: NÃO altera a nota junto com a marca de envio", "DENY", "rec", "update", "recrutamentos/r1", { novo:{ ...recr, notaFinal:100 }, atual:recr }),
  caso("recrutamento: militar NÃO mexe no registro", "DENY", "mil", "update", "recrutamentos/r1", { novo:{ ...recr, discordEnviadoEm:"x" }, atual:recr }),
  // ---------- Curso Penal ----------
  caso("penal: militar grava o próprio registro aprovado", "ALLOW", "mil", "create", "penal/PqRsTuVwXyZaBcDeFgHi", { novo:penalReg() }),
  caso("penal: NÃO grava com nome diferente do cadastro", "DENY", "mil", "create", "penal/PqRsTuVwXyZaBcDeFgHi", { novo:penalReg({ nome:"Outro" }) }),
  caso("penal: NÃO grava em nome de outra pessoa", "DENY", "mil2", "create", "penal/PqRsTuVwXyZaBcDeFgHi", { novo:penalReg() }),
  caso("penal: NÃO grava reprovado", "DENY", "mil", "create", "penal/PqRsTuVwXyZaBcDeFgHi", { novo:penalReg({ aprovado:false }) }),
  caso("penal: NÃO grava com 1 situação só", "DENY", "mil", "create", "penal/PqRsTuVwXyZaBcDeFgHi", { novo:penalReg({ situacoes:[{}] }) }),
  caso("penal: NÃO grava campo estranho", "DENY", "mil", "create", "penal/PqRsTuVwXyZaBcDeFgHi", { novo:penalReg({ admin:true }) }),
  caso("penal: instrutor lê o registro", "ALLOW", "inst", "get", "penal/PqRsTuVwXyZaBcDeFgHi", { atual:penalReg() }),
  caso("penal: outro militar NÃO lê", "DENY", "mil2", "get", "penal/PqRsTuVwXyZaBcDeFgHi", { atual:penalReg() }),
  caso("penal: Sub Comando anula com motivo", "ALLOW", "sub", "update", "penal/PqRsTuVwXyZaBcDeFgHi", { novo:penalReg({ anulada:true, motivoAnulacao:"cola", anuladaPor:"Sub", anuladaPorUid:"sub", anuladaEm:"x" }), atual:penalReg() }),
  caso("penal: instrutor NÃO anula", "DENY", "inst", "update", "penal/PqRsTuVwXyZaBcDeFgHi", { novo:penalReg({ anulada:true, motivoAnulacao:"cola", anuladaPor:"I", anuladaPorUid:"inst", anuladaEm:"x" }), atual:penalReg() }),
  caso("penal: dono NÃO altera o registro", "DENY", "mil", "update", "penal/PqRsTuVwXyZaBcDeFgHi", { novo:penalReg({ situacoes:[{a:1},{b:2}] }), atual:penalReg() }),
  caso("penal: selo junto com o registro aprovado", "ALLOW", "mil", "create", "conclusoes/penal_mil", { novo:penalConc(), mocks:[penalMock()] }),
  caso("penal: NÃO cria selo de registro alheio", "DENY", "mil", "create", "conclusoes/penal_mil", { novo:penalConc(), mocks:[penalMock({ uid:"mil2" })] }),
  caso("penal: NÃO cria selo de registro anulado", "DENY", "mil", "create", "conclusoes/penal_mil", { novo:penalConc(), mocks:[penalMock({ anulada:true })] }),
  caso("penal: NÃO usa o registro penal para selo de outro curso", "DENY", "mil", "create", "conclusoes/cfo_mil", { novo:penalConc({ provaId:"cfo" }), mocks:[penalMock()] }),
  caso("penal: certificado junto com o registro", "ALLOW", "mil", "create", "certificados/GIP-PQRS-TUVW-XYZA", { novo:penalCert(), mocks:[penalMock()] }),
  caso("penal: certificado NÃO aceita nota inventada", "DENY", "mil", "create", "certificados/GIP-PQRS-TUVW-XYZA", { novo:penalCert({ nota:90 }), mocks:[penalMock()] }),
  caso("penal: certificado NÃO aceita código que não bate", "DENY", "mil", "create", "certificados/GIP-ZZZZ-TUVW-XYZA", { novo:penalCert(), mocks:[penalMock()] }),
  caso("penal: certificado NÃO sai para outra pessoa", "DENY", "mil2", "create", "certificados/GIP-PQRS-TUVW-XYZA", { novo:penalCert(), mocks:[penalMock()] }),
];
const r = await fetch("https://firebaserules.googleapis.com/v1/projects/sistema-gip:test", { method:"POST",
  headers:{ Authorization:`Bearer ${token}`, "Content-Type":"application/json", "x-goog-user-project":"sistema-gip" },
  body: JSON.stringify({ source:{ files:[{ name:"firestore.rules", content:src }] }, testSuite:{ testCases: casos.map(c => c.tc) } }) });
const j = await r.json();
if(!r.ok || !j.testResults){ console.log("ERRO DA API:", JSON.stringify(j).slice(0, 1500)); process.exit(2); }
let falhas = 0;
j.testResults.forEach((t, i) => { const ok = t.state === "SUCCESS"; if(!ok) falhas++;
  console.log(`${ok ? "OK  " : "FALHOU"} ${casos[i].nome}${ok ? "" : "  -> " + (t.debugMessages||[]).join(" | ").slice(0, 300)}`); });
// (a correção com dados reais é conferida por test-rules/depurar-correcao.mjs <id>)
console.log(`\nRESULTADO: ${casos.length - falhas} de ${casos.length} ok`);
process.exit(falhas ? 1 : 0);
