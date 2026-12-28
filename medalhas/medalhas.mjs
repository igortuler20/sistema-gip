// Medalhas da GIP: dados + desenho em SVG (gerado, sem imagens externas).
// node medalhas/medalhas.mjs  → escreve medalhas/svg/*.svg e medalhas/galeria.html

export const NIVEIS = {
  maxima: { nome: "Honraria máxima", quem: "Entregue pelo Comando" },
  rara:   { nome: "Rara",            quem: "Por mérito, entregue pela Supervisão ou acima" },
  comum:  { nome: "Comum",           quem: "Automática pelo sistema" },
};

// fita: lista de [cor, largura relativa]; emblema: nome do desenho; lema: texto gravado
export const MEDALHAS = [
  // ---------- honrarias máximas ----------
  { id: "prometeu", nome: "Prometeu", nivel: "maxima", fita: [["#8E1B1B", 2], ["#F1C40F", 1], ["#8E1B1B", 2]], emblema: "tocha", lema: "IGNIS SAPIENTIAE",
    premia: "A maior honra da GIP: quem mais levou conhecimento à corporação na temporada.",
    porque: "Na mitologia grega, o titã Prometeu roubou o fogo dos deuses e o entregou aos humanos. Foi castigado por isso, mas o fogo virou símbolo do conhecimento que tira a humanidade da escuridão. É exatamente o papel da GIP: entregar a cada policial o conhecimento que ele não tinha." },
  { id: "alexandria", nome: "Alexandria", nivel: "maxima", fita: [["#0B2A5B", 2], ["#E9D7A1", 1], ["#0B2A5B", 2]], emblema: "farol", lema: "LUX ET SCIENTIA",
    premia: "Fundadores da GIP e de seu sistema.",
    porque: "A cidade de Alexandria, no Egito, abrigou a famosa Biblioteca, que reuniu o saber do mundo antigo, e o Farol, uma das Sete Maravilhas, que guiava os navios até o porto. Alguém teve que construir os dois do zero. A medalha homenageia quem ergueu a GIP: a biblioteca (os cursos) e o farol (o caminho para os novos)." },
  { id: "cincinato", nome: "Cincinato", nivel: "maxima", fita: [["#1E5A32", 2], ["#E9D7A1", 1], ["#1E5A32", 2]], emblema: "arado", lema: "SERVIRE NON IMPERARE",
    premia: "Liderança exemplar no Comando, Sub Comando ou Supervisão.",
    porque: "Em 458 a.C., Roma estava em perigo e chamou Cincinato, que estava arando sua fazenda, para governar com poder total. Ele venceu a crise, devolveu o poder em cerca de 16 dias e voltou para o arado. Virou o maior símbolo de liderança como serviço, não como privilégio, que é o que se espera de quem comanda a GIP." },
  { id: "confucio", nome: "Confúcio", nivel: "maxima", fita: [["#8E1B1B", 1], ["#D4A72C", 1], ["#8E1B1B", 1], ["#D4A72C", 1], ["#8E1B1B", 1]], emblema: "shi", lema: "MESTRE DOS MESTRES",
    premia: "Melhor instrutor da temporada.",
    porque: "Confúcio (551–479 a.C.) é lembrado na China como o primeiro grande professor. Ensinava qualquer um que quisesse aprender, sem olhar origem, e seus alunos espalharam suas lições por séculos. Em Taiwan, o Dia do Professor é comemorado no aniversário dele. O caractere 師 (shī) gravado na medalha significa mestre." },
  { id: "platao", nome: "Academia de Platão", nivel: "maxima", fita: [["#0B2A5B", 2], ["#E9D7A1", 1], ["#0B2A5B", 2]], emblema: "templo", lema: "ἈΚΑΔΗΜΕΙΑ",
    premia: "Maior contribuição em cursos e conteúdos da Academia GIP.",
    porque: "Por volta de 387 a.C., Platão fundou em Atenas a Akademia, uma escola que funcionou por séculos. É dela que vem a palavra academia. Como o espaço de estudo da GIP se chama Academia, esta medalha vai para quem mais construiu o conteúdo dela." },

  // ---------- raras ----------
  { id: "minerva", nome: "Minerva", nivel: "rara", fita: [["#1252C5", 2], ["#C0C7D1", 1], ["#1252C5", 2]], emblema: "coruja", lema: "SCIENTIA POTENTIA EST",
    premia: "1º lugar no ranking do CFO no mês ou gabarito perfeito.",
    porque: "Minerva é a deusa romana da sabedoria, e a coruja, que enxerga no escuro, é o seu símbolo. Até hoje a coruja representa o estudo e a inteligência. É a medalha de quem mostrou o maior domínio do conteúdo." },
  { id: "aristoteles", nome: "Aristóteles", nivel: "rara", fita: [["#3D2B6B", 2], ["#E9D7A1", 1], ["#3D2B6B", 2]], emblema: "pergaminho", lema: "MAGISTER",
    premia: "Instrutor cujo aluno se tornou instrutor da GIP.",
    porque: "Aristóteles foi aluno de Platão por 20 anos e depois virou professor de Alexandre, o Grande. O conhecimento passou de mestre para aluno, e o aluno virou mestre. A medalha premia essa corrente: quando quem você formou passa a formar outros." },
  { id: "temis", nome: "Têmis", nivel: "rara", fita: [["#2B2F3A", 2], ["#E9D7A1", 1], ["#2B2F3A", 2]], emblema: "balanca", lema: "IUSTITIA",
    premia: "Supervisão justa: correções, revisões e anulações de prova bem feitas.",
    porque: "Na mitologia grega, a titã Têmis representa a lei e a ordem justa, e a balança dela pesa os dois lados antes de decidir. Avaliar uma prova, aprovar ou anular é pesar com justiça, sem favorecer ninguém." },
  { id: "roseta", nome: "Pedra de Roseta", nivel: "rara", fita: [["#5B4636", 2], ["#E5A524", 1], ["#5B4636", 2]], emblema: "estela", lema: "DECIFRAVIT",
    premia: "Desvendou uma cola, fraude ou vazamento de prova.",
    porque: "A Pedra de Roseta, encontrada em 1799, traz o mesmo texto escrito de três formas diferentes. Comparando os textos, Champollion decifrou os hieróglifos em 1822. Rastrear um vazamento é o mesmo trabalho: comparar detalhes até a verdade aparecer." },
  { id: "marcopolo", nome: "Marco Polo", nivel: "rara", fita: [["#0E5E6F", 2], ["#F2F5FA", 1], ["#0E5E6F", 2]], emblema: "bussola", lema: "VIATOR",
    premia: "Apoiador de outra unidade com 10 ou mais apoios à GIP.",
    porque: "No século XIII, o veneziano Marco Polo viajou até a China, viveu lá por anos e voltou contando ao Ocidente tudo o que aprendeu. Ligou dois mundos. A medalha é para quem vem de outra unidade e ajuda a GIP: faz a ponte entre as equipes." },
  { id: "arquimedes", nome: "Arquimedes", nivel: "rara", fita: [["#1252C5", 1], ["#E5A524", 1], ["#1252C5", 1], ["#E5A524", 1], ["#1252C5", 1]], emblema: "alavanca", lema: "ΕΥΡΗΚΑ",
    premia: "Deu uma ideia de melhoria que foi implantada na GIP.",
    porque: "O inventor grego Arquimedes gritou \"Eureka!\" (\"Encontrei!\") ao descobrir uma solução, e dizia: \"Dê-me um ponto de apoio e moverei o mundo\". Uma boa ideia é essa alavanca: pequena, mas move a equipe inteira." },
  { id: "agoge", nome: "Agogê", nivel: "rara", fita: [["#7A0E0E", 1], ["#D4A72C", 1], ["#7A0E0E", 1], ["#D4A72C", 1], ["#7A0E0E", 1]], emblema: "lancas", lema: "DISCIPLINA",
    premia: "Concluiu toda a trilha de cursos da Academia com excelência.",
    porque: "A agogê era a formação completa dos jovens de Esparta: anos de estudo, disciplina e resistência até estarem prontos. É a medalha de quem não parou no primeiro curso e foi até o fim da formação." },

  // ---------- comuns (automáticas) ----------
  { id: "jano", nome: "Jano", nivel: "comum", graus: ["25 recrutamentos", "100 recrutamentos", "250 recrutamentos"], fita: [["#1252C5", 2], ["#F2F5FA", 1], ["#1252C5", 2]], emblema: "portal", lema: "PORTA ET INITIUM",
    premia: "Recrutamentos conduzidos.",
    porque: "Jano é o deus romano das portas e dos começos (o mês de janeiro vem dele). Tem duas faces: uma olha para quem chega, a outra para o futuro. O recrutador é a porta de entrada da corporação e decide quem atravessa." },
  { id: "centuriao", nome: "Centurião", nivel: "comum", graus: ["10 aulas ou provas", "50 aulas ou provas", "150 aulas ou provas"], fita: [["#8E1B1B", 2], ["#D4A72C", 1], ["#8E1B1B", 2]], emblema: "centuriao", lema: "CENTURIO",
    premia: "Aulas e provas aplicadas.",
    porque: "O centurião era o veterano da legião romana responsável por treinar e disciplinar sua centúria, um grupo de cerca de 80 a 100 soldados. Quanto mais gente ele preparava, mais respeito ganhava, como o instrutor a cada turma formada." },
  { id: "quiron", nome: "Quíron", nivel: "comum", graus: ["5 aprovados", "25 aprovados", "75 aprovados"], fita: [["#1E5A32", 2], ["#C0C7D1", 1], ["#1E5A32", 2]], emblema: "arco", lema: "MESTRE DE HERÓIS",
    premia: "Alunos aprovados no CFO com ele como instrutor.",
    porque: "Diferente dos outros centauros, Quíron era sábio e paciente, e foi o mestre de heróis como Aquiles e Jasão. A glória dele estava nos alunos que formou. Por isso a medalha conta quantos alunos o instrutor aprovou." },
  { id: "legionario", nome: "Legionário", nivel: "comum", graus: ["3 meses", "6 meses", "12 meses"], fita: [["#7A0E0E", 2], ["#F1C40F", 1], ["#7A0E0E", 2]], emblema: "spqr", lema: "FIDELITAS",
    premia: "Tempo de casa na GIP.",
    porque: "O legionário romano se alistava por cerca de 20 a 25 anos e servia sob o mesmo estandarte. Lealdade e constância eram a sua marca. A medalha reconhece quem permanece e sustenta a GIP ao longo do tempo." },
  { id: "fidipides", nome: "Fidípides", nivel: "comum", fita: [["#1252C5", 2], ["#FFFFFF", 1], ["#1252C5", 2]], emblema: "louro", lema: "ΝΕΝΙΚΗΚΑΜΕΝ",
    premia: "10 ou mais recrutamentos em um único dia.",
    porque: "Pela lenda, o mensageiro grego Fidípides correu de Maratona até Atenas para anunciar a vitória, gritando \"Nenikēkamen!\" (\"Vencemos!\"). A história inspirou a maratona moderna. A medalha é para o dia de maratona de recrutamentos." },
  { id: "hercules", nome: "Hércules", nivel: "comum", fita: [["#5B4636", 2], ["#E5A524", 1], ["#5B4636", 2]], emblema: "xii", lema: "XII LABORES",
    premia: "Concluiu 12 cursos ou atividades da GIP.",
    porque: "Hércules teve que cumprir doze trabalhos, um mais difícil que o outro, até completar a missão. O XII gravado na medalha conta cada desafio vencido." },
  { id: "fenix", nome: "Fênix", nivel: "comum", fita: [["#C2410C", 2], ["#F1C40F", 1], ["#C2410C", 2]], emblema: "chama", lema: "RESURGO",
    premia: "Reprovado que voltou e foi aprovado com 85% ou mais.",
    porque: "A fênix é a ave mitológica que, ao morrer, renasce das próprias cinzas, mais forte. Reprovar não é o fim: é a chance de voltar melhor. Resurgo quer dizer \"eu me reergo\"." },
  { id: "bushido", nome: "Bushidō", nivel: "comum", fita: [["#111111", 2], ["#C8102E", 1], ["#111111", 2]], emblema: "katana", lema: "武士道",
    premia: "60 dias na GIP sem nenhuma advertência.",
    porque: "Bushidō, \"o caminho do guerreiro\", era o código de conduta dos samurais, baseado em honra, lealdade e retidão. Não se mostra em um dia, mas na constância. É a medalha da conduta exemplar." },
  { id: "nightingale", nome: "Florence Nightingale", nivel: "comum", fita: [["#0B2A5B", 2], ["#E5A524", 1], ["#0B2A5B", 2]], emblema: "lampada", lema: "A DAMA DA LÂMPADA",
    premia: "Atendimentos de madrugada (recrutamentos e aulas).",
    porque: "Na Guerra da Crimeia (1850s), a enfermeira inglesa Florence Nightingale fazia rondas noturnas com uma lâmpada para cuidar dos feridos e ficou conhecida como \"a Dama da Lâmpada\". A medalha é de quem está presente quando quase ninguém está." },
];

