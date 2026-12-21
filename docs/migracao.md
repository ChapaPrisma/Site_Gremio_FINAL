# Migração do site antigo

Esta página só existe na branch `feat/migracao-site-antigo`. Nela, o site antigo (`ChapaPrisma/Site_gremio_poli`, branch `tabela-e-notificacao-para-sbb`, a mais recente) é **base** do site novo, e não só consulta. Isso contradiz de propósito a [decisão 0001](decisoes/0001-comecar-do-zero.md) e a regra do CLAUDE.md que proíbe usar o site antigo como referência *(decidido por humano, 2026-12-20)*. A 0001 só muda se esta branch virar a principal; aí atualizamos a 0001, o CLAUDE.md e esta página.

## Como migrar

Cada funcionalidade é um PR com base nesta branch, não na `main`. Os PRs pequenos seguem valendo.

O que vem do site antigo e como:

- **Lógica e dados:** reaproveitados e reescritos na stack atual (Expo, Supabase, `src/lib/`), seguindo os [princípios do app](app.md#princípios-para-toda-implementação). Antes de portar, a pergunta de sempre: existe um jeito tão bom quanto e mais simples?
- **Textos:** reaproveitados como rascunho. Fatos sobre o Grêmio (nomes, cargos, valores, datas, contatos, a dívida) vêm do tempo em que o site era a proposta da chapa e entram com o marcador visível `[A CONFERIR: ...]`, até alguém confirmar.
- **Visual:** não é copiado. A identidade visual continua aberta; as telas seguem as regras de UI e texto do CLAUDE.md e passam pela skill anti-slop.
- **Dados pessoais:** não entram no repositório (nomes em créditos, fotos de turma, e-mails).
- **Backend antigo:** os SQL de `ferramentas/supabase/` e as automações do GitHub Actions servem de referência. Tabelas e permissões são refeitas como migrações deste projeto, com as permissões checadas no servidor ([decisão 0004](decisoes/0004-modelo-de-acesso.md)).

## Mapa

Situação: **feito** (já existe no site novo), **na fila** (com ordem) ou **depois do login** (exige login e papéis por entidade, que ainda não existem).

| Site antigo | O que faz | No site novo | Situação |
|---|---|---|---|
| `aluno/fuja-do-nabo/` (+ 24 páginas de matéria) | Provas antigas resolvidas, blocos, simulados e guias, por matéria | Fujas | **Feito** (#31): catálogo no banco, lista de matérias e página de cada uma. Ficaram de fora o Raio-X, o banco de questões e o simulado com cronômetro |
| Agenda, no topo de `aluno/` | Datas por trilha (calendário da USP, provas, Atlética, processos seletivos, CAs, palestras), grade do mês e lista, filtro, avisos e `.ics` | Calendário | **Feito** (#30): datas do Calendário Escolar 2027 da USP, lista, mês, filtro e `.ics`. Faltam as outras trilhas (sem fonte); avisos ficam para Notificações |
| `aluno/bandejoes/` | Cardápio, horários, preço e caminho até cada bandejão | Cardápio | **Feito** (#20 e #29): horários, preço e caminho a pé estão na página Bandejões do Guia, com `[A CONFERIR]` |
| `aluno/bixo/`, `aluno/tradicoes/**`, `aluno/extensoes/`, `aluno/minerva/`, `aluno/cursos/**` | Textos para o ingressante, tradições, extensão, Minerva e cada curso | Páginas de conteúdo (Guia) | **Feito** (#29), numa migração ainda não aplicada: entra quando esta branch virar a principal |
| `aluno/circulares/` + função `onibus` | Circulares, paradas no mapa e posição dos ônibus | Ônibus ao vivo | **4.** Confirmar a fonte dos dados em tempo real |
| `aluno/salas/` + automação `salas` | Salas livres por prédio, onde é a aula, grade com salas (USPolis) | Situação das salas | **5.** Depende da diretoria (USPolis confiável) |
| `aluno/jornal/` | Jornal O Politécnico | Página de conteúdo | **Feito** (#28), numa migração ainda não aplicada |
| `aluno/meu-amor/` | Recepção, festas, viagens, esportes, cultura e mural de memórias | Páginas de conteúdo; o mural depois do login | **Feito** (#28): textos em Festas, esportes e cultura, numa migração ainda não aplicada. Mural depois do login |
| `index.html`, `projetos/` (apoio, cultura, social), `parcerias/`, `representacao/`, `servicos/`, `colaboradores/` | Páginas institucionais do Grêmio | Páginas de conteúdo e Conexão com empresas | **Feito** (#28): O Grêmio (projetos, serviços, representação, jornal), Conexão com empresas e Contato, numa migração ainda não aplicada. `colaboradores/` não migrou (nomes de pessoas) |
| `aluno/demandas/disciplinas/` + automações `jupiter`, `turmas`, `ementas-analise` | Onde cada disciplina é dada e o que mais se reclama delas | Mapa das disciplinas (novo no escopo) | Depois do login (para comentar); a parte de leitura pode vir antes |
| `aluno/demandas/` (mapa de problemas) | Demandas e problemas do campus no mapa, com apoios | Mapa de problemas | Depois do login |
| `transparencia/` + `contas.sql` | Receitas, despesas, saldo e dívida | Transparência de contas | Depois do login (quem lança é a diretoria) |
| `loja/` + `loja.sql` | Loja e vendas publicadas na Transparência | Loja | Depois do login e do pagamento |
| `politecnico/` + `politecnico.sql` | Rede de ex-alunos e fotos de turma | Ex-alunos (*a se pensar*) | Depois do login |
| `admin/` | Portal interno: contas, projetos, parcerias e vendas | Edição pelas entidades | Depois do login |
| `aluno/disciplinas/`, `aluno/eventos-e-memorias/`, `apoio/`, `cultura/`, `eventos/`, `social/` | Redirecionamentos para os endereços novos | Não migram | — |

O app antigo planejado (`ferramentas/app-sbb-poli/`, PWA e depois Capacitor) não migra: o site novo já é o app ([decisão 0005](decisoes/0005-site-vira-app.md)). As ideias de notificação e de uso sem internet de lá entram nas funcionalidades acima.
