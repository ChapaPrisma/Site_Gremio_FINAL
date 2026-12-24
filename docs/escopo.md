# Escopo: o que o site deve ter

As funcionalidades pensadas para o site. É uma lista para ter em mente, não um compromisso: itens marcados como **em avaliação** ainda podem sair, e outros podem entrar.

A situação de cada item aparece no próprio site, em `/guide/features`.

Os itens estão agrupados pelo que exigem para funcionar, porque isso define a tecnologia e a ordem em que fazem sentido. Como o site deve virar um app, cada item também tem uma linha no [tracker do app](app.md#tracker).

## Usos principais

O que se espera que traga mais gente, em ordem. É uma primeira leitura: a lista e a ordem devem mudar conforme o uso real, e esta seção muda junto.

1. **Cardápio dos bandejões**, sobretudo no app: abrir para ver o que tem em cada bandejão. Pouca gente abriria o site só para isso, porque o Cardápio+ já existe.
2. **Atlética**: datas, resultados e classificação das modalidades.
3. **Salas**: ver a disponibilidade e reservar. Aqui o importante é a precisão. A fonte será o USPolis, que a diretoria está tentando tornar confiável.
4. **Apoio aos ingressantes**: onde ficam os bandejões, a semana de recepção e o resto do que um bixo não sabe.
5. **Fujas**: conteúdos, vídeos e coletâneas de arquivos Markdown, que servem de material de estudo para pessoas ou de dados para quem quiser estudar com uma IA. Duas formas: o fuja comum, para ler, e o "agêntico", para baixar os arquivos ou usar um MCP do Grêmio e estudar com a própria IA e os próprios tokens.
6. **Loja**: venda de artigos para alunos e ex-alunos, talvez com um desconto leve para bixos.
7. As demais funcionalidades desta página.

## Ordem de implementação

O backend vem primeiro, e as funcionalidades entram **das que têm menos dependências para as que têm mais**. As que quase não dependem de nada são feitas de modo que a tela possa ser refeita por inteiro quando a identidade visual e o design chegarem: os dados e a lógica ficam no backend e em `src/lib/`, e a tela é provisória. O layout das informações em cada tela também deve mudar. *(Em 24/12/2026 a identidade chegou e as telas foram refeitas: [decisão 0011](decisoes/0011-identidade-minerva.md).)*

| Ordem | Funcionalidade | Depende de | Situação |
|---|---|---|---|
| 1 | Cardápio | Página pública de cardápio da USP | Feito (#20) |
| 2 | Páginas de conteúdo e apoio ao ingressante | Textos do Grêmio | Estrutura feita (#23); textos a preencher |
| 3 | Fujas (comum e agêntico) | Armazenamento de arquivos; o agêntico, de um servidor MCP | Comum em andamento (#24); o agêntico fica para depois ([lista](fujas.md#para-depois-o-fuja-agêntico)) |
| 4 | Atlética | Login e papéis por entidade, para a atlética publicar | Página e placar feitos; publicar espera o login |
| 5 | Login com Google | Credenciais do Google Cloud | Aguardando as credenciais |
| 6 | Salas | USPolis confiável e uma forma de acessá-lo | Depende da diretoria |
| 7 | Loja | Login, pagamento e regras de desconto | Vitrine feita; a venda espera |
| 8 | Notificações | App publicado nas lojas | |

## 1. Conteúdo

Páginas que alguém escreve e atualiza de vez em quando.

- **Introdução de cada curso e CA**: matérias difíceis, como se organizar no começo etc. *Depende de cada CA.*
- **Tradições**
- **Grupos de extensão**: uma apresentação de cada um.
- **Minerva**: mais atenção às grandes palestras do ano organizadas pelo Grêmio.
- **Apoio ao ingressante** ("Sou bixo burro"):
  - como solicitar BUSP, Bilhete Único, carteirinha etc.;
  - como chegar e comer nos bandejões;
  - como descobrir no USPolis em qual sala vai ser a aula.
- **Semana de recepção**: uma página própria.
- **Fujas**: material de estudo, com links para vídeos no YouTube. Um player embutido seria mais difícil no app. Além do fuja comum, um "agêntico": coletâneas em Markdown para baixar ou usar por um MCP do Grêmio, para quem quiser estudar com a própria IA.
- **Contato**
- **Conexão com empresas**: parcerias, mostrando o que já foi feito e como uma empresa pode entrar em contato.
- **Transparência de contas**
- **Transparência de RDs**: a expectativa é de pouca consulta.

## 2. Dados externos

Informações que vêm de outros sistemas e são atualizadas automaticamente.

- **Cardápio dos bandejões**: provavelmente o que mais vai trazer gente no dia a dia.
- **Situação das salas**: mostrar a situação para que as pessoas usem o USPolis para reservar. *Depende da diretoria.*
- **Ônibus ao vivo**: falta confirmar de onde viriam os dados em tempo real.

## 3. Conteúdo publicado pelas entidades

Exige login e permissões por entidade: cada uma edita só o que é dela (ver [login](seguranca/login-google.md)).

- **Calendário**: eventos, atlética, PS, datas de matrícula, provas etc.
- **Publicação pelas entidades**: grupos de extensão, atlética e CAs colocam datas importantes e resultados de jogos.
- **Área da atlética**: mais dedicada a ela.

## 4. Recursos por usuário

Exigem cadastro, banco de dados e, em alguns casos, moderação e cuidados com dados pessoais (LGPD).

- **Notificações**: a pessoa escolhe o que quer acompanhar.
- **Mapa de problemas**: como no Waze, com pins para mapear as necessidades do campus.
- **Ex-alunos** (*a se pensar; potencial interessante*): a pessoa coloca foto, nome, engenharia, ano de ingresso e esporte, e as turmas antigas se organizam automaticamente.
- **Vagas de estágio** de empresas amigas.

## 5. Loja

- **Loja de artigos do Grêmio**, para alunos e ex-alunos, talvez com um desconto leve para bixos.
- **Pagar de antemão e retirar no Triedro**: **em avaliação**.

Pagamento é a parte com mais implicações legais e financeiras. Dá para começar só com o catálogo e o pagamento por fora.
