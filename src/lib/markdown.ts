// Leitor de um subconjunto pequeno de Markdown, usado nos textos das páginas de conteúdo.
// Fica fora das telas para que site e app desenhem os mesmos blocos, cada um do seu jeito.
//
// O que entende:
//   ## Título de seção        ### Subtítulo        (# vira ##: o título da página já é o h1)
//   - item de lista           * item de lista
//   **negrito**               [texto do link](https://... | mailto:... | /rota-do-site)
//   linha em branco separa parágrafos; linhas seguidas viram um parágrafo só.
// O resto aparece como texto comum. Link com outro tipo de endereço (como javascript:)
// vira texto, para que um texto editado no banco não consiga rodar código no site.

export type Inline =
  | { type: 'text'; text: string; bold: boolean }
  | { type: 'link'; text: string; href: string; bold: boolean };

export type Block =
  | { type: 'heading'; level: 2 | 3; content: Inline[] }
  | { type: 'paragraph'; content: Inline[] }
  | { type: 'list'; items: Inline[][] };

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];

  const flush = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: 'paragraph', content: parseInline(paragraph.join(' ')) });
      paragraph = [];
    }
    if (list.length > 0) {
      blocks.push({ type: 'list', items: list.map(parseInline) });
      list = [];
    }
  };

  for (const rawLine of source.replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim();
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    const item = /^[-*]\s+(.*)$/.exec(line);

    if (line === '') {
      flush();
    } else if (heading) {
      flush();
      blocks.push({
        type: 'heading',
        level: heading[1].length === 3 ? 3 : 2,
        content: parseInline(heading[2]),
      });
    } else if (item) {
      if (paragraph.length > 0) flush();
      list.push(item[1]);
    } else if (list.length > 0 && rawLine.startsWith('  ')) {
      // Linha recuada logo depois de um item continua o mesmo item.
      list[list.length - 1] += ` ${line}`;
    } else {
      if (list.length > 0) flush();
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}

export function parseInline(text: string): Inline[] {
  const result: Inline[] = [];
  // Divide primeiro pelo negrito; dentro de cada pedaço, procura os links.
  text.split(/(\*\*[^*]+\*\*)/).forEach((part) => {
    if (part === '') return;
    const bold = part.length > 4 && part.startsWith('**') && part.endsWith('**');
    const inner = bold ? part.slice(2, -2) : part;
    const linkPattern = /\[([^\]]+)\]\(([^)\s]+)\)/g;
    let last = 0;
    for (const match of inner.matchAll(linkPattern)) {
      const index = match.index ?? 0;
      if (index > last) result.push({ type: 'text', text: inner.slice(last, index), bold });
      const [whole, label, href] = match;
      result.push(
        isSafeHref(href)
          ? { type: 'link', text: label, href, bold }
          : { type: 'text', text: whole, bold },
      );
      last = index + whole.length;
    }
    if (last < inner.length) result.push({ type: 'text', text: inner.slice(last), bold });
  });
  return result;
}

// Endereços aceitos: páginas na web (https/http), e-mail e rotas do próprio site ("/menu").
export function isSafeHref(href: string): boolean {
  return /^(https?:\/\/|mailto:)/i.test(href) || /^\/(?!\/)/.test(href);
}

// Texto puro, sem marcação, para descrições e leitores de tela.
export function toPlainText(content: Inline[]): string {
  return content.map((part) => part.text).join('');
}
