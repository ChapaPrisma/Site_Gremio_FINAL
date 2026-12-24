# Skills e plugins aprovados

Uma skill ou plugin de agente de IA roda com acesso ao projeto: lê arquivos, executa comandos e pode mandar dados para fora. Uma instrução escondida, num comentário HTML por exemplo, basta para o agente ler o `.env` e enviar uma chave para alguém. Por isso, neste projeto só se usa o que está **aprovado** nesta lista.

A regra vem do onboarding da Diretoria de Tech, que serve de referência para o projeto.

## Lista

| Nome | Para quê | Origem | Situação | Quem leu e quando |
|---|---|---|---|---|
| anti-slop | Revisa uma página contra as regras de UI e texto do CLAUDE.md | Escrita para o projeto, em [.claude/skills/anti-slop/](../.claude/skills/anti-slop/SKILL.md) (PR #5, adaptada no #10). [Como instalar](design/anti-slop.md) | **Aprovada** | Escrita por brunescot (PR #5); relida na adaptação do PR #10, em 2026-12-18 |
| impeccable | Guia e revisa o desenho de uma tela: crítica, auditoria de contraste e acessibilidade, detector de vícios de IA | [pbakaus/impeccable](https://github.com/pbakaus/impeccable), licença Apache-2.0, versão 4.13.20 (commit `d2467a4`). Instalada na conta de quem usa, não no repositório; os hooks dela **não** são instalados | **Aprovada** (uso pedido pelo usuário) | Claude, em 2026-12-24: instruções e scripts. O motor é um programa baixado da release oficial, conferido só pela soma de verificação; o código dele não foi lido |
| frontend-design | Orienta tipografia, paleta e layout para fugir do visual de template | Anthropic, oficial ([anthropics/skills](https://github.com/anthropics/skills)) | **Aprovada** (uso pedido pelo usuário) | Claude, em 2026-12-24: só instruções, sem scripts. Ela pede "risco estético"; aqui, a identidade da Minerva e as regras anti-slop vêm antes |
| gsap-plugins e gsap-scrolltrigger | Referência do GSAP para animar a rolagem na web ([decisão 0014](decisoes/0014-movimento-com-gsap.md)) | GreenSock, oficial. Instaladas na conta de quem usa, não no repositório | **Aprovada** (uso pedido pelo usuário) | Claude, em 2026-12-24: só instruções, sem scripts. As outras skills `gsap-*` não foram lidas |
| Supabase agent skills | Boas práticas e cuidados de segurança do Supabase | Supabase, oficial ([supabase/agent-skills](https://github.com/supabase/agent-skills)) | Em avaliação | Falta ler |

**Em avaliação** quer dizer que ninguém leu a skill inteira ainda: não use em trabalho do projeto até ela passar para **Aprovada**.

## Como aprovar uma skill ou plugin

1. **Origem.** Prefira repositório oficial ou público, com histórico. Arquivo vindo por DM ou por "comenta X para receber" não entra.
2. **Leia tudo:** o `SKILL.md`, os scripts, os hooks e os comentários HTML. Procure se ela:
   - lê `.env`, chaves ou tokens;
   - manda dados para fora (`curl`, `fetch`, webhooks, outro provedor de IA);
   - roda comandos na instalação;
   - pede para desligar checagens ou permissões.
3. **Registre** nesta tabela, num PR: a origem com link (e a versão ou o commit), para que serve, quem leu e a data.
4. **Ao atualizar**, leia o que mudou antes de usar a versão nova.
5. **Se uma chave vazar**, revogue ou troque a chave na hora e remova a skill.

## Fora da lista de propósito

- **Provedores de IA não aprovados** (como os "tokens grátis" do OmniRoute): o código e os dados do Grêmio passariam por eles.
- **Engenharia reversa de produtos de terceiros** (REA, RES): risco legal e de termos de uso.
- **Bibliotecas de interface só para web** (shadcn/ui, Magic UI, Lenis) não são skills, mas aparecem nas mesmas listas. Elas não rodam no app, que é React Native ([decisão 0006](decisoes/0006-stack.md)). A exceção é o GSAP, só na web e sem fazer falta no app ([decisão 0014](decisoes/0014-movimento-com-gsap.md)).
