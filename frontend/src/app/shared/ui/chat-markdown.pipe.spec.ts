import { ChatMarkdownPipe } from './chat-markdown.pipe';

describe('ChatMarkdownPipe', () => {
  const pipe = new ChatMarkdownPipe();

  it('renders bold text and bullet lists', () => {
    const html = pipe.transform('Here you go:\n- **Aurum Buds Pro**: $99\n- Kestrel Mouse');
    expect(html).toBe('<p>Here you go:</p><ul><li><strong>Aurum Buds Pro</strong>: $99</li><li>Kestrel Mouse</li></ul>');
  });

  it('escapes HTML from the model', () => {
    expect(pipe.transform('<img src=x onerror=alert(1)>')).toBe('<p>&lt;img src=x onerror=alert(1)&gt;</p>');
  });

  it('handles numbered lists and escaped quotes', () => {
    expect(pipe.transform('1. Lumen 24\\" monitor')).toBe('<ol><li>Lumen 24&quot; monitor</li></ol>');
  });
});
