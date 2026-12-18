// Cadastra na Academia as 5 vídeo-aulas do Curso CFO (hospedadas em /videos do próprio site).
// Uso no Cloud Shell:  node seed/seed-videos.mjs
// Escreve com o token do gcloud (dono do projeto). Pode rodar de novo: atualiza os mesmos documentos.
import { execSync } from "child_process";
const PROJ = "sistema-gip", SITE = "https://sistema-gip.web.app";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents`;
const token = execSync("gcloud auth print-access-token").toString().trim();
const H = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
const val = v => v === null ? { nullValue: null }
  : v instanceof Date ? { timestampValue: v.toISOString() }
  : Array.isArray(v) ? { arrayValue: { values: v.map(val) } }
  : typeof v === "boolean" ? { booleanValue: v }
  : typeof v === "number" ? { integerValue: String(v) }
  : { stringValue: String(v) };
const fields = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, val(x)]));
const nome = p => `projects/${PROJ}/databases/(default)/documents/${p}`;

const VIDEOS = [
  { n: "01", titulo: "CFO 01 · Comunicação e Rádio", duracao: "3:33",
    descricao: "Modulação, frequências, unidades, normas do rádio, códigos Q, códigos numéricos e o uso do /pd.",
    observacoes: ["Modulação: clara, objetiva e organizada (sigla + código + mensagem)", "Evite gírias, tom de voz alterado e falas longas",
      "Frequência geral 900.1: use para comunicação entre unidades", "Códigos Q e numéricos são obrigatórios em situações operacionais",
      "Nível de risco na modulação: Código 1, 2 ou 3", "O /pd anuncia patrulha e ocorrências para todo o departamento"] },
  { n: "02", titulo: "CFO 02 · Patrulha e Organização", duracao: "3:39",
    descricao: "Funções do P1 ao P4, instruções de patrulha, tratamento de civis, regulamento, proibições e hierarquia.",
    observacoes: ["P1 pilota e só modula com visual do suspeito", "P2 modula, navega e é o primeiro a desembarcar",
      "P3 cuida do perímetro; P4 não é usado no início do Código 0", "Anuncie a patrulha no /pd e respeite os limites de velocidade",
      "Identificação é obrigatória: se negar, detenha e leve ao DP", "Máscara no limite urbano torna o civil suspeito em potencial",
      "Quebrar o regulamento é falta disciplinar"] },
  { n: "03", titulo: "CFO 03 · Acompanhamento", duracao: "3:22",
    descricao: "Quem modula, prioridade das unidades, funções da primária, secundária e terciária, bloqueios, fuga limpa e direção defensiva.",
    observacoes: ["Quem modula é o P2; se houver problema, P3 ou P4; nunca o P1", "Com GRAER, a prioridade de modulação é dela; depois SPEED e GTM",
      "Primária: visual · Secundária: rotas alternativas · Terciária: rotas de fuga e retaguarda", "Nunca feche totalmente a única rota de fuga",
      "Fuga limpa: Código 3 após 3 passagens por área safe, teto chão ou capotamento", "Alvejado em movimento: afaste-se, evite a reta e avise a central"] },
  { n: "04", titulo: "CFO 04 · Abordagens e Legalidade", duracao: "3:38",
    descricao: "Cobrir, comunicar e controlar; posicionamento com 2, 3 e 4 oficiais; parada, conduta, níveis de risco e legalidade da revista.",
    observacoes: ["Princípio: cobrir, comunicar e controlar", "Ao dar a parada: modelo e cor, localização, ocupantes e placa",
      "Mais abordados que policiais: chame QRR", "Aproximação pelo pneu traseiro esquerdo; giroflex ligado até o fim",
      "Revista precisa de fundamento e positivo no teste residual", "Revista por alguém do mesmo gênero; método da caixa é proibido"] },
  { n: "05", titulo: "CFO 05 · Uso da Força e Procedimentos", duracao: "3:51",
    descricao: "Proporcionalidade, uso progressivo da força, força letal, giroflex, perímetro, Código 5, prisão, Miranda e regras das ações.",
    observacoes: ["Proporcionalidade: adequação, necessidade e proporcionalidade estrita", "7 níveis de força: a letal é o último recurso",
      "Giroflex: 1º luzes · 2º sirene intermitente · 3º sirene contínua", "Furou a barreira: Código 3 · seguiu avançando: Código 5",
      "Itens só são apreendidos 2 min após o último disparo", "Miranda é obrigatório em toda detenção",
      "Negociação obrigatória: Barbearia, Ammunation, Loja de Departamento, Joalheria, Banco Central e Madeireira"] },
];

const agora = new Date();
const writes = VIDEOS.map((v, i) => ({ update: { name: nome(`cursos/video-cfo-${v.n}`), fields: fields({
  titulo: v.titulo, descricao: v.descricao, observacoes: v.observacoes.join("\n"), duracao: v.duracao,
  url: `${SITE}/videos/cfo-${v.n}.mp4`, thumb: `${SITE}/videos/cfo-${v.n}.jpg`,
  tipo: "conteudo", publicado: true, paraTodas: true, patentes: [], visivelPara: ["todos"],
  nPartes: 0, tamanho: 0, ordem: 10 + i, midia: null, mime: null,
  criadoPor: "Sistema GIP", criadoEm: agora, atualizadoPor: "Sistema GIP", atualizadoEm: agora }) } }));
const r = await fetch(`${BASE}:commit`, { method: "POST", headers: H, body: JSON.stringify({ writes }) });
if(!r.ok) throw new Error(`${r.status} ${await r.text()}`);
console.log(`OK: ${writes.length} vídeo-aulas cadastradas na Academia.`);
