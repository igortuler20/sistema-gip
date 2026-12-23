// Curiosidade: as alternativas erradas mais marcadas nas provas (anônimo, só leitura).
// Uso no Cloud Shell: node test-rules/erros-curiosos.mjs
import { execSync } from "child_process";
const token = execSync("gcloud auth print-access-token").toString().trim();
const H = { Authorization:`Bearer ${token}`, "x-goog-user-project":"sistema-gip" };
const B = "https://firestore.googleapis.com/v1/projects/sistema-gip/databases/(default)/documents";
const conv = v => { const k = Object.keys(v)[0], x = v[k];
  return k === "arrayValue" ? (x.values||[]).map(conv) : k === "mapValue" ? Object.fromEntries(Object.entries(x.fields||{}).map(([a,b]) => [a, conv(b)]))
    : k === "integerValue" ? +x : k === "nullValue" ? null : x; };
const get = async u => { for(let t = 0; t < 4; t++){ try{ const r = await fetch(u, { headers:H, signal:AbortSignal.timeout(30000) }); return await r.json(); }catch(e){} } return {}; };
const docs = async path => { const out = []; let tk = "";
  do{ const j = await get(`${B}/${path}?pageSize=200${tk ? `&pageToken=${tk}` : ""}`); (j.documents||[]).forEach(d => out.push({ id:d.name.split("/").pop(), ...conv({ mapValue:{ fields:d.fields||{} } }) })); tk = j.nextPageToken; } while(tk);
  return out; };

const sols = (await docs("solicitacoes")).filter(s => Array.isArray(s.respostas) && s.respostas.some(r => r != null));
const erros = new Map(); let provas = 0, respostas = 0, erradas = 0, brancas = 0;
for(const s of sols){
  const cad = await get(`${B}/solicitacoes/${s.id}/privado/caderno`), gab = await get(`${B}/solicitacoes/${s.id}/privado/gabarito`);
  const C = cad.fields ? conv({ mapValue:{ fields:cad.fields } }) : null, G = gab.fields ? conv({ mapValue:{ fields:gab.fields } }) : null;
  if(!C || !G) continue; provas++;
  const qs = C.questoes || C.q || [], c = G.c || G.corretas || [];
  qs.forEach((q, i) => {
    const r = s.respostas[i]; if(r == null){ brancas++; return; } respostas++;
    if(r === c[i]) return; erradas++;
    const enun = q.q || q.enunciado || q.texto || "", ops = q.op || q.opcoes || q.alternativas || [];
    const k = enun + "‖" + ops[r];
    const e = erros.get(k) || { enun, marcada:ops[r], certa:ops[c[i]], vezes:0 }; e.vezes++; erros.set(k, e);
  });
}
const L = [...erros.values()].sort((a,b) => b.vezes - a.vezes);
console.log(`Provas lidas: ${provas} · respostas: ${respostas} · erradas: ${erradas} · em branco: ${brancas}\n`);
L.slice(0, 40).forEach((e, n) => console.log(`#${n+1} (${e.vezes}x)\n  P: ${e.enun}\n  ✗ Marcou: ${e.marcada}\n  ✓ Certa: ${e.certa}\n`));
