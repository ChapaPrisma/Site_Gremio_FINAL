# 0005. O site vai virar um app

- **Data:** 2026-12-17
- **Situação:** Em vigor
- **Decidido por:** humano

## Contexto

Boa parte do que o site deve ter ([escopo](../escopo.md)) é usada no celular e no dia a dia: cardápio, ônibus, calendário, notificações. A ideia é que, com o tempo, o site seja convertido num app.

## Decisão

- O site vai, eventualmente, virar um app, com versão para **iOS e Android**. A forma (casca nativa ou app nativo multiplataforma) e o momento ainda não foram definidos.
- **Desde já**, toda implementação é pensada para funcionar também no app, seguindo os princípios de [app.md](../app.md).
- A transição é acompanhada num tracker em [app.md](../app.md), atualizado por cada PR que mexe numa funcionalidade.

## Consequências

- O template de PR ganhou uma seção **App**.
- Um PWA sozinho não atende, porque a App Store não publica PWA.
- A escolha da tecnologia do site passa a considerar o app: ela deve facilitar o reaproveitamento de backend, lógica e, se possível, interface.
- Algumas soluções que seriam mais simples só para o site (regra de negócio na página, preferência salva no navegador, sessão só por cookie) ficam de fora.
