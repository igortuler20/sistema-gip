// Corrige uma prova que ficou "enviada" sem nota, gravando exatamente o que o site gravaria
// (nota, temas de atenção, certificado e conclusão; ou a espera, se reprovou).
// Uso no Cloud Shell:  node seed/corrigir-solicitacao.mjs <idDaSolicitacao>
import { execSync } from "child_process";
const sid = process.argv[2];
if(!sid){ console.log("Informe o ID da solicitação."); process.exit(1); }
const PROJ = "sistema-gip", BASE = `https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents`;
const H = { Authorization:`Bearer ${execSync("gcloud auth print-access-token").toString().trim()}`, "Content-Type":"application/json" };
const plain = f => { const k = Object.keys(f||{})[0], x = (f||{})[k];
  return k === "stringValue" ? x : k === "integerValue" ? +x : k === "doubleValue" ? x : k === "booleanValue" ? x : k === "timestampValue" ? { __ts:x }
    : k === "arrayValue" ? (x.values||[]).map(plain) : k === "mapValue" ? Object.fromEntries(Object.entries(x.fields||{}).map(([a,b]) => [a, plain(b)])) : null; };
const val = v => v === null || v === undefined ? { nullValue:null } : v instanceof Date ? { timestampValue:v.toISOString() }
  : Array.isArray(v) ? { arrayValue:{ values:v.map(val) } } : typeof v === "boolean" ? { booleanValue:v } : typeof v === "number" ? { integerValue:String(v) }
  : typeof v === "object" ? { mapValue:{ fields:Object.fromEntries(Object.entries(v).map(([k,x]) => [k, val(x)])) } } : { stringValue:String(v) };
const ler = async p => { const j = await (await fetch(`${BASE}/${p}`, { headers:H })).json(); if(!j.fields) throw new Error(`não encontrado: ${p}`); return Object.fromEntries(Object.entries(j.fields).map(([k,v]) => [k, plain(v)])); };
const nome = p => `projects/${PROJ}/databases/(default)/documents/${p}`;

const s = await ler(`solicitacoes/${sid}`);
if(!["enviada","em_andamento"].includes(s.status)){ console.log(`Nada a fazer: a solicitação está "${s.status}".`); process.exit(0); }
const g = await ler(`solicitacoes/${sid}/privado/gabarito`), pv = await ler(`provas/${s.provaId}`);
const resp = s.respostas || [], acertos = g.c.map((c,i) => resp[i] === c), acertosQtd = acertos.filter(Boolean).length;
const aprovado = acertosQtd*100 >= s.notaMinima*s.nQuestoes;
const temasErro = {}, temasTotal = {};
(g.temas||[]).forEach((t,i) => { temasTotal[t] = (temasTotal[t]||0) + 1; if(!acertos[i]) temasErro[t] = (temasErro[t]||0) + 1; });
const agora = new Date(), sigla = pv.sigla || "Curso", nota = Math.round(acertosQtd*100/s.nQuestoes), chave = `${s.provaId}_${s.uid}`;
const writes = [{ update:{ name:nome(`solicitacoes/${sid}`), fields:Object.fromEntries(Object.entries({ status:"corrigida", acertos, acertosQtd, aprovado, temasErro, temasTotal, corrigidoEm:agora }).map(([k,x]) => [k, val(x)])) },
  updateMask:{ fieldPaths:["status","acertos","acertosQtd","aprovado","temasErro","temasTotal","corrigidoEm"] }, currentDocument:{ exists:true } }];
if(aprovado){
  const h = sid.toUpperCase().replace(/[^A-Z0-9]/g,""), cod = `GIP-${h.slice(0,4)}-${h.slice(4,8)}-${h.slice(8,12)}`;
  const base = { nome:s.nome, passaporte:s.passaporte, cargo:s.cargo||"", provaTitulo:s.provaTitulo, sigla, nota, acertosQtd, nQuestoes:s.nQuestoes, aprovadoPor:s.aprovadoPor||"", em:agora };
  writes.push({ update:{ name:nome(`certificados/${cod}`), fields:Object.fromEntries(Object.entries({ solicitacaoId:sid, ...base }).map(([k,x]) => [k, val(x)])) } });
  writes.push({ update:{ name:nome(`conclusoes/${chave}`), fields:Object.fromEntries(Object.entries({ uid:s.uid, provaId:s.provaId, solicitacaoId:sid, ...base }).map(([k,x]) => [k, val(x)])) } });
  console.log(`Certificado: ${cod}`);
} else {
  const ate = new Date(Date.now() + (pv.intervaloHoras ?? 24)*3600000);
  writes.push({ update:{ name:nome(`tentativas/${chave}`), fields:Object.fromEntries(Object.entries({ uid:s.uid, provaId:s.provaId, ate, solicitacaoId:sid }).map(([k,x]) => [k, val(x)])) } });
}
const r = await fetch(`${BASE}:commit`, { method:"POST", headers:H, body:JSON.stringify({ writes }) });
if(!r.ok) throw new Error(`${r.status} ${await r.text()}`);
console.log(`OK: ${s.nome} · ${s.provaTitulo} · ${acertosQtd}/${s.nQuestoes} (${nota}%) · ${aprovado ? "APROVADO" : "REPROVADO"}`);
