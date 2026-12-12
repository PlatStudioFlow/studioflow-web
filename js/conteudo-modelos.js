// ============================================================
// STUDIO REINO — Gerador de ideias de conteúdo (sem IA)
// Monta sugestões a partir de modelos prontos, usando os dados do
// trabalho (tipo de evento, cliente e local). Funciona na hora,
// sem custo e sem internet além do próprio sistema.
// É usado quando a função de IA (gerar-conteudo) não está ligada.
// ============================================================

function sortear(lista, qtd) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, qtd);
}

function primeiroNome(nome) { return String(nome || '').trim().split(/\s+/)[0] || 'o cliente'; }

function preencher(txt, v) {
  return txt
    .replace(/Um\(a\)/g, v.um.replace(/^./, c => c.toUpperCase())).replace(/um\(a\)/g, v.um).replace(/o\(a\)/g, v.art).replace(/cheio\(a\)/g, v.cheio)
    .replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '')
    // contrações do português: "de o" → "do", "em a" → "na"...
    .replace(/\bde (o|a|os|as)\b/g, 'd$1').replace(/\bem (o|a|os|as)\b/g, (_, a) => 'n' + a)
    .replace(/(^|[.!?]\s+)([a-zà-ú])/g, (_, a, c) => a + c.toUpperCase());
}

// "a festa", "a formatura"... e "o aniversário", "o casamento"...
const FEMININOS = /^(festa|formatura|confraterniza|inaugura|palestra|cerim|sess|comemora|reuni|celebra|apresenta|missa|feira)/i;

const MODELOS = {
  'Reels': [
    'Antes e depois: a decoração vazia e o momento em que tudo ganha vida em {evento}.',
    'Os 15 segundos mais emocionantes de {evento}, com uma música que combine com o clima da festa.',
    'Transições rápidas entre os detalhes (mesa, flores, convidados) e o momento principal de {evento}.',
    '"Um dia na vida do fotógrafo": da preparação do equipamento até a entrega de {evento}.',
    'Câmera lenta nos sorrisos e abraços de {evento}, terminando com a foto final.',
    'Reação de {cliente} vendo as primeiras fotos pela primeira vez (grave a tela ou o rosto, com autorização).',
    'Ponto de vista da câmera: o que eu vejo pelo visor durante {evento}.',
  ],
  'Stories': [
    'Bastidor ao vivo da montagem do equipamento antes de {evento}.',
    'Enquete: "Qual foto de {evento} vocês preferem? A ou B?"',
    'Prévia de uma foto de {evento} com o adesivo "galeria chegando em breve".',
    'Caixinha de perguntas: "O que você quer saber sobre a cobertura de um(a) {tipo}?"',
    'Contagem regressiva para a entrega das fotos de {evento}.',
    'Repost do story de {cliente} marcando o seu perfil, com agradecimento.',
  ],
  'Carrossel': [
    '5 momentos que não podem faltar na cobertura de um(a) {tipo} (use fotos de {evento}).',
    'Do detalhe ao todo: 8 fotos de {evento} contando a história em sequência.',
    '"Como foi {evento}" — capa forte, 6 fotos e uma última tela com convite para orçamento.',
    'Erros que fazem você perder fotos lindas no seu {tipo} (e como evitar).',
    'Checklist para o seu {tipo}: o que conversar com o fotógrafo antes do dia.',
  ],
  'Legenda': [
    'Tem dia que a gente não esquece. {evento} foi um desses. Obrigado, {cliente}, pela confiança! 📸',
    'Cada detalhe de {evento} foi pensado com carinho, e eu tive a honra de registrar tudo.',
    'Fotografia é sobre guardar o que passa rápido demais. {evento}, {local}. 🤍',
    'Quando a família se reúne, a foto ganha outro valor. Registros de {evento}.',
    'Emoção de verdade não se ensaia. Algumas das minhas favoritas de {evento}.',
  ],
  'Título': [
    '{evento}: os momentos que ficaram',
    'Um(a) {tipo} cheio(a) de história',
    'Os bastidores de {evento}',
    'Isso é o que eu entrego em um(a) {tipo}',
    'O dia de {cliente}, em fotos',
  ],
  'CTA': [
    'Vai ter um(a) {tipo}? Me chama no WhatsApp e garanta sua data.',
    'Salve este post para mostrar ao seu fotógrafo o que você quer no seu evento.',
    'Comente "QUERO" que eu te mando os valores de cobertura.',
    'Marque alguém que está planejando um(a) {tipo} 👇',
    'Agenda de {mes} abrindo: as datas são poucas, chama no direct.',
  ],
  'Bastidores': [
    'Mostre o equipamento que você levou para {evento} e por que escolheu cada um.',
    'Vídeo da equipe chegando e montando tudo antes de {evento} começar.',
    'O que acontece depois do evento: seleção e edição das fotos de {evento}.',
    'Erro de gravação engraçado ou momento descontraído durante {evento}.',
    'Como eu dirijo poses naturais (exemplo real de {evento}).',
  ],
  'Depoimento': [
    'Peça para {cliente} gravar 20 segundos contando como foi receber as fotos.',
    'Print da mensagem de {cliente} sobre as fotos de {evento} (com autorização).',
    'Antes de contratar x depois de receber: o que {cliente} esperava e o que recebeu.',
    'Pergunte a {cliente}: "Qual foto de {evento} você vai imprimir primeiro?"',
  ],
  'Anúncio': [
    'Anúncio com as 3 melhores fotos de {evento} e o texto "Cobertura de {tipo} em {regiao}".',
    'Vídeo curto de {evento} + chamada "Datas de {mes} disponíveis".',
    'Carrossel patrocinado: "O que está incluso na cobertura de um(a) {tipo}".',
    'Público: pessoas em {regiao} interessadas em festas e eventos, com foto de {evento}.',
  ],
  'Sequência de Stories': [
    '1) Foto de {evento} → 2) "Você também quer registros assim?" → 3) Enquete sim/não → 4) Link do WhatsApp.',
    '1) Bastidor da chegada → 2) Detalhes da decoração → 3) Momento principal → 4) "Fotos em breve!"',
    '1) Pergunta "Já tem fotógrafo para o seu {tipo}?" → 2) 3 fotos de {evento} → 3) Valores por mensagem.',
    '1) "Como funciona a entrega?" → 2) Prazo e formato → 3) Prévia de {evento} → 4) Caixinha de dúvidas.',
  ],
};

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

