// ============================================================================
//  GIP · Painel de Recomendação COT / CORE  —  Cloudflare Worker
//  Login só com Discord, permissões lidas dos cargos do servidor, dados no D1.
//
//  Variáveis (Settings → Variables and Secrets):
//    SEGREDOS (tipo "Secret"):  DISCORD_CLIENT_SECRET, DISCORD_BOT_TOKEN, SESSION_SECRET
//    TEXTO:   DISCORD_CLIENT_ID, GUILD_ID, SITE_URL (ex.: https://sistema-gip.web.app)
//             CARGOS_GIP  = IDs dos cargos que podem RECOMENDAR (separados por vírgula)
//             CARGOS_COT  = IDs dos cargos do comando da COT (decidem a COT)
//             CARGOS_CORE = IDs dos cargos do comando da CORE (decidem a CORE)
//             CARGOS_ADMIN = (opcional) veem e decidem tudo
//             CARGO_MEMBRO_COT / CARGO_MEMBRO_CORE = (opcional) cargo dado ao integrar
//             CANAL_COT / CANAL_CORE = (opcional) canal onde o bot avisa
//  Binding D1: DB
// ============================================================================

const DISCORD = "https://discord.com/api/v10";
const DIVS = { cot: "COT", core: "CORE" };
const VALIDADE_DIAS = 30;
const SESSAO_H = 12;

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uTxt = s => b64u(enc.encode(s));
const deB64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
const lista = v => String(v || "").split(/[,\s]+/).filter(Boolean);
const agora = () => Date.now();

async function hmac(segredo, dados) {
  const k = await crypto.subtle.importKey("raw", enc.encode(segredo), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", k, enc.encode(dados)));
}
function iguais(a, b) { if (a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; }
async function assinar(env, obj) { const p = b64uTxt(JSON.stringify(obj)); return p + "." + await hmac(env.SESSION_SECRET, p); }
async function conferir(env, tok) {
  const [p, s] = String(tok || "").split(".");
  if (!p || !s || !iguais(s, await hmac(env.SESSION_SECRET, p))) return null;
  try { const o = JSON.parse(deB64u(p)); return o.exp > agora() ? o : null; } catch { return null; }
}

// ---------- Discord ----------
async function bot(env, caminho, init = {}) {
  for (let i = 0; i < 3; i++) {
    const r = await fetch(DISCORD + caminho, { ...init, headers: { Authorization: "Bot " + env.DISCORD_BOT_TOKEN, "Content-Type": "application/json", ...(init.headers || {}) } });
    if (r.status === 429) { const j = await r.json().catch(() => ({})); await new Promise(ok => setTimeout(ok, Math.min(5, j.retry_after || 1) * 1000)); continue; }
    return r;
  }
  return new Response(null, { status: 429 });
}
const avatarUrl = u => u?.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=96` : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(u?.id || 0) >> 22n) % 6n)}.png`;
const nomeDe = m => m?.nick || m?.user?.global_name || m?.user?.username || "?";
function permsDe(env, cargos) {
  const tem = v => lista(v).some(c => cargos.includes(c));
  const admin = tem(env.CARGOS_ADMIN);
  return { gip: admin || tem(env.CARGOS_GIP), cot: admin || tem(env.CARGOS_COT), core: admin || tem(env.CARGOS_CORE), admin };
}
async function membro(env, id) {
  const r = await bot(env, `/guilds/${env.GUILD_ID}/members/${id}`);
  return r.ok ? r.json() : null;
}

// ---------- banco ----------
let tabelaOk = false;
async function garantirTabela(env) {
  if (tabelaOk) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS recomendacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT, div TEXT NOT NULL, membro_id TEXT NOT NULL, membro_nome TEXT, membro_avatar TEXT,
    id_jogo TEXT, justificativa TEXT, status TEXT NOT NULL, por_id TEXT, por_nome TEXT, criado_em INTEGER,
    decidido_por_id TEXT, decidido_por_nome TEXT, decidido_em INTEGER, motivo TEXT, historico TEXT)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS log (id INTEGER PRIMARY KEY AUTOINCREMENT, em INTEGER, quem_id TEXT, quem_nome TEXT, acao TEXT, ref INTEGER, detalhe TEXT)`).run();
  tabelaOk = true;
}
async function registrar(env, s, acao, ref, detalhe) {
  await env.DB.prepare("INSERT INTO log (em, quem_id, quem_nome, acao, ref, detalhe) VALUES (?,?,?,?,?,?)").bind(agora(), s.id, s.nome, acao, ref, detalhe || "").run();
}
function linha(r) {
  const venc = r.status === "pendente" && agora() - r.criado_em > VALIDADE_DIAS * 864e5;
  return { ...r, historico: JSON.parse(r.historico || "[]"), status: venc ? "vencida" : r.status, venceEm: r.criado_em + VALIDADE_DIAS * 864e5 };
}

// ---------- respostas ----------
function cors(env, req) {
  const origem = req.headers.get("Origin") || "";
  const ok = origem === new URL(env.SITE_URL).origin;
  return ok ? { "Access-Control-Allow-Origin": origem, "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Vary": "Origin" } : {};
}
const json = (env, req, dados, status = 200) => new Response(JSON.stringify(dados), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...cors(env, req) } });
const erro = (env, req, msg, status = 400) => json(env, req, { erro: msg }, status);

// ---------- aviso no canal ----------
async function avisar(env, div, rec, titulo, cor, extra) {
  const canal = env["CANAL_" + div.toUpperCase()];
  if (!canal) return;
  const linhas = [
    `**Recomendado:** <@${rec.membro_id}> (${rec.membro_nome})`,
    rec.id_jogo ? `**ID no jogo:** ${rec.id_jogo}` : "",
    `**Recomendado por:** <@${rec.por_id}>`,
    extra || "",
  ].filter(Boolean);
  await bot(env, `/channels/${canal}/messages`, { method: "POST", body: JSON.stringify({
    allowed_mentions: { parse: [] },
    embeds: [{ title: titulo, color: cor, description: linhas.join("\n"), url: env.SITE_URL + "/recomendacao.html",
      footer: { text: `GIP · Recomendação #${rec.id} · ${DIVS[div]}` }, timestamp: new Date().toISOString() }],
  }) }).catch(() => {});
}