// ---------- metais ----------
const METAL = {
  ouro:   { c1: "#FFF3B0", c2: "#E3B341", c3: "#9A6B12", tinta: "#5A3D06" },
  prata:  { c1: "#FFFFFF", c2: "#C3CAD4", c3: "#6B7686", tinta: "#2C333D" },
  bronze: { c1: "#FFD9B0", c2: "#C47A3A", c3: "#6E3E14", tinta: "#3E2008" },
};
const metalDe = (m, grau) => m.nivel === "maxima" ? "ouro" : m.nivel === "rara" ? "prata" : (["bronze", "prata", "ouro"][grau ?? 0]);

// ---------- emblemas (desenhados num quadro de -40..40, cor = tinta) ----------
export const E = {
  tocha: t => `<path d="M0 -6 Q14 -20 6 -38 Q2 -28 -4 -30 Q2 -20 -8 -14 Q-12 -22 -10 -30 Q-20 -18 -12 -6 Z" fill="#C2410C" stroke="${t}" stroke-width="1.5"/><path d="M-2 -8 Q6 -16 2 -26 Q-6 -16 -2 -8 Z" fill="#F1C40F"/><path d="M-14 -4 L14 -4 L10 4 L-10 4 Z" fill="${t}"/><path d="M-6 4 L6 4 L3 36 L-3 36 Z" fill="${t}"/><path d="M-7 14 L7 14 M-6 24 L6 24" stroke="#F7F3E6" stroke-width="1.5" opacity=".5"/>`,
  farol: t => `<path d="M-6 -24 L6 -24 L9 -14 L-9 -14 Z" fill="${t}"/><path d="M-9 -14 L9 -14 L14 18 L-14 18 Z" fill="${t}"/><path d="M-18 18 L18 18 L20 30 L-20 30 Z" fill="${t}"/><rect x="-4" y="2" width="8" height="10" fill="#F7F3E6" opacity=".7"/><circle cy="-30" r="6" fill="#F1C40F"/><path d="M-8 -30 L-36 -40 L-36 -20 Z M8 -30 L36 -40 L36 -20 Z" fill="#F1C40F" opacity=".55"/>`,
  arado: t => `<g fill="none" stroke="${t}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M-32 -22 L10 14"/><path d="M-4 2 L-14 26"/><path d="M10 14 L30 18"/></g><path d="M8 10 L32 16 L22 28 Q12 26 6 18 Z" fill="${t}"/><path d="M-32 -22 L-36 -16 M-32 -22 L-26 -26" stroke="${t}" stroke-width="4" stroke-linecap="round"/><path d="M-30 32 Q0 26 32 32" stroke="${t}" stroke-width="2.5" fill="none"/>`,
  shi: t => `<text y="17" text-anchor="middle" font-family="'Noto Serif CJK SC','Songti SC','SimSun',serif" font-weight="700" font-size="48" fill="${t}">師</text>`,
  portal: t => `<path d="M-24 32 L-24 -8 Q-24 -32 0 -32 Q24 -32 24 -8 L24 32" fill="none" stroke="${t}" stroke-width="6"/><path d="M-16 32 L-16 -6 Q-16 -22 0 -22 L0 32 Z" fill="${t}"/><path d="M0 -22 Q16 -22 16 -6 L16 32" fill="none" stroke="${t}" stroke-width="2" stroke-dasharray="3 3"/><path d="M-32 32 L32 32" stroke="${t}" stroke-width="4" stroke-linecap="round"/><circle cx="-5" cy="8" r="2" fill="#F7F3E6"/>`,
  triangulo: t => `<path d="M0 -30 L28 20 L-28 20 Z" fill="none" stroke="${t}" stroke-width="5" stroke-linejoin="round"/><path d="M0 -14 L13 10 L-13 10 Z" fill="#C8102E" stroke="${t}" stroke-width="2"/>`,
  templo: t => `<g fill="${t}"><path d="M-30 -14 L0 -30 L30 -14 Z"/><rect x="-30" y="-12" width="60" height="5"/>${[-22,-9,4,17].map(x=>`<rect x="${x}" y="-5" width="6" height="26" rx="1"/>`).join("")}<rect x="-32" y="22" width="64" height="5"/><rect x="-35" y="28" width="70" height="4"/></g>`,
  espada: t => `<g fill="${t}"><path d="M-3 -32 L0 -38 L3 -32 L3 12 L-3 12 Z"/><rect x="-16" y="12" width="32" height="5" rx="2"/><rect x="-3" y="17" width="6" height="14" rx="1"/><circle cx="0" cy="34" r="4"/></g><path d="M-30 6 Q-34 -14 -22 -28 M30 6 Q34 -14 22 -28" fill="none" stroke="${t}" stroke-width="3" stroke-linecap="round"/>`,
  lambda: t => `<circle r="30" fill="none" stroke="${t}" stroke-width="5"/><path d="M-15 18 L0 -18 L15 18" fill="none" stroke="#7A0E0E" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
  escudo1831: t => `<path d="M-24 -28 L24 -28 L24 0 Q24 22 0 32 Q-24 22 -24 0 Z" fill="none" stroke="${t}" stroke-width="5"/><text y="8" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="17" fill="${t}">1831</text>`,
  coruja: t => `<g fill="${t}"><path d="M-22 -22 L-14 -32 L-8 -22 L8 -22 L14 -32 L22 -22 Q30 10 0 32 Q-30 10 -22 -22 Z"/></g><circle cx="-10" cy="-8" r="9" fill="#F7F3E6"/><circle cx="10" cy="-8" r="9" fill="#F7F3E6"/><circle cx="-10" cy="-8" r="4" fill="${t}"/><circle cx="10" cy="-8" r="4" fill="${t}"/><path d="M-4 4 L0 10 L4 4 Z" fill="#E3B341"/>`,
  bing: t => `<text y="16" text-anchor="middle" font-family="'Noto Serif CJK SC','Songti SC','SimSun',serif" font-weight="700" font-size="46" fill="${t}">兵</text>`,
  lancas: t => `<g stroke="${t}" stroke-width="4" stroke-linecap="round"><path d="M-26 30 L22 -26"/><path d="M26 30 L-22 -26"/></g><g fill="${t}"><path d="M22 -26 L30 -36 L18 -32 Z"/><path d="M-22 -26 L-30 -36 L-18 -32 Z"/></g><circle r="14" fill="${t}"/><path d="M-6 7 L0 -7 L6 7" fill="none" stroke="#F7F3E6" stroke-width="3"/>`,
  balanca: t => `<g stroke="${t}" stroke-width="4" fill="none" stroke-linecap="round"><path d="M0 -30 L0 26"/><path d="M-26 -18 L26 -18"/><path d="M-14 28 L14 28"/><path d="M-26 -18 L-36 6 M-26 -18 L-16 6 M26 -18 L16 6 M26 -18 L36 6"/></g><g fill="${t}"><path d="M-38 6 Q-26 18 -14 6 Z"/><path d="M14 6 Q26 18 38 6 Z"/><circle cy="-32" r="4"/></g>`,
  estela: t => `<path d="M-20 32 L-20 -20 Q-20 -32 0 -32 Q20 -32 20 -20 L20 32 Z" fill="none" stroke="${t}" stroke-width="5"/><g stroke="${t}" stroke-width="3" stroke-linecap="round">${[-18,-10,-2,6,14,22].map((y,i)=>`<path d="M-12 ${y} L${i%2?8:12} ${y}" stroke-dasharray="${i<2?"3 3":i<4?"6 2":"9 3"}"/>`).join("")}</g>`,
  bussola: t => `<circle r="30" fill="none" stroke="${t}" stroke-width="3"/><g fill="${t}"><path d="M0 -36 L6 0 L0 36 L-6 0 Z"/><path d="M-36 0 L0 6 L36 0 L0 -6 Z" opacity=".6"/></g><path d="M0 -36 L6 0 L-6 0 Z" fill="#C8102E"/><circle r="4" fill="#F7F3E6" stroke="${t}" stroke-width="2"/>`,
  pergaminho: t => `<g fill="none" stroke="${t}" stroke-width="4" stroke-linejoin="round"><path d="M-24 -24 L22 -24 L22 26 L-20 26"/><path d="M-24 -24 Q-32 -24 -32 -16 Q-32 -8 -24 -8 L-24 30 Q-24 34 -20 34 Q-14 34 -14 28 Q-14 22 -20 22"/></g><g stroke="${t}" stroke-width="3" stroke-linecap="round"><path d="M-14 -14 L14 -14"/><path d="M-14 -4 L14 -4"/><path d="M-14 6 L10 6"/></g>`,
  alavanca: t => `<path d="M-34 -6 L34 -22" stroke="${t}" stroke-width="5" stroke-linecap="round"/><path d="M-12 -2 L0 26 L-24 26 Z" transform="translate(12 0)" fill="${t}"/><circle cx="-30" cy="-18" r="9" fill="${t}"/><path d="M-36 30 L36 30" stroke="${t}" stroke-width="4" stroke-linecap="round"/>`,
  ferradura: t => `<path d="M-22 30 L-26 0 Q-26 -30 0 -30 Q26 -30 26 0 L22 30" fill="none" stroke="${t}" stroke-width="12" stroke-linecap="round"/>${[[-24,18],[-25,0],[-17,-20],[17,-20],[25,0],[24,18]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#F7F3E6"/>`).join("")}`,
  centuriao: t => `<path d="M-28 -18 Q0 -42 28 -18" fill="none" stroke="#8E1B1B" stroke-width="9" stroke-linecap="round"/><text y="26" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="52" fill="${t}">C</text>`,
  arco: t => `<path d="M-14 -32 Q24 0 -14 32" fill="none" stroke="${t}" stroke-width="5" stroke-linecap="round"/><path d="M-14 -32 L-14 32" stroke="${t}" stroke-width="1.5"/><path d="M-30 0 L30 0" stroke="${t}" stroke-width="3.5"/><path d="M30 0 L20 -7 L20 7 Z" fill="${t}"/><path d="M-30 0 L-36 -6 M-30 0 L-36 6 M-26 0 L-32 -6 M-26 0 L-32 6" stroke="${t}" stroke-width="2"/>`,
  spqr: t => `<path d="M0 -36 L0 34" stroke="${t}" stroke-width="4"/><path d="M-22 -26 L22 -26" stroke="${t}" stroke-width="4" stroke-linecap="round"/><path d="M-20 -24 L20 -24 L20 10 L0 18 L-20 10 Z" fill="#7A0E0E" stroke="${t}" stroke-width="2.5"/><text y="0" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="12" fill="#F1C40F">SPQR</text><circle cy="-38" r="4" fill="${t}"/>`,
  louro: t => { let f = ""; for (let i = 0; i < 7; i++) { const a = (100 + i * 22) * Math.PI / 180, x = Math.cos(a) * 27, y = Math.sin(a) * 27, rot = (100 + i * 22) + 90 - 25;
      f += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="8" ry="3.6" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/><ellipse cx="${(-x).toFixed(1)}" cy="${y.toFixed(1)}" rx="8" ry="3.6" transform="rotate(${(180 - rot).toFixed(0)} ${(-x).toFixed(1)} ${y.toFixed(1)})"/>`; }
    return `<path d="M-6 30 A27 27 0 0 1 -26 -10 M6 30 A27 27 0 0 0 26 -10" fill="none" stroke="${t}" stroke-width="2"/><g fill="${t}">${f}</g><text y="9" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="22" fill="${t}">42</text>`; },
  xii: t => `<text y="14" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="40" fill="${t}" letter-spacing="1">XII</text><path d="M-30 22 L30 22 M-30 -22 L30 -22" stroke="${t}" stroke-width="3"/>`,
  chama: t => `<path d="M0 -34 Q20 -10 14 10 Q24 2 22 -8 Q36 14 20 30 Q8 38 0 38 Q-8 38 -20 30 Q-36 14 -22 -8 Q-24 2 -14 10 Q-20 -10 0 -34 Z" fill="#C2410C" stroke="${t}" stroke-width="2.5"/><path d="M0 -6 Q10 8 6 20 Q2 28 0 28 Q-2 28 -6 20 Q-10 8 0 -6 Z" fill="#F1C40F"/>`,
  katana: t => `<circle cx="12" cy="-10" r="20" fill="#C8102E" opacity=".9"/><g transform="rotate(40)"><path d="M-2.5 -42 Q5 -24 4 14 L-3 14 Q-1 -22 -2.5 -42 Z" fill="${t}"/><path d="M-1 -38 Q3 -22 2.5 12" stroke="#F7F3E6" stroke-width="1" fill="none" opacity=".6"/><rect x="-9" y="14" width="18" height="4.5" rx="2" fill="${t}"/><rect x="-3.5" y="18.5" width="7" height="20" rx="2" fill="#111"/>${[22,27,32].map(y=>`<path d="M-3.5 ${y} L3.5 ${y+3} M3.5 ${y} L-3.5 ${y+3}" stroke="#E3B341" stroke-width="1"/>`).join("")}</g>`,
  lampada: t => `<path d="M-30 14 Q-26 4 -8 4 L18 4 Q30 4 34 -4 Q30 14 18 16 L-20 16 Q-28 16 -30 14 Z" fill="${t}"/><path d="M-6 4 Q0 -8 6 4" fill="${t}"/><path d="M34 -4 Q36 -10 40 -10" fill="none" stroke="${t}" stroke-width="3"/><path d="M-30 12 Q-40 8 -38 -2 Q-34 2 -28 6" fill="none" stroke="${t}" stroke-width="3"/><path d="M40 -12 Q34 -24 40 -36 Q46 -24 40 -12 Z" fill="#F1C40F"/><rect x="-12" y="16" width="24" height="6" rx="2" fill="${t}"/><rect x="-18" y="22" width="36" height="5" rx="2" fill="${t}"/>`,
};

// ---------- desenho da medalha ----------
export function svgMedalha(m, grau) {
  const met = METAL[metalDe(m, grau)];
  const uid = m.id + (grau ?? "");
  const W = 200, H = 300, cx = 100, cy = 196, R = 70;
  // fita em V (a ponta encosta na argola)
  const fy = (m.nivel === "maxima" ? cy - R - 22 : m.nivel === "rara" ? cy - R - 8 : cy - R) - 40;
  const total = m.fita.reduce((s, [, w]) => s + w, 0);
  let x = 40, faixas = "";
  for (const [cor, w] of m.fita) { const lw = 120 * w / total; faixas += `<rect x="${x.toFixed(2)}" y="0" width="${(lw + .4).toFixed(2)}" height="150" fill="${cor}"/>`; x += lw; }
  const fita = `<defs><clipPath id="v${uid}"><path d="M40 0 L160 0 L160 ${fy} L100 ${fy+28} L40 ${fy} Z"/></clipPath>
    <linearGradient id="fs${uid}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
    <pattern id="tr${uid}" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4 L4 0" stroke="#000" stroke-opacity=".12" stroke-width="1"/></pattern></defs>
    <g clip-path="url(#v${uid})">${faixas}<rect width="200" height="150" fill="url(#tr${uid})"/><rect x="40" width="120" height="150" fill="url(#fs${uid})"/></g>
    <path d="M40 0 L160 0 L160 ${fy} L100 ${fy+28} L40 ${fy} Z" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.5"/>`;
  // argola
  const topo = m.nivel === "maxima" ? cy - R - 22 : m.nivel === "rara" ? cy - R - 8 : cy - R;
  const argola = `<rect x="90" y="${topo - 12}" width="20" height="14" rx="5" fill="url(#mt${uid})" stroke="${met.c3}" stroke-width="1.5"/><rect x="95" y="${topo - 8}" width="10" height="6" rx="2" fill="#000" opacity=".35"/>`;
  // fundo por nível
  let base = "";
  if (m.nivel === "maxima") {
    const pts = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? R + 6 : R + 22; pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`); }
    base = `<polygon points="${pts.join(" ")}" fill="url(#mt${uid})" stroke="${met.c3}" stroke-width="2"/>`;
  } else if (m.nivel === "rara") {
    base = `<circle cx="${cx}" cy="${cy}" r="${R + 8}" fill="#E3B341" stroke="#9A6B12" stroke-width="2"/>${Array.from({ length: 36 }, (_, i) => { const a = i * Math.PI / 18; return `<circle cx="${(cx + Math.cos(a) * (R + 4)).toFixed(1)}" cy="${(cy + Math.sin(a) * (R + 4)).toFixed(1)}" r="1.6" fill="#FFF3B0"/>`; }).join("")}`;
  }
  // nome e lema em arco
  const arcoTopo = `M${cx - R + 12} ${cy} A${R - 12} ${R - 12} 0 0 1 ${cx + R - 12} ${cy}`;
  const arcoBase = `M${cx - R + 20} ${cy} A${R - 20} ${R - 20} 0 0 0 ${cx + R - 20} ${cy}`;
  const nomeTxt = m.nome.toUpperCase();
  const fsNome = nomeTxt.length > 16 ? 8.2 : nomeTxt.length > 11 ? 9.5 : 11;
  const fsLema = m.lema.length > 18 ? 6.6 : 8;
  const medalhao = `
    <defs>
      <radialGradient id="mt${uid}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${met.c1}"/><stop offset=".45" stop-color="${met.c2}"/><stop offset="1" stop-color="${met.c3}"/></radialGradient>
      <radialGradient id="mi${uid}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${met.c1}"/><stop offset=".7" stop-color="${met.c2}"/><stop offset="1" stop-color="${met.c3}"/></radialGradient>
      <path id="at${uid}" d="${arcoTopo}"/><path id="ab${uid}" d="${arcoBase}"/>
    </defs>
    ${base}
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#mt${uid})" stroke="${met.c3}" stroke-width="2.5"/>
    <circle cx="${cx}" cy="${cy}" r="${R - 4}" fill="none" stroke="${met.c1}" stroke-opacity=".7" stroke-width="1"/>
    <circle cx="${cx}" cy="${cy}" r="${R - 24}" fill="url(#mi${uid})" stroke="${met.c3}" stroke-width="1.5"/>
    <text font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${fsNome}" letter-spacing="1.2" fill="${met.tinta}" text-anchor="middle"><textPath href="#at${uid}" startOffset="50%">${nomeTxt}</textPath></text>
    <text font-family="Georgia,'Times New Roman',serif" font-size="${fsLema}" letter-spacing=".8" fill="${met.tinta}" text-anchor="middle" dy="${fsLema - 1}"><textPath href="#ab${uid}" startOffset="50%">${m.lema}</textPath></text>
    <circle cx="${cx - R + 16}" cy="${cy}" r="2" fill="${met.tinta}"/><circle cx="${cx + R - 16}" cy="${cy}" r="2" fill="${met.tinta}"/>
    <g transform="translate(${cx} ${cy}) scale(.95)">${E[m.emblema](met.tinta)}</g>
    <ellipse cx="${cx - 22}" cy="${cy - 40}" rx="26" ry="10" fill="#fff" opacity=".18" transform="rotate(-30 ${cx - 22} ${cy - 40})"/>`;
  const sombra = `<ellipse cx="${cx}" cy="${H - 12}" rx="58" ry="6" fill="#000" opacity=".25"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Medalha ${m.nome}">${sombra}${fita}${medalhao}${argola}</svg>`;
}

// ---------- gera arquivos ----------
if (import.meta.url === `file://${process.argv[1]}`) {
  const fs = await import("node:fs");
  const dir = new URL("./svg/", import.meta.url);
  fs.mkdirSync(dir, { recursive: true });
  const lista = [];
  for (const m of MEDALHAS) {
    const graus = m.graus ? [0, 1, 2] : [null];
    for (const g of graus) {
      const nome = m.id + (g === null ? "" : "-" + ["bronze", "prata", "ouro"][g]) + ".svg";
      fs.writeFileSync(new URL(nome, dir), svgMedalha(m, g ?? undefined));
      lista.push(nome);
    }
  }
  console.log(lista.length + " arquivos SVG");
}