function variaveis(job) {
  const tipo = (job.tipo_trabalho || 'evento').trim();
  const cliente = primeiroNome(job.clients?.nome);
  const proximo = new Date(); proximo.setMonth(proximo.getMonth() + 1);
  const fem = FEMININOS.test(tipo);
  const art = fem ? 'a' : 'o';
  // se o tipo já cita alguém ("Aniversário de 1 ano da Alice"), não repete o nome do cliente
  const jaTemNome = /\b(d[aoe]s?)\s+[A-ZÀ-Ú]/.test(tipo);
  return {
    art, um: fem ? 'uma' : 'um', cheio: fem ? 'cheia' : 'cheio',
    // tipo sem o nome da pessoa: "Aniversário de 1 ano da Alice" → "aniversário de 1 ano"
    tipo: (tipo.replace(/\s+d[aoe]s?\s+[A-ZÀ-Ú].*$/, '') || tipo).replace(/^./, c => c.toLowerCase()),
    evento: `${art} ${tipo.charAt(0).toLowerCase() + tipo.slice(1)}${jaTemNome ? '' : ' de ' + cliente}`,
    cliente,
    local: job.local ? String(job.local).split(/[,-]/)[0].trim() : 'Volta Redonda',
    regiao: 'Volta Redonda e região',
    mes: MESES[proximo.getMonth()],
  };
}

export function gerarSugestoes(job) {
  const v = variaveis(job);
  const out = {};
  for (const [tipo, lista] of Object.entries(MODELOS)) {
    out[tipo] = sortear(lista, 3).map(t => preencher(t, v));
  }
  return { sugestoes: out };
}

// 30 dias: alterna formatos para o perfil não ficar repetitivo
const ROTEIRO_30 = ['Reels', 'Stories', 'Carrossel', 'Bastidores', 'Reels', 'Sequência de Stories', 'Depoimento',
                    'Reels', 'Carrossel', 'Stories', 'Bastidores', 'Reels', 'CTA', 'Anúncio'];

export function gerar30Dias(job) {
  const v = variaveis(job);
  const usados = {};
  const dias = [];
  for (let i = 0; i < 30; i++) {
    const tipo = ROTEIRO_30[i % ROTEIRO_30.length];
    const lista = MODELOS[tipo];
    usados[tipo] = usados[tipo] || sortear(lista, lista.length);
    const modelo = usados[tipo].shift() || lista[Math.floor(Math.random() * lista.length)];
    dias.push({ tipo, idea: preencher(modelo, v) });
  }
  return { dias };
}
