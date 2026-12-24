// O que o site diz sobre o Grêmio nas telas desenhadas (Início e O Grêmio), num lugar só. Tudo veio do
// site antigo e ainda precisa ser confirmado pela diretoria: por isso as telas mostram [A CONFERIR].
// Os textos longos ficam em public.pages.

export type Deed = { value: number; plus?: boolean; label: string; name: string };

// O que o Grêmio já faz, com o tamanho de cada coisa.
export const deeds = {
  school: {
    value: 1000,
    plus: true,
    label: 'estudantes de escolas públicas já receberam uma visita de politécnicos',
    name: 'Poli Vai à Escola',
  },
  languages: {
    value: 900,
    plus: true,
    label: 'auxílios para quem não podia pagar um curso de idiomas',
    name: 'Auxílio para idiomas',
  },
  classes: {
    value: 700,
    plus: true,
    label: 'alunos por ano nas aulas de reforço antes das provas',
    name: 'Aulas de reforço',
  },
  girls: {
    value: 75,
    label: 'alunas do ensino médio passaram o dia nos laboratórios da Poli em 2025',
    name: 'Meninas na Poli',
  },
} satisfies Record<string, Deed>;

export type Commitment = { sign: string; text: string };

// O que o Grêmio quer fazer. Cada promessa aponta para onde dá para cobrar.
export const commitments = [
  {
    sign: 'Contas abertas',
    text: 'Cada receita e cada despesa publicadas, com o saldo à vista de todos.',
    href: '/union/transparency',
    link: 'Ver a Transparência',
  },
  {
    sign: 'Tudo num lugar só',
    text: 'Bandejão, salas, circulares, datas e demandas neste site.',
    href: '/guide',
    link: 'Abrir a área do aluno',
  },
  {
    sign: 'Parceria com prazo',
    text: 'Projetos com grupos e empresas, cada um com objetivo e data para terminar.',
    href: '/union/projects',
    link: 'Ver as parcerias em andamento',
  },
  {
    sign: 'Voz e voto',
    text: 'Representantes dos alunos nas comissões que decidem os cursos.',
    href: '/union/representacao',
    link: 'Como funciona',
  },
] as const;

export type Milestone = { year: string; text: string };

export const milestones: Milestone[] = [
  { year: '1903', text: 'Estudantes da Escola Politécnica fundam o Grêmio.' },
  { year: '1944', text: 'Politécnicos criam o jornal O Politécnico.' },
  { year: '1989', text: 'Acontece a primeira Semana de Arte da Poli, a SAPO.' },
  { year: '2023', text: 'O Poli Vai à Escola faz as primeiras visitas a escolas públicas.' },
  { year: '2027', text: 'Este site recebe os calouros na Semana de Recepção.' },
];
