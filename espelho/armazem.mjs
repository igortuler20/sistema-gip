// Armazém local do espelho: SQLite com os documentos do Firestore, versões anteriores e backups diários.
// Nada é apagado: documento removido no Firebase fica marcado como removido, com os dados preservados.
import { DatabaseSync } from "node:sqlite";
import { createGzip } from "node:zlib";
import { createWriteStream, readdirSync, unlinkSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";

// JSON com chaves em ordem fixa, para comparar versões sem falso "alterado"
export const jsonEstavel = v => JSON.stringify(ordenar(v));
function ordenar(v){
  if(Array.isArray(v)) return v.map(ordenar);
  if(v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().map(k => [k, ordenar(v[k])]));
  return v;
}

export class Armazem {
  constructor(arquivo){
    this.db = new DatabaseSync(arquivo);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      CREATE TABLE IF NOT EXISTS docs(
        caminho TEXT PRIMARY KEY,         -- ex.: recrutamentos/abc123 ou solicitacoes/x/privado/gabarito
        colecao TEXT NOT NULL,            -- nome da coleção do documento (recrutamentos, privado…)
        pai TEXT,                         -- documento pai, nas subcoleções
        id TEXT NOT NULL,
        dados TEXT NOT NULL,              -- JSON; datas em ISO 8601
        atualizado_em TEXT,               -- quando mudou no Firebase
        copiado_em TEXT NOT NULL,         -- quando o espelho copiou
        removido INTEGER NOT NULL DEFAULT 0,
        removido_em TEXT);
      CREATE INDEX IF NOT EXISTS docs_colecao ON docs(colecao, removido);
      CREATE TABLE IF NOT EXISTS versoes(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        caminho TEXT NOT NULL, dados TEXT NOT NULL, atualizado_em TEXT,
        substituido_em TEXT NOT NULL, motivo TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS versoes_caminho ON versoes(caminho);
      CREATE TABLE IF NOT EXISTS estado(chave TEXT PRIMARY KEY, valor TEXT);`);
    this.q = {
      get: this.db.prepare("SELECT dados, atualizado_em, removido FROM docs WHERE caminho = ?"),
      up: this.db.prepare(`INSERT INTO docs(caminho, colecao, pai, id, dados, atualizado_em, copiado_em, removido, removido_em)
        VALUES(?, ?, ?, ?, ?, ?, ?, 0, NULL)
        ON CONFLICT(caminho) DO UPDATE SET dados = excluded.dados, atualizado_em = excluded.atualizado_em,
          copiado_em = excluded.copiado_em, removido = 0, removido_em = NULL`),
      ver: this.db.prepare("INSERT INTO versoes(caminho, dados, atualizado_em, substituido_em, motivo) VALUES(?, ?, ?, ?, ?)"),
      rm: this.db.prepare("UPDATE docs SET removido = 1, removido_em = ? WHERE caminho = ? AND removido = 0"),
      vivosDe: this.db.prepare("SELECT caminho FROM docs WHERE colecao = ? AND removido = 0"),
      est: this.db.prepare("INSERT INTO estado(chave, valor) VALUES(?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor"),
    };
  }
  // Grava ou atualiza; guarda a versão anterior quando o conteúdo muda. Devolve true se mudou algo.
  gravar(caminho, dados, atualizadoEm){
    const json = jsonEstavel(dados), agora = new Date().toISOString();
    const at = this.q.get.get(caminho);
    if(at && at.dados === json && !at.removido) return false;
    if(at) this.q.ver.run(caminho, at.dados, at.atualizado_em, agora, at.removido ? "voltou" : "alterado");
    const seg = caminho.split("/");
    this.q.up.run(caminho, seg[seg.length - 2], seg.length > 2 ? seg.slice(0, -2).join("/") : null, seg[seg.length - 1], json, atualizadoEm || null, agora);
    return true;
  }
  remover(caminho){ return this.q.rm.run(new Date().toISOString(), caminho).changes > 0; }
  // Na primeira leitura de uma coleção: o que sumiu do Firebase enquanto o espelho estava desligado é marcado como removido
  reconciliar(colecao, caminhosVivos){
    const vivos = new Set(caminhosVivos); let n = 0;
    for(const { caminho } of this.q.vivosDe.all(colecao)) if(!vivos.has(caminho) && this.remover(caminho)) n++;
    return n;
  }
  transacao(fn){
    this.db.exec("BEGIN");
    try{ const r = fn(); this.db.exec("COMMIT"); return r; }
    catch(e){ this.db.exec("ROLLBACK"); throw e; }
  }
  estado(chave, valor){ this.q.est.run(chave, String(valor)); }
  resumo(){
    return this.db.prepare(`SELECT colecao, SUM(removido = 0) AS ativos, SUM(removido = 1) AS removidos
      FROM docs GROUP BY colecao ORDER BY colecao`).all();
  }
  limparVersoes(dias){
    const limite = new Date(Date.now() - dias * 86400000).toISOString();
    return this.db.prepare("DELETE FROM versoes WHERE substituido_em < ?").run(limite).changes;
  }
  // Backup diário: um arquivo .jsonl.gz com todos os documentos (inclusive removidos), sem gastar leituras do Firebase
  async backup(pasta, manterDias){
    mkdirSync(pasta, { recursive: true });
    const dia = new Date().toISOString().slice(0, 10), arquivo = join(pasta, `espelho-${dia}.jsonl.gz`);
    const linhas = this.db.prepare("SELECT caminho, dados, atualizado_em, removido, removido_em FROM docs ORDER BY caminho").iterate();
    async function* gerar(){ for(const l of linhas) yield JSON.stringify({ ...l, dados: JSON.parse(l.dados) }) + "\n"; }
    await pipeline(Readable.from(gerar()), createGzip(), createWriteStream(arquivo + ".tmp"));
    const { renameSync } = await import("node:fs"); renameSync(arquivo + ".tmp", arquivo);
    // Mantém só os últimos N dias
    const arquivos = readdirSync(pasta).filter(f => /^espelho-\d{4}-\d{2}-\d{2}\.jsonl\.gz$/.test(f)).sort();
    for(const f of arquivos.slice(0, Math.max(0, arquivos.length - manterDias))) unlinkSync(join(pasta, f));
    return arquivo;
  }
}
