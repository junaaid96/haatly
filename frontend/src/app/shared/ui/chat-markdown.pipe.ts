import { Pipe, PipeTransform } from '@angular/core';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Renders the tiny Markdown subset LLMs use in chat (bold, italics, inline code, bullet/numbered lists)
 * into safe HTML. Input is escaped first; Angular's sanitizer still runs on [innerHTML].
 */
@Pipe({ name: 'chatMarkdown' })
export class ChatMarkdownPipe implements PipeTransform {
  transform(text: string | null | undefined): string {
    if (!text) return '';
    const inline = (s: string) =>
      escape(s.replace(/\\(["\\])/g, '$1'))
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<em>$2</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>');
    const out: string[] = [];
    let list: 'ul' | 'ol' | null = null;
    const close = () => {
      if (list) out.push(`</${list}>`);
      list = null;
    };
    for (const raw of text.split('\n')) {
      const line = raw.trim();
      const bullet = /^[-*•]\s+(.*)$/.exec(line);
      const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
      if (bullet || numbered) {
        const kind = bullet ? 'ul' : 'ol';
        if (list !== kind) {
          close();
          out.push(`<${kind}>`);
          list = kind;
        }
        out.push(`<li>${inline((bullet ?? numbered)![1])}</li>`);
      } else {
        close();
        if (line) out.push(`<p>${inline(line.replace(/^#+\s*/, ''))}</p>`);
      }
    }
    close();
    return out.join('');
  }
}