// ---------- rotas ----------
async function sessao(env, req) {
  const s = await conferir(env, (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""));
  if (!s) return null;
  // cargos conferidos a cada pedido: perdeu o cargo no Discord, perde o acesso na hora
  const m = await membro(env, s.id);
  if (!m) return { ...s, fora: true, perms: { gip: false, cot: false, core: false, admin: false } };
  return { ...s, nome: nomeDe(m), perms: permsDe(env, m.roles || []) };
}
const podeDecidir = (s, div) => s.perms.admin || s.perms[div];
const podeVer = (s, div) => s.perms.gip || podeDecidir(s, div);

async function rotear(req, env) {
  const url = new URL(req.url);
  const p = url.pathname.replace(/\/+$/, "") || "/";
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(env, req) });

  // 1) começa o login: manda para a tela de autorização do Discord
  if (p === "/login") {
    const nonce = b64u(crypto.getRandomValues(new Uint8Array(16)));
    const state = await assinar(env, { n: nonce, exp: agora() + 10 * 60e3 });
    const dest = new URL("https://discord.com/oauth2/authorize");
    dest.search = new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, response_type: "code", scope: "identify",
      redirect_uri: url.origin + "/callback", state, prompt: "none" });
    return new Response(null, { status: 302, headers: { Location: dest.toString(),
      "Set-Cookie": `gip_n=${nonce}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600` } });
  }

  // 2) volta do Discord: troca o código, confere se está no servidor e cria a sessão
  if (p === "/callback") {
    const volta = msg => Response.redirect(env.SITE_URL + "/recomendacao.html#erro=" + encodeURIComponent(msg), 302);
    if (url.searchParams.get("error")) return volta("Login cancelado no Discord.");
    const st = await conferir(env, url.searchParams.get("state"));
    const cookie = (req.headers.get("Cookie") || "").match(/(?:^|;\s*)gip_n=([^;]+)/)?.[1];
    if (!st || !cookie || st.n !== cookie) return volta("Login expirou. Tente de novo.");
    const tr = await fetch(DISCORD + "/oauth2/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET, grant_type: "authorization_code",
        code: url.searchParams.get("code") || "", redirect_uri: url.origin + "/callback" }) });
    if (!tr.ok) return volta("O Discord recusou o login. Tente de novo.");
    const { access_token } = await tr.json();
    const ur = await fetch(DISCORD + "/users/@me", { headers: { Authorization: "Bearer " + access_token } });
    if (!ur.ok) return volta("Não consegui ler sua conta do Discord.");
    const u = await ur.json();
    const m = await membro(env, u.id);
    if (!m) return volta("Você precisa estar no servidor do Discord da corporação.");
    const tok = await assinar(env, { id: u.id, nome: nomeDe(m), avatar: avatarUrl(u), exp: agora() + SESSAO_H * 3600e3 });
    return new Response(null, { status: 302, headers: { Location: env.SITE_URL + "/recomendacao.html#t=" + tok,
      "Set-Cookie": "gip_n=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax" } });
  }

  if (!p.startsWith("/api/")) return new Response("GIP · Recomendação", { status: 200 });

  await garantirTabela(env);
  const s = await sessao(env, req);
  if (!s) return erro(env, req, "Sessão expirada. Entre de novo.", 401);
  const corpo = req.method === "POST" ? await req.json().catch(() => ({})) : {};

  if (p === "/api/eu") return json(env, req, { id: s.id, nome: s.nome, avatar: s.avatar, perms: s.perms, fora: !!s.fora, validadeDias: VALIDADE_DIAS });

  // busca membros do servidor para recomendar
  if (p === "/api/membros") {
    if (!s.perms.gip) return erro(env, req, "Só a GIP pode recomendar.", 403);
    const q = (url.searchParams.get("q") || "").trim().slice(0, 40);
    if (q.length < 2) return json(env, req, []);
    let ms = [];
    if (/^\d{15,22}$/.test(q)) { const m = await membro(env, q); if (m) ms = [m]; }
    else { const r = await bot(env, `/guilds/${env.GUILD_ID}/members/search?limit=10&query=${encodeURIComponent(q)}`); if (r.ok) ms = await r.json(); }
    return json(env, req, ms.filter(m => !m.user?.bot).map(m => ({ id: m.user.id, nome: nomeDe(m), usuario: m.user.username, avatar: avatarUrl(m.user) })));
  }

  // lista
  if (p === "/api/recomendacoes" && req.method === "GET") {
    const r = await env.DB.prepare("SELECT * FROM recomendacoes ORDER BY id DESC LIMIT 500").all();
    return json(env, req, (r.results || []).map(linha).filter(x => podeVer(s, x.div)));
  }

  // nova recomendação
  if (p === "/api/recomendacoes" && req.method === "POST") {
    if (!s.perms.gip) return erro(env, req, "Só a GIP pode recomendar.", 403);
    const div = String(corpo.div || "");
    const just = String(corpo.justificativa || "").trim();
    const idJogo = String(corpo.idJogo || "").trim().slice(0, 12);
    if (!DIVS[div]) return erro(env, req, "Escolha COT ou CORE.");
    if (!/^\d{15,22}$/.test(String(corpo.membroId || ""))) return erro(env, req, "Escolha a pessoa recomendada.");
    if (idJogo && !/^\d{1,12}$/.test(idJogo)) return erro(env, req, "O ID no jogo deve ter só números.");
    if (just.length < 20) return erro(env, req, "Escreva uma justificativa (mínimo 20 caracteres).");
    if (corpo.membroId === s.id) return erro(env, req, "Você não pode recomendar a si mesmo.");
    const m = await membro(env, corpo.membroId);
    if (!m) return erro(env, req, "Essa pessoa não está no servidor do Discord.");
    const ativas = await env.DB.prepare("SELECT id, criado_em, status FROM recomendacoes WHERE membro_id=? AND div=? AND status IN ('pendente','aprovado')").bind(corpo.membroId, div).all();
    if ((ativas.results || []).some(x => x.status === "aprovado" || agora() - x.criado_em <= VALIDADE_DIAS * 864e5))
      return erro(env, req, `Essa pessoa já tem uma recomendação ativa para a ${DIVS[div]}.`);
    const hist = JSON.stringify([{ em: agora(), por: s.nome, acao: "recomendado" }]);
    const ins = await env.DB.prepare(`INSERT INTO recomendacoes (div, membro_id, membro_nome, membro_avatar, id_jogo, justificativa, status, por_id, por_nome, criado_em, historico)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`).bind(div, corpo.membroId, nomeDe(m), avatarUrl(m.user), idJogo, just.slice(0, 1500), "pendente", s.id, s.nome, agora(), hist).run();
    const id = ins.meta?.last_row_id;
    await registrar(env, s, "recomendou", id, DIVS[div] + " · " + nomeDe(m));
    const rec = (await env.DB.prepare("SELECT * FROM recomendacoes WHERE id=?").bind(id).first());
    await avisar(env, div, rec, `📨 Nova recomendação GIP — ${DIVS[div]}`, 0x1252C5, `**Justificativa:** ${just.slice(0, 600)}`);
    return json(env, req, linha(rec), 201);
  }

  // decisão: aprovar / recusar / integrar / revogar
  const md = p.match(/^\/api\/recomendacoes\/(\d+)\/(aprovar|recusar|integrar|revogar)$/);
  if (md && req.method === "POST") {
    const [, idTxt, acao] = md;
    const rec = await env.DB.prepare("SELECT * FROM recomendacoes WHERE id=?").bind(Number(idTxt)).first();
    if (!rec) return erro(env, req, "Recomendação não encontrada.", 404);
    const atual = linha(rec).status;
    const motivo = String(corpo.motivo || "").trim().slice(0, 600);
    const regras = {
      aprovar:  { de: ["pendente"], para: "aprovado",  pode: podeDecidir(s, rec.div) },
      recusar:  { de: ["pendente", "aprovado"], para: "recusado", pode: podeDecidir(s, rec.div), motivo: true },
      integrar: { de: ["aprovado"], para: "integrado", pode: podeDecidir(s, rec.div) },
      revogar:  { de: ["pendente", "aprovado"], para: "revogada", pode: s.perms.admin || (s.perms.gip && rec.por_id === s.id), motivo: true },
    }[acao];
    if (!regras.pode) return erro(env, req, "Você não tem permissão para isso.", 403);
    if (!regras.de.includes(atual)) return erro(env, req, `Não dá para ${acao} uma recomendação ${atual}.`);
    if (regras.motivo && motivo.length < 5) return erro(env, req, "Informe o motivo.");
    const hist = JSON.parse(rec.historico || "[]"); hist.push({ em: agora(), por: s.nome, acao: regras.para, motivo });
    await env.DB.prepare("UPDATE recomendacoes SET status=?, decidido_por_id=?, decidido_por_nome=?, decidido_em=?, motivo=?, historico=? WHERE id=?")
      .bind(regras.para, s.id, s.nome, agora(), motivo, JSON.stringify(hist), rec.id).run();
    await registrar(env, s, acao, rec.id, motivo);
    let cargo = "";
    if (acao === "integrar") {
      const c = env["CARGO_MEMBRO_" + rec.div.toUpperCase()];
      if (c) { const r = await bot(env, `/guilds/${env.GUILD_ID}/members/${rec.membro_id}/roles/${c}`, { method: "PUT", headers: { "X-Audit-Log-Reason": "GIP: recomendação integrada" } }); cargo = r.ok ? "ok" : "falhou"; }
    }
    const novo = await env.DB.prepare("SELECT * FROM recomendacoes WHERE id=?").bind(rec.id).first();
    const visual = { aprovado: ["✅ Recomendação aprovada", 0x1FB86A], recusado: ["❌ Recomendação recusada", 0xE5484D], integrado: ["🎖️ Integrado à divisão", 0xE5A524], revogada: ["↩️ Recomendação revogada", 0x8C97A8] }[regras.para];
    await avisar(env, rec.div, novo, `${visual[0]} — ${DIVS[rec.div]}`, visual[1], `**Por:** <@${s.id}>` + (motivo ? `\n**Motivo:** ${motivo}` : ""));
    return json(env, req, { ...linha(novo), cargo });
  }

  if (p === "/api/log") {
    if (!s.perms.admin) return erro(env, req, "Só administradores.", 403);
    const r = await env.DB.prepare("SELECT * FROM log ORDER BY id DESC LIMIT 200").all();
    return json(env, req, r.results || []);
  }

  return erro(env, req, "Rota não encontrada.", 404);
}

export default {
  async fetch(req, env) {
    try { return await rotear(req, env); }
    catch (e) { return json(env, req, { erro: "Erro interno: " + (e?.message || e) }, 500); }
  },
};
