// Patch notes do Sistema GIP, uma entrada por dia de atualização.
export const SITE = "https://sistema-gip.web.app";
export const NOTAS = [
  { data: "17/12/2026", titulo: "🚀 Lançamento do Sistema GIP", cor: 0x1252C5, secoes: [
    ["🔐 Acesso", ["Login pelo **ID (passaporte)**.", "Senha esquecida? O Comando reseta."]],
    ["📝 Recrutamento", [
      "Avaliação **guiada** ou **direta**.",
      "Campo de sexo do conscrito, roupa de conscrito antes da prova e checklist final (Discord + uniforme de recruta).",
      "Relatório pronto para o Discord, com imagem.",
      "Histórico, estatísticas e editor de questões."]],
    ["👥 Quadro de Efetivo", ["Unidades GIP, CORE, COT e outras, com exceções autorizadas."]],
    ["🎓 Academia", [
      "Cursos por patente e contas para os militares.",
      "Provas com banco de questões, cronômetro, correção automática e **certificado**."]],
  ]},
  { data: "18/12/2026", titulo: "🎓 Academia turbinada", cor: 0x0066FF, secoes: [
    ["🎬 Vídeo-aulas", [
      "Vídeos e áudios tocando dentro do sistema (upload, YouTube e Drive).",
      "Player 16:9 com miniaturas e duração.",
      "**5 vídeo-aulas do CFO** disponíveis.",
      "Botão de tela cheia no visualizador."]],
    ["📚 Estudo", [
      "**Trilha de estudo** e **simulados**.",
      "Selo de curso concluído.",
      "Validação pública de certificado: qualquer um confere se é verdadeiro."]],
    ["🧪 Provas", [
      "Modo teste para Comando, Sub Comando e Supervisor.",
      "Espera após reprovação e estatísticas das provas.",
      "Avisos no Discord."]],
    ["📝 Recrutamento", ["O relatório agora sai **direto no canal do Discord** (texto + cartão), com opção de reenviar."]],
  ]},
  { data: "19/12/2026", titulo: "🧠 Prova CFO v2 e Sala de aula ao vivo", cor: 0x7C4DFF, secoes: [
    ["🧠 Prova CFO v2", [
      "Banco de questões revisado, com explicações.",
      "Sorteio por assunto: cada prova é diferente.",
      "O aluno revê os próprios erros depois da correção.",
      "A GIP vê os detalhes de cada prova (tempo por questão, trocas de resposta e saídas da tela)."]],
    ["📡 Sala de aula ao vivo", [
      "Transmissão de tela do instrutor, voz opcional e chat.",
      "Presença automática e histórico das aulas."]],
    ["🔧 Correções", [
      "Aprovações de prova que travavam foram corrigidas.",
      "Provas sem nota aparecem em Resultados, com busca.",
      "Correção automática ao abrir o sistema."]],
  ]},
  { data: "20/12/2026", titulo: "🛡️ Blacklist e Saúde do sistema", cor: 0xE5484D, secoes: [
    ["⛔ Blacklist", ["IDs na blacklist ficam **impedidos de fazer o recrutamento**, com trava na tela e no banco."]],
    ["🩺 Saúde do sistema", [
      "Painel para o Comando com uso do sistema, alertas e erros dos usuários.",
      "Versão atual sempre visível."]],
  ]},
  { data: "21/12/2026", titulo: "🏆 Ranking, anticola e agenda de provas", cor: 0xE5A524, secoes: [
    ["🏆 Ranking", ["Melhores alunos da prova: **mais acertos**, desempate pelo **menor tempo**."]],
    ["🚫 Anticola", [
      "A prova some ao sair da tela.",
      "Cópia bloqueada e marca d'água.",
      "Na **3ª saída** a prova é enviada sozinha.",
      "Provas suspeitas ganham o alerta ⚠️ **Revisar**, e a GIP pode **anular** a prova."]],
    ["📅 Solicitações", [
      "**Reagendar** prova aprovada ou com horário perdido.",
      "**Agendar prova manualmente** para um oficial.",
      "**Histórico de provas** com nota, filtro, resumo por oficial e exportação em CSV."]],
  ]},
  { data: "22/12/2026", titulo: "💾 Backup e Divisões Táticas", cor: 0x1FB86A, secoes: [
    ["💾 Backup completo", ["Backup de todo o sistema em **um clique**, com restauração."]],
    ["🦍 Divisões Táticas", [
      "Nova página de inscrição para as divisões.",
      "**COT aberta**, com foco em ações pequenas. CORE em breve.",
      "Cada divisão recebe as inscrições no próprio canal do Discord, e a GIP analisa pelo sistema."]],
  ]},
  { data: "23/12/2026", titulo: "🎨 Divisões com visual novo", cor: 0x1FB86A, secoes: [
    ["🎨 Visual tático", [
      "Fundo e logo animada.",
      "**Alistamento em 4 passos**, com prévia do vídeo de HL.",
      "Linha do tempo para acompanhar a sua inscrição."]],
    ["💬 Discord", [
      "Mensagem de inscrição legível no celular, com prévia do clipe.",
      "Aviso automático de aprovação ou recusa."]],
  ]},
  { data: "25/12/2026", titulo: "📵 Prova à prova de print", cor: 0xE5484D, secoes: [
    ["🖥️ Ambiente da prova", [
      "Prova só no **PC**, em navegador atualizado.",
      "Modo de compatibilidade e celular bloqueados.",
      "**Tela cheia obrigatória**: sair dela conta como saída."]],
    ["🙈 Contra print", [
      "O texto só fica nítido onde está o mouse.",
      "Teclas e atalhos de captura escondem a prova na hora e ficam registrados."]],
    ["🔎 Rastreio", [
      "Marca d'água com **nome, ID, código da prova e hora**.",
      "Toda prova é embaralhada de um jeito único: qualquer print vazado é rastreado até a prova de origem."]],
    ["⚠️ Lembrete", ["**Vazamento de prova = prova anulada + blacklist.**"]],
  ]},
  { data: "27/12/2026", titulo: "🔜 Em breve: Recomendação GIP", cor: 0x5865F2, secoes: [
    ["🤝 Recrutamento das divisões", [
      "**COT e CORE passam a recrutar somente por recomendação da GIP.**",
      "A GIP indica, e o comando da divisão aprova, recusa ou integra."]],
    ["🔑 Login com Discord", [
      "Novo painel com acesso **só pelo Discord**, sem senha.",
      "As permissões vêm dos seus cargos no servidor."]],
    ["📣 Status", ["Painel pronto, em configuração. Aviso aqui quando abrir."]],
  ]},
];

export function embed(n, i, total) {
  return {
    title: `${n.titulo}`,
    url: SITE,
    color: n.cor,
    description: n.secoes.map(([t, itens]) => `### ${t}\n` + itens.map(x => "• " + x).join("\n")).join("\n"),
    footer: { text: `Patch notes ${i + 1}/${total} · Sistema GIP · ${n.data}` },
  };
}
