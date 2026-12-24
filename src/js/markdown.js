export const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Supports paragraphs, **bold** and [links](url).
export const paragraphs = (text) =>
  text
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .map((p) =>
      esc(p.trim())
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a class="link external" href="$2">$1</a>')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    );
