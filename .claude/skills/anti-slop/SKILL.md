---
name: anti-slop
description: Revisa uma página ou componente do site do Grêmio procurando sinais de UI "gerada por IA" (slogans vazios, excesso de cards, números repetidos, animações que escondem conteúdo, rolagem horizontal, dados inventados) e corrige os problemas. Use ao criar ou alterar qualquer página, componente, HTML ou CSS do site, antes de dar o trabalho como pronto, ou quando o usuário chamar /anti-slop.
---

# Revisão anti-slop

Revise a página (ou as páginas) que você criou ou alterou nesta tarefa. Se o usuário indicou outra página, revise essa.

## 1. Checklist

Passe por cada categoria. Para cada problema, anote: tag, local (arquivo + seção) e correção proposta.

### Texto
- O título principal diz o que a página oferece? Teste: troque "Grêmio" pelo nome de outra entidade. Se a frase continua verdadeira, ela é vazia.
- Há frases de efeito, slogans ou estruturas como "X pede um Y à altura", "construa algo com a gente", "que fazem diferença"?
- Há subtítulos que repetem o título ("O que entrou no ar, com a data")?

### Estrutura
- Mais de 2 grades de cards na página?
- Cards numerados (1, 2, 3, 4)?
- Cards com vários links que levam ao mesmo lugar? Basta um.
- O mesmo bloco de links foi repetido à mão em mais de uma seção? (a navegação dos arquivos de abas está ok)

### Visual
- Alguma cor, fonte, espaçamento ou arredondamento fora de `src/constants/theme.ts`?
- Sombra e animação de hover coerentes entre elementos do mesmo tipo?
- Indicadores decorativos que sugerem estado falso (bolinha ou cor sem significado)? Um estado real, vindo dos dados, está ok.
- Card com espaço vazio grande entre o texto e o botão?

### Animação
- Algum conteúdo começa invisível (opacity 0, fade-in, reveal ao rolar)? Ele deve estar visível ao carregar.

### Responsivo
- Rolagem horizontal em 375, 1024 ou 1440 px? (ver verificações abaixo)
- Texto ou botão cortado no cabeçalho?

### Repetição
- Algum número de destaque aparece em mais de uma seção da mesma página? (datas, horários e valores não contam)
- Alguma frase aparece mais de uma vez ("num só lugar")?

### Dados
- Horários, preços, números ou depoimentos sem fonte? Marque `[confirmar]`; nunca invente.
- Cada número diz o que conta e para quem?

## 2. Exemplos ruim → bom

| Ruim | Bom |
|---|---|
| "Viver de presente, consolidando o futuro." | Remover. |
| "A entidade dos alunos da Poli, de volta ao que ela pode ser." | "Bandejão, salas livres, provas resolvidas e contas abertas, em um só portal." |
| "Parcerias que fazem diferença" | "Parcerias com prazo e objetivo concretos" |
| "Mais de um século de história pede um Grêmio à altura." | "Fundado em 1903. Estes são os compromissos da atual gestão." |
| "Conheça o Grêmio e construa algo com a gente." | "Apoie a Semana de Recepção ou a Feira de Extensão." |
| "Uma programação dedicada às mulheres da Poli." | Dizer o que acontece: datas, atividades, para quem. |
| Faixa "1903 / 700+ / 900+ / 1000+" + os mesmos números nos cards | Cada número uma vez, na seção do projeto, com contexto. |
| Cards "1 Contas abertas", "2 Um portal…" | Sem números; verbo no infinitivo: "Contas abertas: publicar receitas e despesas. Mais informações" |
| "Ver o mapa", "Conhecer as tradições" em links que só levam à página | "Mais informações" (botões de ação mantêm o verbo) |
| Número de salas livres em destaque gigante | O número em texto normal, junto da lista de salas. |

Esses exemplos são padrões a evitar; não suponha que eles ainda estão no site.

## 3. Verificações concretas

1. Sirva o site localmente, em segundo plano (`npm run build:web` seguido de `node scripts/serve-pages.mjs`, que abre em `http://localhost:4173/Site_Gremio_FINAL/`; ou `npx expo start --web`), e abra a página. Não emule "reduzir movimento": isso desliga as animações e esconde o problema.
2. Rode `npm run test:web`. Ele confere, em 375, 1024 e 1440 px, se algum elemento passa da borda direita da tela (rolagem horizontal ou conteúdo cortado) e salva prints em `screenshots/web/`. Falha nessa checagem → `[bug]`. Olhe os prints. Para conferir à mão no console, use os elementos, e não o `document`, porque no React Native Web quem rola é um elemento interno:
   ```js
   [...document.querySelectorAll('#root *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1)
   ```
3. Recarregue a página e, antes de rolar, liste o que está invisível na tela:
   ```js
   [...document.querySelectorAll('#root *')].filter(e => getComputedStyle(e).opacity === '0' && e.getBoundingClientRect().top < innerHeight)
   ```
   Algo com texto nessa lista, ainda invisível após 1 s → `[bug]`.
4. Pegue o texto da página (`document.body.innerText`) e procure números e frases repetidos.

5. No celular (Expo Go), confira se algum texto ou botão fica cortado numa tela pequena.

Se não for possível abrir um navegador ou um celular, faça a revisão pelo código (componentes e estilos) e diga quais verificações ficaram sem rodar.

## 4. Saída

Liste os problemas assim:

```
[bug] index.html, cabeçalho — rolagem horizontal em 1024 px → esconder links extras abaixo de 1100 px
[IA] index.html, seção "Um Grêmio funcional" — cards numerados 1-4 → remover números
[UX] ...
[conteúdo] ...
```

Depois:
- **Corrija** os `[bug]` e `[IA]` no que esta tarefa criou ou alterou.
- Problemas que já existiam antes, ou em arquivos gerados (`dist/`, `ios/`, `android/`), vão para a lista do usuário, sem editar.
- **Liste para o usuário decidir** os `[UX]` e `[conteúdo]` (mudam o que a página diz ou faz).
- Se uma correção conflitar com um pedido explícito do usuário, siga o pedido e avise.
