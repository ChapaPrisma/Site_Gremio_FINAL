# Transição para app

O site deve virar um app, com versão para **iOS e Android** ([decisão 0005](decisoes/0005-site-vira-app.md)). Este arquivo acompanha essa transição: como fazer cada coisa para que ela funcione também no app, como está cada funcionalidade e o que ainda falta decidir.

Todo PR que mexe numa funcionalidade atualiza a linha dela no [tracker](#tracker) e preenche a seção **App** do resumo.

## Formas de fazer o app

**Escolhida: nativo multiplataforma, com Expo (React Native)**, no mesmo código do site ([decisão 0006](decisoes/0006-stack.md)). A tabela abaixo fica como registro das opções.

Como o app terá versão para iOS e Android, **o PWA sozinho não basta**: a App Store não publica PWA. Ele pode servir como etapa intermediária. Sobram a casca nativa e o nativo multiplataforma, e os dois geram as duas versões a partir de um só código.

| Forma | Como é | A favor | Contra |
|---|---|---|---|
| **PWA** | O próprio site, instalável na tela inicial | Mesmo código, sem lojas | No iPhone, recursos limitados e notificação só com o site instalado; fora das lojas, menos gente descobre |
| **Casca nativa** (ex.: Capacitor) | O código do site dentro de um app publicado nas lojas | Reaproveita quase tudo; acessa recursos nativos por plugins | Desempenho e aparência de site; login com Google exige cuidados (ver abaixo). A Apple costuma recusar app que é só o site embrulhado: ele precisa oferecer algo de app, como notificações ou uso sem internet. |
| **App nativo multiplataforma** (ex.: React Native, Flutter) | Uma interface nova, que usa o mesmo backend | Desempenho e experiência de app de verdade | Uma segunda interface para manter. Se o site for em React, o React Native reaproveita o conhecimento. |

## Princípios para toda implementação

Valem desde já, mesmo antes de existir app.

1. **Celular primeiro.** O layout é pensado para a tela pequena e para o toque; o computador vem depois.
2. **Dados e regras ficam no backend.** O app vai consumir a mesma fonte. Uma regra que só existe na página (um cálculo, uma checagem de permissão) teria de ser reescrita no app.
3. **Lógica separada da interface.** O que não é tela (formatar o cardápio, montar o calendário) fica em módulos que outro front-end consiga reaproveitar.
4. **Cada tela tem um endereço estável.** Um link para uma página do site deve poder abrir a mesma tela no app.
5. **Login que funcione fora do navegador.** No app, o login com Google abre no navegador do sistema ou no SDK nativo: o Google bloqueia login dentro de webview embutida. A sessão no site usa cookie; no app, um token em armazenamento seguro. A ferramenta de login escolhida precisa suportar os dois (ver [login-google.md](seguranca/login-google.md)).
6. **Preferências salvas no servidor, não no navegador.** O que a pessoa acompanha precisa estar igual no site e no app.
7. **Notificações por um serviço central.** Uma mesma notificação deve poder sair por mais de um canal (push do navegador, push do app, e-mail), sem que cada funcionalidade saiba qual.
8. **Funcionar sem internet no que se consulta na rua.** Cardápio, guias e mapas devem ter cache.
9. **Recursos do aparelho atrás de uma camada própria.** Localização, câmera e compartilhamento mudam entre site e app; o resto do código não deve depender de como cada um funciona.
10. **Conteúdo de terceiros substituível.** Player do YouTube e mapas embutidos funcionam diferente no app: prefira um componente que dê para trocar, ou um link.
11. **Duas plataformas.** iOS e Android diferem em notificações, permissões, gesto de voltar e aparência. O que for específico de plataforma fica isolado, como os recursos do aparelho.

## Tracker

Situação: **não iniciado**, **no site** (feito no site, sem cuidado específico para o app), **pronto para app** (segue os princípios e não deve precisar de retrabalho) ou **no app**.

| Funcionalidade | Situação | Cuidados para o app |
|---|---|---|
| Login com Google | Não iniciado | Navegador do sistema ou SDK nativo; token em armazenamento seguro; cliente OAuth próprio para Android e iOS |
| Cardápio dos bandejões | Pronto para app | Feito: dados no backend, lógica em `src/lib/menus.ts` e cópia no aparelho para uso sem internet. Pendente: notificação diária A bandeja (`tray.tsx`) e o mata-mata (`knockout.tsx`) são os mesmos no app; na web larga a bandeja vira grade por CSS. |
| Situação das salas (Salas e grade) | Pronto para app. Coleta no servidor em produção (ver [backend.md](backend.md#salas-e-grade)) | Feito: salas, ocupações e turmas no banco, lógica em `src/lib/timetable.ts` e `src/lib/schedule-builder.ts`, cópia no aparelho para uso sem internet; "Minha grade" e o curso escolhido ficam só no aparelho; o quadro da semana é só da web larga, no app vale a lista por dia (`src/lib/storage.ts`). Compartilhar a grade usa `Share` com o endereço público do site (`.../guide/rooms?grade=...`, em `src/lib/share-link.ts`), que abre para quem não tem o app. Pendente no app: o `.ics` da grade só baixa na web (mesmo caminho da Agenda: `expo-calendar` ou `expo-sharing`); imprimir só existe na web (no app, `expo-print`); mapa das salas |
| Disciplinas (fichas e busca) | Pronto para app | Feito: catálogo, grades e fichas copiados do JupiterWeb pelo servidor (`disciplines`, `courses`, `course_disciplines`), lógica em `src/lib/disciplines.ts` e `src/lib/discipline-search.ts`, e cópia no aparelho: a busca funciona sem internet, e cada ficha aberta fica guardada. O app nunca chama o JupiterWeb. Links para o JupiterWeb abrem fora do app. Pendente: reclamações sobre a disciplina (depois do login) e o mapa das disciplinas, que volta com elas |
| Ônibus ao vivo (Circulares) | Pronto para app (posição ao vivo espera o segredo da SPTrans) | Feito: linhas, trajetos e paradas no banco (`bus_lines`), lógica em `src/lib/buses.ts` e cópia no aparelho para ver sem internet. A posição ao vivo vem de uma Edge Function e só é pedida a cada 20 s com a tela aberta e o app em primeiro plano (`AppState`), para poupar bateria e dados. Não pede a localização de quem usa. Pendente: testar no celular o arrasto do mapa dentro da tela que rola |
| Mapa do campus | Pronto para app | Feito: desenho em SVG (`react-native-svg`) a partir do OpenStreetMap, igual no site e no app, sem fundo de mapa de terceiros. Os dados vão junto com o app (`src/data/campus-map.json`) e funcionam sem internet. Arrasto e pinça com `react-native-gesture-handler` no iOS e no Android (arrasto de um dedo só de lado, para a página continuar rolando) e com eventos de ponteiro na web (`map-gestures.web.tsx`), botões + e − para quem não usa gesto. Pendente: testar no celular; "você está aqui" (localização) só quando alguma tela precisar, atrás de uma camada própria |
| Campus em 3D | Só na web; no app, o mapa em 2D | A rota `/guide/campus` existe nos dois. O caminho a pé (`src/lib/campus-routes.ts`) é calculado no aparelho, sem servidor, e funciona nos dois. Na web, three.js baixado só ali ([decisão 0012](decisoes/0012-campus-em-3d.md)); no iOS e no Android, `campus-scene.tsx` mostra o mapa em SVG com os mesmos dados. Pendente: decidir se vale levar a maquete ao app com `expo-gl` |
| Futebol de botão (página 404 e Atlética) | Pronto para app | Feito: física em `src/lib/button-football.ts`, sem tela, e gesto com `PanResponder`. O laço de animação para quando nada se mexe. Pendente: testar no celular o gesto de puxar perto da borda, que no iOS também volta de tela |
| Páginas de conteúdo (cursos e CAs e a página de cada curso, tradições e Bixos e bixetes, extensão, Minerva, ingressante, recepção, contato, parcerias, O Grêmio e suas páginas, festas, esportes e cultura) | Pronto para app. Textos trazidos do site antigo (ver [backend.md](backend.md#páginas-de-conteúdo)); fatos com `[A CONFERIR]` | Feito: textos em `public.pages`, lógica em `src/lib/pages.ts` e `src/lib/markdown.ts`, cópia no aparelho para ler sem internet e aba Guia com pilha de telas (gesto de voltar). Os textos novos só usam o Markdown que site e app já desenham; links para mapas, Instagram e vídeos do YouTube abrem fora do app, sem player embutido. Pendente: editar pelo app, com login |
| Manual do bixo | Pronto para app | Feito: passos em `src/lib/first-steps.ts`, cada um com links para telas do site; a marca de visto fica só no aparelho (`src/lib/storage.ts`), sem login e sem servidor, e a tela não depende de internet. Os textos ficam no código porque descrevem as próprias telas e mudam com elas. Pendente: trocar o link de "Como achar sua sala" pela tela de Salas quando ela existir |
| Onde fica cada engenharia | Pronto para app | Feito: prédios, endereços e minutos a pé em `src/lib/poli-buildings.ts`, desenhados no mapa do campus (`campus-map.tsx`); tudo vai junto com o app e abre sem internet. Corrigir um prédio exige nova versão do app, o que é raro: prédio não muda de lugar |
| Fujas | **Oculto por enquanto** ([como voltar](fujas.md#fuja-oculto)). Pronto para app (o fuja agêntico fica para depois) | Feito: catálogo no banco (`fuja_subjects` e `fuja_files`), lógica em `src/lib/fujas.ts` e cópia no aparelho, para ver a lista sem internet; material novo não exige atualizar o app. O PDF só baixa ao tocar: no site abre em outra aba, no app pelo sistema (`Linking`), que entrega ao navegador ou leitor de PDF. YouTube por link, sem player embutido. Pendente: conferir no celular como cada sistema abre o PDF; guardar PDFs para ler sem internet. Raio-X, banco de questões e simulado: questões no banco (`fuja_questions` e tabelas irmãs), contas em `src/lib/fuja-questions.ts`, cópia de cada prova aberta no aparelho. O link do banco abre o PDF em `#page=N`: no app, o navegador ou leitor do sistema pode ignorar a página. O simulado guarda o horário de término no aparelho e sobrevive a ir para o leitor de PDF e voltar; falta avisar quando o tempo acaba com o app em segundo plano (notificação local) |
| Transparência de contas e de RDs | Pronto para app só na leitura das contas (tabela vazia) | Feito: lançamentos em `public.ledger_entries`, saldo, mês a mês e extrato calculados em `src/lib/ledger.ts` (centavos inteiros) e cópia no aparelho. Pendente: lançar pelo site com login (diretoria), comprovantes e RDs. Documentos (PDF) abrem de outro jeito no celular |
| Calendário | Pronto para app (só as datas da USP) | Feito: datas em `public.events`, lógica em `src/lib/calendar.ts` (grade, lista, `.ics`), trilhas e escolha da pessoa em `src/lib/tracks.ts`, guardada no aparelho, cópia no aparelho para uso sem internet e datas no fuso de São Paulo. Pendente no app: levar as datas ao calendário do aparelho. O `.ics` só baixa na web (`src/lib/save-file.web.ts`); no app, o caminho é gravar direto com `expo-calendar` ou compartilhar o arquivo com `expo-sharing`. Avisos das datas ficam para Notificações (notificação local agendada com `expo-notifications`). As entidades cadastram datas depois do login, quando a escolha do que acompanhar também pode ir para a conta. O painel do ano usa toque e arrasto do próprio React Native. |
| Publicação pelas entidades | Leitura pronta (jogos e vagas); escrita não iniciada | Talvez só no site: publicar pode não precisar estar no app |
| Notificações | Não iniciado | No site, push do navegador (no iPhone, só com o site instalado na tela inicial); no app, push nativo |
| Mapa de problemas | Pronto para app só na leitura (tabela vazia) | Feito: registros em `public.campus_problems` (leitura pública por coluna), lógica em `src/lib/problems.ts`, cópia no aparelho e o mapa do campus em SVG, igual no site e no app. Pendente: registrar e apoiar (anônimo ou com login, a decidir), localização do aparelho atrás de uma camada própria, foto pela câmera ou galeria |
| Grupos de extensão | Pronto para app | Feito: grupos em `public.extension_groups`, lógica em `src/lib/extension-groups.ts`, cópia no aparelho; links abrem fora do app; logos dentro do app. Virar o azulejo é só da web; no app o logo aparece direto na lista. Pendente: cada grupo editar a própria linha, com login |
| Projetos e parcerias | Pronto para app só na leitura (tabelas vazias) | Feito: `public.projects` e `public.project_updates`, lógica em `src/lib/projects.ts`, cópia no aparelho. Pendente: publicar pelo site com login (diretoria) |
| Demandas | Pronto para app (falta o e-mail do Grêmio) | Feito: o formulário monta um `mailto:` em `src/lib/demands.ts` e abre com `Linking`, que no site abre o programa de e-mail e no app entrega ao app de e-mail do aparelho. Enquanto não há e-mail do Grêmio, a mensagem pronta é copiada (site) ou vai para o menu de compartilhar (app). Nada é guardado. Pendente: conferir no celular sem app de e-mail configurado |
| Início e O Grêmio | Pronto para app, sem as animações de rolagem | Feito: os mesmos componentes no site e no app; fatos em `src/lib/union.ts`, avisos e letreiro com cópia no aparelho. O letreiro corre na web e rola com o dedo no app. Pendente: animações em Reanimated, se fizerem falta ([decisão 0014](decisoes/0014-movimento-com-gsap.md)) |
| Área do aluno (o Prédio) | Pronto para app | Feito: cômodos que são links, bandejões de agora (`src/lib/restaurants-now.ts`) e próximas datas, com cópia no aparelho. A hora é a de São Paulo, não a do aparelho. O controle de hora usa toque e arrasto do React Native |
| Busca | Pronto para app | Feito: roda no aparelho (`src/lib/search.ts`); o que a pessoa digita não sai dele |
| Atlética | Pronto para app só na leitura (tabela vazia) | Feito: jogos em `public.matches`, lógica em `src/lib/matches.ts`, cópia no aparelho. Pendente: publicar com login; notificação de jogo |
| Ex-alunos | Página e azulejo de turma prontos; rede não iniciada | O azulejo é calculado no aparelho. Baixar a imagem só existe na web (`class-tile-image.web.ts`); no app, `expo-sharing`. Pendente: rede entre ex-alunos, com envio de foto pela câmera ou galeria |
| Vagas de estágio | Pronto para app só na leitura (tabela vazia) | Feito: `public.internships`, lógica em `src/lib/internships.ts`, cópia no aparelho; a inscrição abre o site da empresa. Pendente: publicar com login |
| Loja | Só o anúncio do que ela quer ter. Venda não iniciada | Confirmar as regras das lojas de apps para pagamento de produtos físicos |

## Lojas de apps

Se o app for para as lojas, são precisos:

- **Apple Developer Program**, com anuidade, para a App Store.
- **Conta de desenvolvedor do Google Play**, com taxa única.

Gerar a versão para iOS exige um Mac (Xcode) ou um serviço de build na nuvem.

As duas contas devem ficar numa **conta institucional do Grêmio**, como o Google Cloud, e entrar na tabela "Serviços e acessos" do [README](../README.md#serviços-e-acessos).

## Decisões em aberto

| Decisão | Opções | Definido |
|---|---|---|
| Plataformas | iOS / Android | iOS e Android |
| Forma do app | Casca nativa / nativo multiplataforma (PWA só como etapa intermediária) | Nativo multiplataforma, com Expo (React Native), no mesmo código do site |
| Quando começar o app | | |
| O que entra na primeira versão do app | | |
| Contas nas lojas | Quem paga e quem administra | |
