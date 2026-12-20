// Consultas rápidas no espelho, sem abrir o SQLite na mão.
//   node consultar.mjs                     → resumo por coleção
//   node consultar.mjs id 663              → tudo sobre um ID (passaporte): cadastro, recrutamentos, provas, blacklist
//   node consultar.mjs colecao blacklist   → lista os documentos de uma coleção
//   node consultar.mjs doc recrutamentos/X → um documento e as versões anteriores dele
//   node consultar.mjs buscar "Kleber"     → procura um texto em todos os documentos
import { DatabaseSync } from "node:sqlite";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const DIR = dirname(fileURLToPath(import.meta.url));
const db = new DatabaseSync(join(process.env.ESPELHO_DADOS || join(DIR, "dados"), "espelho.sqlite"), { readOnly: true });
const [cmd, arg] = process.argv.slice(2);
const mostrar = (r, campos) => { const d = JSON.parse(r.dados); return `${r.caminho}${r.removido ? "  [REMOVIDO em " + r.removido_em + "]" : ""}\n    ` +
  (campos ? campos.filter(c => d[c] !== undefined).map(c => `${c}: ${typeof d[c] === "object" ? JSON.stringify(d[c]) : d[c]}`).join(" · ") : JSON.stringify(d)); };

if(!cmd){
  const est = Object.fromEntries(db.prepare("SELECT chave, valor FROM estado").all().map(x => [x.chave, x.valor]));
  console.log(`Última sincronização: ${est.ultima_sincronizacao || "—"}\n`);
  for(const r of db.prepare("SELECT colecao, SUM(removido=0) a, SUM(removido=1) r FROM docs GROUP BY colecao ORDER BY colecao").all())
    console.log(`${r.colecao.padEnd(16)} ${String(r.a).padStart(6)} ativos${r.r ? `  (${r.r} removidos)` : ""}`);
  console.log(`\nVersões anteriores guardadas: ${db.prepare("SELECT COUNT(*) n FROM versoes").get().n}`);
}
else if(cmd === "id"){
  const q = (sql, ...p) => db.prepare(sql).all(...p);
  const blocos = [
    ["Cadastro no sistema", q("SELECT * FROM docs WHERE colecao='users' AND json_extract(dados,'$.passaporte')=?", arg), ["nome","cargo","status","tipo","unidade"]],
    ["Blacklist", q("SELECT * FROM docs WHERE caminho=?", "blacklist/" + arg), ["nome","motivo","ativo","ate","incluidoPor","motivoRemocao"]],
    ["Recrutamentos", q("SELECT * FROM docs WHERE colecao='recrutamentos' AND json_extract(dados,'$.candidatoId')=? ORDER BY json_extract(dados,'$.criadoEm')", arg), ["numero","candidatoNome","notaFinal","aprovado","aplicadorNome","criadoEm","excluido"]],
    ["Provas da Academia", q("SELECT * FROM docs WHERE colecao='solicitacoes' AND json_extract(dados,'$.passaporte')=?", arg), ["provaTitulo","status","acertosQtd","nQuestoes","aprovado","horario"]],
  ];
  for(const [t, rows, campos] of blocos){ console.log(`\n== ${t} (${rows.length})`); rows.forEach(r => console.log(mostrar(r, campos))); }
}
else if(cmd === "colecao"){
  const rows = db.prepare("SELECT * FROM docs WHERE colecao=? ORDER BY copiado_em DESC LIMIT 100").all(arg);
  rows.forEach(r => console.log(mostrar(r))); console.log(`\n${rows.length} documento(s) (máx. 100)`);
}
else if(cmd === "doc"){
  const r = db.prepare("SELECT * FROM docs WHERE caminho=?").get(arg);
  if(!r){ console.log("Não encontrado."); process.exit(1); }
  console.log(JSON.stringify({ ...r, dados: JSON.parse(r.dados) }, null, 2));
  const v = db.prepare("SELECT * FROM versoes WHERE caminho=? ORDER BY id DESC").all(arg);
  console.log(`\n${v.length} versão(ões) anterior(es):`); v.forEach(x => console.log(`- ${x.substituido_em} (${x.motivo}): ${x.dados}`));
}
else if(cmd === "buscar"){
  const rows = db.prepare("SELECT * FROM docs WHERE dados LIKE ? LIMIT 50").all(`%${arg}%`);
  rows.forEach(r => console.log(mostrar(r))); console.log(`\n${rows.length} resultado(s) (máx. 50)`);
}
else console.log("Comandos: (nenhum) | id <passaporte> | colecao <nome> | doc <caminho> | buscar <texto>");
