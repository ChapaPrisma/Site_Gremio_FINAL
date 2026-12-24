# LGPD no site e no app

A Lei Geral de Proteção de Dados (Lei 13.709/2018) vale para toda funcionalidade do projeto. Esta página resume o que ela exige de nós e como aplicamos. Ela não substitui a lei nem uma orientação jurídica: em caso de dúvida, pergunte antes de coletar.

## Quem é quem

- **Controlador** (art. 5º, VI): o Grêmio Politécnico, que decide o que se coleta e para quê.
- **Operadores** (art. 5º, VII): Supabase (banco, arquivos e login), GitHub (código e hospedagem do site) e Google (login). O banco fica em São Paulo (`sa-east-1`).
- **Encarregado** (art. 41): `[A PREENCHER: quem é o encarregado de dados do Grêmio e o canal de contato. A identidade e o contato precisam ficar públicos no site.]`
- **Titulares**: alunos, ex-alunos, membros das entidades e visitantes. Muitos ingressantes têm 17 anos: dado de adolescente pede atenção ao melhor interesse dele (art. 14).

## Regras para quem implementa

1. **Não colete o que não precisa** (art. 6º, III). Visitante não faz login. Uma funcionalidade só pede um dado se não funciona sem ele.
2. **Diga para que serve** (art. 6º, I, e art. 9º). Todo formulário ou login mostra, antes de enviar, o que é guardado, para quê, por quanto tempo e quem vê. Esse texto também vai para a página de privacidade.
3. **Tenha uma base legal** (art. 7º). No nosso caso costuma ser o consentimento (inciso I) ou o legítimo interesse (inciso IX). Consentimento tem de ser específico, destacado e revogável a qualquer momento (art. 8º).
4. **Dado sensível é proibido por padrão** (art. 5º, II, e art. 11): origem racial ou étnica, religião, opinião política, filiação a organização, saúde, vida sexual, biometria. Uma reclamação ou uma demanda pode conter isso sem querer. Campo de texto livre exige aviso e moderação.
5. **O titular tem direitos** (art. 18): confirmar que há dado dele, ver, corrigir, apagar e revogar o consentimento. Quem cria uma tabela com dado pessoal diz no PR como cada um desses pedidos é atendido.
6. **Segurança desde o começo** (art. 46, § 2º). RLS ligada em toda tabela, permissões checadas no servidor ([decisão 0004](decisoes/0004-modelo-de-acesso.md)) e o mínimo de colunas expostas ao público.
7. **Tempo de guarda** (arts. 15 e 16). Todo dado pessoal tem prazo para ser apagado ou anonimizado, e o prazo é escrito na migração.
8. **Incidente** (art. 48). Um vazamento que possa causar dano relevante é comunicado à ANPD e aos titulares. Quem perceber avisa a diretoria e o encarregado na hora.
9. **Pseudonimizado ainda é pessoal.** Um IP embaralhado (hash) continua sendo dado pessoal enquanto der para ligá-lo à pessoa (art. 12 e art. 13, § 4º). Só é anônimo o que não tem volta (art. 5º, III).
10. **Dado público não é livre** (art. 7º, §§ 3º e 4º). Dado que a USP publica, como professor de uma turma, pode ser usado só para a finalidade que justificou a publicação, com boa-fé.

## O que nunca vai para o repositório

Nome, foto, e-mail, telefone, NUSP ou qualquer dado de aluno, ex-aluno ou professor que identifique a pessoa. Também não vão segredos (chaves e tokens). Para dados de exemplo e testes, use valores inventados e evidentes.

## Checklist do PR

Quando a funcionalidade guarda ou mostra dado de pessoa, o PR responde:

- Que dados, para quê e com qual base legal?
- Quem vê e quem muda (público, a própria pessoa, a entidade, a gestão)?
- Onde fica guardado e por quanto tempo?
- Como a pessoa vê, corrige e apaga o que é dela?
- Há texto livre ou foto? Como se evita dado sensível ou de terceiros?
