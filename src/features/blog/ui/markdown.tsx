import { createElement } from 'react';
import { marked } from 'marked';
import { ReactParser, ReactRenderer } from 'marked-react';

import { AdditionDemo } from './addition-demo';
import type { Section } from './contents';
import { CopyCode } from './copy-code';
import styles from './article.module.css';

export type RenderedArticle = ReturnType<typeof renderArticle>;

// Keep the Markdown parser on the server. Build the outline and heading IDs
// in the same pass, so e.g. a heading inside a code example never becomes a link.
export function renderArticle(source: string) {
  const sections: Section[] = [];
  const renderer = new ReactRenderer({
    renderer: {
      heading(title, level) {
        if (level !== 2)
          return createElement(`h${level}`, { key: this.elementId }, title);
        const id = `section-${sections.length + 1}`;
        sections.push({ id, title });
        return (
          <h2 key={id} id={id}>
            <span aria-hidden>{String(sections.length).padStart(2, '0')}</span>
            {title}
          </h2>
        );
      },
      code(value, lang) {
        const code = String(value);
        if (lang === 'addition') return <AdditionDemo key={this.elementId} />;
        const label =
          lang === 'typescript'
            ? 'TypeScript'
            : lang === 'lean'
              ? 'Lean 4'
              : lang;
        return (
          <figure key={this.elementId} className={styles.code}>
            <figcaption>
              <span>{label}</span>
              <CopyCode code={code} />
            </figcaption>
            <pre>
              <code>{code}</code>
            </pre>
          </figure>
        );
      },
      table(children) {
        return (
          <div key={this.elementId} className="my-7 overflow-auto">
            <table>{children}</table>
          </div>
        );
      },
    },
  });
  const content = new ReactParser({ renderer }).parse(marked.lexer(source));
  return { content: <div className={styles.prose}>{content}</div>, sections };
}
