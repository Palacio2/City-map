export interface PageTexts { readonly title: string; readonly description: string }

/** Changes the tag from index.html or adds a missing one; null removes it. */
export function setTag(tag: 'meta' | 'link', name: [attribute: string, value: string], content: string | null): void {
  const [attribute, value] = name;
  let node = document.head.querySelector(`${tag}[${attribute}="${value}"]`);
  if (content === null) { node?.remove(); return; }
  if (!node) {
    node = document.createElement(tag);
    node.setAttribute(attribute, value);
    document.head.append(node);
  }
  node.setAttribute(tag === 'link' ? 'href' : 'content', content);
}

let defaults: PageTexts | null = null;
const pages: PageTexts[] = [];

function show(): void {
  const texts = pages.at(-1) ?? defaults;
  if (!texts) return;
  document.title = texts.title;
  setTag('meta', ['name', 'description'], texts.description);
  setTag('meta', ['property', 'og:title'], texts.title);
  setTag('meta', ['property', 'og:description'], texts.description);
}

/** Texts of a page without its own. */
export function setDefaultTexts(texts: PageTexts): void {
  defaults = texts;
  show();
}

/** Texts of one page until the returned function is called. */
export function addPageTexts(texts: PageTexts): () => void {
  pages.push(texts);
  show();
  return () => {
    pages.splice(pages.indexOf(texts), 1);
    show();
  };
}
