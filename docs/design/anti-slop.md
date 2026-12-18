# Skill anti-slop

A skill `anti-slop` revisa uma página procurando sinais de interface "gerada por IA" (slogans vazios, excesso de cards, números repetidos, animações que escondem conteúdo, rolagem horizontal, dados inventados) e corrige o que encontrar.

Ela funciona **em conjunto** com a seção "Regras de UI e texto (anti slop)" do [CLAUDE.md](../../CLAUDE.md):

- **As regras do CLAUDE.md** valem enquanto o agente escreve a página.
- **A skill** é a revisão no fim: antes de dar uma página como pronta, rode `/anti-slop` e corrija os itens `[bug]` e `[IA]` que ela apontar.

Uma sem a outra não basta. Sem as regras, o agente gera os problemas e a skill só os pega depois. Sem a skill, ninguém confere se as regras foram seguidas.

## Instalar

### Claude Code, dentro do repositório (o caso normal)

A skill já faz parte do repositório, em [.claude/skills/anti-slop/SKILL.md](../../.claude/skills/anti-slop/SKILL.md). O Claude Code carrega sozinho as skills dessa pasta quando é aberto na raiz do projeto.

1. Clone o repositório e abra o Claude Code na pasta raiz dele (a que tem o `CLAUDE.md`).
2. Confira se a skill aparece: digite `/` e procure `anti-slop` na lista.
3. Para usar, peça "rode o anti-slop nesta página" ou digite `/anti-slop`.

Não é preciso copiar nada. Quando a skill mudar no repositório, basta atualizar o clone (`git pull`).

### Claude Code, em outros projetos

Para ter a skill fora deste repositório, copie a pasta `.claude/skills/anti-slop/` para `~/.claude/skills/anti-slop/` (no Windows, `C:\Users\<você>\.claude\skills\anti-slop\`). Essa cópia não se atualiza sozinha.

### Claude no navegador ou no app (claude.ai)

1. Compacte a pasta `anti-slop` (com o `SKILL.md` dentro) num arquivo `.zip`.
2. Nas configurações do Claude, na área de skills, envie o `.zip`.

Nesse caso o Claude não lê o CLAUDE.md do repositório. Cole a seção "Regras de UI e texto (anti slop)" na conversa, ou no projeto do claude.ai, para que as duas partes funcionem juntas.

### Outras ferramentas de IA

Ferramentas que não leem skills do Claude podem usar o mesmo conteúdo: inclua o `SKILL.md` e a seção de regras do CLAUDE.md nas instruções do projeto ou na conversa, e peça a revisão no fim.

## Limitação atual

As regras e a skill foram escritas a partir do site antigo e citam caminhos dele (`assets/css/tokens.css`, `assets/js/ramificacoes.js`, `python -m http.server`). Este site começou do zero ([decisão 0001](../decisoes/0001-comecar-do-zero.md)), então esses caminhos ainda não existem. Vale o princípio de cada regra; os caminhos serão ajustados quando a tecnologia for definida.
