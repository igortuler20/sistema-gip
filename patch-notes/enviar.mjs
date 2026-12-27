// Envia as patch notes para um webhook do Discord, uma mensagem por dia.
// Uso (no Cloud Shell):  node patch-notes/enviar.mjs        → pede o webhook sem mostrar na tela
//                        node patch-notes/enviar.mjs --previa → só mostra o que seria enviado
// O webhook nunca é salvo em arquivo nem no repositório.
import readline from "node:readline";
import { NOTAS, SITE, embed } from "./notas.mjs";

const total = NOTAS.length;
const payloads = NOTAS.map((n, i) => ({
  username: "Sistema GIP",
  avatar_url: SITE + "/logo-gip.png",
  allowed_mentions: { parse: [] },
  content: i === 0 ? "# 📋 Patch Notes — Sistema GIP\nTudo o que mudou no sistema, dia a dia." : "",
  embeds: [embed(n, i, total)],
}));

if (process.argv.includes("--previa")) {
  for (const p of payloads) { const e = p.embeds[0]; console.log(`\n=== ${e.title} (${e.description.length} car.) ===\n${e.description}`); }
  process.exit(0);
}

function perguntarOculto(txt) {
  return new Promise(ok => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = s => { if (s.startsWith(txt)) process.stdout.write(txt); };
    rl.question(txt, r => { rl.close(); process.stdout.write("\n"); ok(r.trim()); });
  });
}
const url = process.env.GIP_WEBHOOK || await perguntarOculto("Cole o webhook do Discord e aperte Enter (não aparece na tela): ");
if (!/^https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(url)) { console.log("❌ Isso não parece um webhook do Discord."); process.exit(1); }

const espera = ms => new Promise(ok => setTimeout(ok, ms));
for (let i = 0; i < payloads.length; i++) {
  for (let t = 0; t < 5; t++) {
    const r = await fetch(url + "?wait=true", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payloads[i]) });
    if (r.status === 429) { const j = await r.json().catch(() => ({})); await espera((j.retry_after || 2) * 1000 + 300); continue; }
    if (!r.ok) { console.log(`❌ Mensagem ${i + 1} falhou: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`); process.exit(1); }
    console.log(`✅ ${i + 1}/${total} ${NOTAS[i].data} — ${NOTAS[i].titulo}`);
    break;
  }
  await espera(1500);
}
console.log("Pronto.");
