// Formulário de demandas: monta um e-mail para o Grêmio e abre o app de e-mail de quem escreve.
// O site não envia nem guarda nada; a mensagem sai do endereço da pessoa, então não é anônima.

// E-mail do Grêmio para demandas. Enquanto for null, a tela mostra o marcador
// [A PREENCHER: e-mail do Grêmio para demandas] e o botão copia a mensagem em vez de abrir o e-mail.
// Nunca use aqui o e-mail de uma chapa nem o de uma pessoa.
export const demandsEmail: string | null = null;

// Limite do texto: um endereço mailto: muito longo é cortado ou recusado por alguns apps de e-mail
// e navegadores. Com 1500 caracteres, mesmo com acentos codificados, o endereço fica abaixo de
// uns 15 mil caracteres.
export const maxTextLength = 1500;

export const demandKinds = ['Proposta', 'Demanda', 'Denúncia'] as const;
export type DemandKind = (typeof demandKinds)[number];

export const demandTopics = [
  'Vida acadêmica',
  'Estrutura e espaços do campus',
  'Eventos e cultura',
  'Esportes',
  'Serviços do Grêmio',
  'Representação discente',
  'Outro assunto',
] as const;
export type DemandTopic = (typeof demandTopics)[number];

export type Demand = { kind: DemandKind; topic: DemandTopic; title: string; text: string };

// O que falta preencher, na ordem do formulário. Vazio: pode abrir o e-mail.
export function missingFields(
  demand: Omit<Demand, 'topic'> & { topic: DemandTopic | null },
): ('topic' | 'title' | 'text')[] {
  const missing: ('topic' | 'title' | 'text')[] = [];
  if (!demand.topic) missing.push('topic');
  if (!demand.title.trim()) missing.push('title');
  if (!demand.text.trim()) missing.push('text');
  return missing;
}

// Assunto: "[Demanda] Esportes: título".
const subjectOf = (demand: Demand) => `[${demand.kind}] ${demand.topic}: ${demand.title.trim()}`;

const bodyOf = (demand: Demand) =>
  [
    `Tipo: ${demand.kind}`,
    `Assunto: ${demand.topic}`,
    '',
    demand.text.trim().slice(0, maxTextLength),
    '',
    'Enviado pelo formulário de demandas do site do Grêmio Politécnico.',
  ].join('\n');

// A mensagem inteira em texto, para copiar.
export const demandText = (demand: Demand) => `${subjectOf(demand)}\n\n${bodyOf(demand)}`;

// Endereço mailto: com assunto e corpo prontos.
export function demandMailto(email: string, demand: Demand): string {
  return `mailto:${email}?subject=${encodeURIComponent(subjectOf(demand))}&body=${encodeURIComponent(bodyOf(demand))}`;
}
