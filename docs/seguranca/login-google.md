# Login com Google (SSO): cuidados na implementação

O usuário entra com a conta Google dele e o nosso app nunca vê a senha. Isso elimina boa parte do risco, mas não todo: as credenciais do app, a sessão e as permissões continuam sendo responsabilidade nossa.

> A parte geral deste documento não depende de tecnologia. No projeto, a stack é Expo com Supabase Auth ([decisão 0006](../decisoes/0006-stack.md)).

## Os 5 que não podem falhar

1. **O Client Secret nunca vai para o front-end nem para o Git.**
2. **O login é validado no servidor**, não só na tela.
3. **O usuário é identificado pelo `sub`**, não pelo e-mail.
4. **Cada rota e cada dado checa permissão.** Estar logado não significa poder ver tudo.
5. **O fluxo de login vem de uma biblioteca ou serviço pronto**, não é escrito do zero.

## No site do Grêmio

O que vale especificamente para este projeto. O modelo de acesso está registrado na [decisão 0004](../decisoes/0004-modelo-de-acesso.md).

### Login é opcional

Qualquer pessoa usa o site sem login: conteúdo, cardápio e calendário são abertos. O login só entra quando agrega algo:

| Funcionalidade | Precisa de login? |
|---|---|
| Ler conteúdo, cardápio, calendário | Não |
| Acompanhar coisas | Só para sincronizar entre aparelhos e receber notificações |
| Histórico de compras, retirada no Triedro | Sim |
| CAs, atlética e extensão publicando | Sim, com permissão |
| Mapa de problemas | A decidir: o pin pode ser anônimo ou vinculado a alguém |
| Ex-alunos | Sim |

Na conta, a ideia é guardar o que a pessoa acompanha e o que ela comprou na loja, mas não necessariamente só isso.

### Quem pode entrar

- **Qualquer conta Google.** Parte do público não tem @usp.br: ingressantes antes da matrícula, ex-alunos, empresas, compradores de fora da USP.
- **O @usp.br, conferido pelo campo `hd` no servidor, dá o selo de "aluno USP verificado".** Cada funcionalidade decide se exige o selo.
- O selo prova que a pessoa é **da USP**, não que é **da Poli**.
- O tipo de usuário **Interno** do Google Cloud provavelmente não serve: ele só funciona se o projeto estiver dentro da organização Google da USP, que o Grêmio não administra. Falta confirmar se o @usp.br é uma conta Google Workspace.

### Papéis

As permissões são **por entidade**: quem edita o calendário de um CA não edita o da atlética. Isso vira uma tabela de "pessoa X tem o papel Y na entidade Z", e não um campo de papel no usuário.

| Papel | O que pode |
|---|---|
| Visitante | Qualquer pessoa, sem login: usa tudo que é aberto |
| Usuário | Logado: acompanha coisas, compra, guarda preferências |
| Aluno USP verificado | Usuário com @usp.br: acessa o que exigir o selo |
| Membro de entidade | Publica só na entidade dele (CA, atlética, grupo de extensão) |
| Diretoria do Grêmio | Administra o site |
| Gestão da loja | Vê e gerencia pedidos |
| Moderação | Modera o mapa de problemas e os perfis de ex-alunos |
| Empresa parceira | Publica vagas |

### Dados pessoais por área

A política de privacidade deve ser escrita por funcionalidade, e não uma só no fim.

| Área | O que guarda | Cuidado |
|---|---|---|
| O que a pessoa acompanha | Preferências | Baixo |
| Compras | Pedidos, talvez CPF e endereço | Cartão nunca passa por nós, fica com o serviço de pagamento. Confirmar se é preciso emitir nota. |
| Ex-alunos | Foto, nome, curso, ano, esporte | Perfil público: consentimento explícito e um jeito fácil de sair |
| Mapa de problemas | Localização e relato | Um relato vinculado a uma pessoa pode expô-la: o anonimato precisa ser decidido |

### Conta do Google Cloud

