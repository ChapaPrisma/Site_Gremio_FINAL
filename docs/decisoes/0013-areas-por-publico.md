# 0013. O site por público: Início do Grêmio, área do aluno e área do Grêmio

- **Data:** 2026-12-24
- **Situação:** Em vigor
- **Decidido por:** separar a parte do aluno da parte do Grêmio, mostrar quem o Grêmio é, atrair parcerias e reservar um lugar para os ex-alunos, humano. As rotas, os nomes das áreas e guardar os fatos das telas desenhadas no repositório foram escolha do Claude.

## Contexto

O Início e o Guia eram listas de ferramentas. O usuário apontou que o site é **do Grêmio para os alunos**: precisa dizer quem somos e o que queremos fazer, atrair parcerias e deixar claro o que é de cada público, com tudo o que o aluno usa a um toque.

## Decisão

| Rota | Área | Para quem |
|---|---|---|
| `/` | Início: quem é o Grêmio, o que faz, o que quer fazer e uma porta para cada público | Todo mundo |
| `/guide` e o que está dentro | Área do aluno (aba **Aluno**), com o Prédio: cada cômodo é uma ferramenta | Aluno e ingressante |
| `/union` e o que está dentro | O Grêmio: história, projetos, serviços, Transparência, Loja | Quem quer conhecer ou cobrar o Grêmio |
| `/union/partners` | Parcerias e vagas de estágio | Empresas, instituições e grupos |
| `/union/alumni` | Ex-alunos, com o azulejo de cada turma | Quem já se formou |

- As páginas que saíram do Guia (`/guide/gremio`, `/guide/contato`, `/guide/transparency` e outras) têm redirecionamento ou só existiam nesta branch.
- Os números, compromissos e datas históricas das telas desenhadas ficam num arquivo só, [src/lib/union.ts](../../src/lib/union.ts), porque cada um tem desenho próprio. Os textos corridos continuam em `public.pages` ([decisão 0008](0008-conteudo-no-banco.md)).
- A lista de tudo o que o site tem está em [src/lib/tools.ts](../../src/lib/tools.ts); a Busca, o rodapé e os testes leem dela.

## Consequências

- Mudar um número do Início exige um PR. Se a diretoria quiser mudar isso pelo site, `union.ts` vira uma tabela.
- São cinco abas no celular. O Fuja, quando voltar, entra no lugar de uma delas ou como cômodo do Prédio.
- Se a rede de ex-alunos sair do papel, ela cresce dentro de `/union/alumni`, com login ([decisão 0004](0004-modelo-de-acesso.md)).