O projeto fica numa **conta institucional do Grêmio**, com pelo menos dois administradores, e não na conta pessoal de quem está na gestão. Ela entra na tabela "Serviços e acessos" do [README](../../README.md#serviços-e-acessos) e passa de gestão para gestão.

## Passo a passo: criar as credenciais do site

Para ligar o login com Google no site. Quem faz precisa de acesso de administrador à conta institucional do Grêmio no Google e ao projeto `site-gremio` no Supabase. Os nomes dos menus podem mudar com o tempo; o que importa são os valores.

### No Google Cloud (console.cloud.google.com)

1. Entre com a **conta institucional do Grêmio** (não a pessoal), com verificação em duas etapas, e confira se há pelo menos mais um administrador.
2. Crie um projeto, por exemplo `site-gremio`. Enquanto o site estiver em construção, um projeto basta; antes do lançamento, crie um projeto separado para produção (o Google exige).
3. Abra **Google Auth Platform** (antes chamado "Tela de consentimento OAuth"):
   - **Branding:** nome do app "Grêmio Politécnico" e o e-mail de suporte do Grêmio.
   - **Audience:** tipo **External**, status **Testing**. Em "Test users", adicione as contas que vão testar (só elas conseguem entrar enquanto o status for Testing).
   - **Data access:** só os escopos `openid`, `email` e `profile`.
4. Em **Clients**, crie um cliente do tipo **Web application**:
   - **Authorized JavaScript origins:**
     - `https://chapaprisma.github.io`
     - `http://localhost:8081`
   - **Authorized redirect URIs:**
     - `https://pltakuckkespejbqgviw.supabase.co/auth/v1/callback`
5. Copie o **Client ID** e o **Client Secret**. O secret só aparece agora: guarde-o direto no Supabase (próximo passo), sem passar por WhatsApp, e-mail ou chat de IA.

### No Supabase (supabase.com/dashboard, projeto `site-gremio`)

6. Em **Authentication > Sign In / Providers > Google**, ative o provedor e cole o Client ID e o Client Secret.
7. Em **Authentication > URL Configuration**:
   - **Site URL:** `https://chapaprisma.github.io/Site_Gremio_FINAL/`
   - **Redirect URLs:**
     - `https://chapaprisma.github.io/Site_Gremio_FINAL/**`
     - `http://localhost:8081/**`
     - `gremiopoli://**` (o endereço do app, para quando ele existir)

### Depois

8. Atualize a tabela "Serviços e acessos" do README com quem administra o projeto do Google Cloud.
9. Passe o **Client ID** para quem vai implementar o login. Ele é público; o secret, não.

**Para os apps de iOS e Android**, o Google pede clientes próprios (com o identificador do app e, no Android, a impressão digital do certificado). Eles serão criados quando os apps forem compilados pelo EAS.

## 1. Configuração no Google Cloud

- [ ] Criar **projetos separados** para desenvolvimento e produção. O Google exige isso.
- [ ] Criar o projeto em uma conta da equipe ou empresa, com **mais de um administrador** e verificação em duas etapas. Se só uma pessoa tiver acesso e perdê-lo, o login fica sem manutenção.
- [ ] Escolher o tipo de usuário:
  - **Interno**: só pessoas da nossa organização no Google Workspace.
  - **Externo**: qualquer conta Google. **É o nosso caso** (ver "Quem pode entrar").
- [ ] Pedir **apenas** os escopos `openid`, `email` e `profile`. Escopos como Gmail ou Drive podem exigir verificação do Google e exibir avisos de "app não verificado".
- [ ] Cadastrar as URLs de retorno **exatas**. Protocolo, domínio, porta, caminho e barra final precisam bater.
- [ ] Usar HTTPS em produção. `http://localhost` serve só para desenvolvimento.
- [ ] Antes do lançamento, mudar o status do app de **Testing** para **In production**.

## 2. Credenciais

- [ ] Guardar o Client Secret **assim que ele for criado**. O Google não o mostra de novo; se for perdido, é preciso gerar outro.
- [ ] Armazenar em variável de ambiente do servidor ou em um gerenciador de segredos.
- [ ] Incluir o `.env` no `.gitignore` **antes** do primeiro commit.
- [ ] Não enviar o segredo por WhatsApp, e-mail ou chat de IA.
- [ ] Usar credenciais diferentes em desenvolvimento e produção.
- [ ] Se vazar, **trocar imediatamente**. Apagar o commit não basta, porque o valor continua no histórico.

O **Client ID** é público e pode aparecer no front-end. O **Client Secret** não.

## 3. Validação do login

Uma boa biblioteca faz quase tudo isto. O nosso trabalho é confirmar que ela faz e não desativar nada.

- [ ] Usar o fluxo *Authorization Code*, com **PKCE** quando a ferramenta oferecer.
- [ ] Conferir o parâmetro `state` no retorno. Ele protege contra login forjado (CSRF).
- [ ] Validar o token de identidade **no servidor**:

| Campo | O que conferir |
|---|---|
| Assinatura | Foi assinado pelo Google |
| `aud` | É o nosso Client ID |
| `iss` | É `accounts.google.com` ou `https://accounts.google.com` |
| `exp` | Não expirou |

- [ ] Nunca aceitar um e-mail ou ID de usuário enviado pelo front-end como prova de identidade.
- [ ] Depois do login, redirecionar só para endereços do nosso próprio site.

## 4. Contas de usuário

- [ ] Usar o **`sub`** como identificador. Ele é único e não muda; o e-mail pode mudar.
- [ ] Para restringir a uma organização, conferir o campo **`hd`** no servidor. Olhar só o final do e-mail não é suficiente. No nosso caso, é assim que se confere o selo @usp.br.
- [ ] Se houver outro tipo de login, não unir contas automaticamente só porque o e-mail é igual. Isso pode permitir que alguém assuma a conta de outra pessoa.

## 5. Permissões

O Google informa **quem** é a pessoa. Quem decide **o que** ela pode fazer é o nosso sistema.

- [ ] Definir quem pode entrar: qualquer pessoa, lista de convidados ou só um domínio.
- [ ] Checar a permissão **no servidor, em toda requisição**. Esconder um botão não protege nada.
- [ ] Garantir que trocar um ID na URL não mostre dados de outro usuário.
- [ ] Começar todo usuário novo com o mínimo de acesso.
- [ ] Se usarmos Supabase, ativar **Row Level Security (RLS)** nas tabelas expostas. Se usarmos Firebase, revisar as **Security Rules**.

## 6. Sessão

- [ ] Preferir cookie com `HttpOnly`, `Secure` e `SameSite`. Evitar guardar tokens no `localStorage`, que fica exposto se houver uma falha de XSS.
- [ ] Definir um prazo de expiração.
- [ ] Fazer o logout encerrar a sessão de verdade, não só mudar de tela.
- [ ] Ter como bloquear um usuário e derrubar a sessão dele. Remover o acesso no Google não encerra sozinho a sessão no nosso app.

O cookie vale para o site. No app, a sessão fica num token em armazenamento seguro do aparelho, e o login não pode acontecer dentro de uma webview embutida (ver [app.md](../app.md)).

## 7. Privacidade (LGPD)

- [ ] Guardar só o necessário, em geral `sub`, nome e e-mail.
- [ ] Publicar uma política de privacidade que explique o que é coletado e por quê.
- [ ] Ter um processo para excluir a conta e os dados.
- [ ] Não registrar tokens nem dados pessoais em logs.

## 8. Testes antes de lançar

| Teste | Resultado esperado |
|---|---|
| Entrar com uma conta autorizada | Funciona |
| Entrar com uma conta não autorizada | Acesso negado, com mensagem clara |
| Cancelar na tela do Google | Volta ao app sem quebrar |
| Abrir uma página interna sem login | Redireciona para o login |
| Chamar a API direto, sem login | Erro 401 |
| Trocar o ID na URL pelo de outro usuário | Erro 403 ou 404 |
| Usar a sessão antiga depois do logout | Não funciona |
| Procurar o Client Secret no código do navegador e no Git | Não aparece |

## 9. Depois do lançamento

- [ ] Manter a biblioteca de login atualizada.
- [ ] Registrar logins e falhas, sem tokens, para investigar problemas.
- [ ] Ficar de olho no e-mail de contato do projeto, onde chegam os avisos do Google.
- [ ] Lembrar que o Google **apaga clientes OAuth sem uso por 6 meses**. Dá para restaurar em até 30 dias após a exclusão.

## Decisões em aberto

| Decisão | Opções | Definido |
|---|---|---|
| Quem pode entrar | Qualquer conta / convidados / só um domínio | Qualquer conta Google; @usp.br vira selo de aluno verificado |
| Ferramenta de login | Supabase Auth / Firebase Auth / Auth.js / outra | Supabase Auth ([decisão 0006](../decisoes/0006-stack.md)) |
| Tecnologia do front-end | React / Angular / outra | Expo (React Native), para site, iOS e Android |
| Níveis de acesso | Ex.: usuário e administrador | Papéis por entidade (ver "Papéis") |
| Quem administra o Google Cloud | Pelo menos 2 pessoas | Conta institucional do Grêmio, com pelo menos 2 administradores |
| Quem não tem conta Google | Não atender / oferecer outro login | Adiado. Se for preciso, link por e-mail, sem unir contas pelo e-mail automaticamente |
| Mapa de problemas | Relato anônimo / vinculado à conta | |

## Fontes

- [Políticas de OAuth 2.0 do Google](https://developers.google.com/identity/protocols/oauth2/policies)
- [Boas práticas de OAuth do Google](https://developers.google.com/identity/protocols/oauth2/resources/best-practices)
- [Validação do token no servidor](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token?hl=pt-br)
- [Campos do token (OpenID Connect)](https://developers.google.com/identity/openid-connect/reference)
- [Status de publicação e público do app](https://support.google.com/cloud/answer/15549945)
- [Gerenciamento de clientes OAuth](https://support.google.com/cloud/answer/15549257)
- [Exclusão de clientes sem uso](https://developers.googleblog.com/en/usability-and-safety-updates-to-google-auth-platform/)

Os itens sobre sessão, permissões, LGPD e testes são boas práticas gerais de segurança e não vêm dessas páginas. Regras do Google consultadas em 17/12/2026.
