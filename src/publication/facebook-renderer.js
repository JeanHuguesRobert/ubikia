import { createHash } from 'node:crypto';
import { parseFormattedInline } from '../substack-publisher.js';

const sha = value => createHash('sha256').update(value, 'utf8').digest('hex');

// A deliberately bounded Markdown-body projection. Preserve line boundaries,
// list numbers and raw URLs; reuse the existing inline parser without changing
// its Substack behavior. No network, editorial judgment or browser effects.
// Mathematical characters are a text approximation, not native
// formatting. Preserve identifiers, protected URL placeholders and accents.
function stylize(text, style) {
  if ([...text].length > 160) return text;
  const [upper, lower, digit] = style === 'bold'
    ? [0x1d5d4, 0x1d5ee, 0x1d7ec] : [0x1d434, 0x1d44e, null];
  const protectedToken = /\u0001\d+\u0002|https?:\/\/[^\s]+|[#@][\p{L}\p{M}\p{N}_.-]+/giu;
  const letters = segment => segment.replace(/\p{Script=Latin}\p{M}*/gu, cluster => {
    const [base, ...marks] = [...cluster.normalize('NFD')];
    const cp = base.codePointAt(0);
    const target = cp >= 65 && cp <= 90 ? upper + cp - 65
      : cp >= 97 && cp <= 122 ? lower + cp - 97 : null;
    // The mathematical serif italic h is U+210E, not the unassigned U+1D455.
    // Avoid sans-serif italic: none of its 52 glyphs is installed on Fracta2.
    const glyph = style === 'italic' && cp === 0x68 ? 0x210e : target;
    return glyph === null ? cluster : String.fromCodePoint(glyph) + marks.join('');
  }).replace(/[0-9]/g, c => digit === null ? c : String.fromCodePoint(digit + Number(c)));
  let result = '', offset = 0;
  for (const match of text.matchAll(protectedToken)) {
    result += letters(text.slice(offset, match.index)) + match[0];
    offset = match.index + match[0].length;
  }
  return result + letters(text.slice(offset));
}

function renderFacebook(markdown, enriched) {
  if (typeof markdown !== 'string' || !markdown.trim()) throw Error('facebook_body_required');
  if (/[\u0001\u0002]/.test(markdown)) throw Error('facebook_control_unsupported');
  if (/^---\r?\n/.test(markdown)) throw Error('facebook_body_only');
  // Protect raw URLs before the legacy inline parser can interpret their
  // asterisks as emphasis. Explicit links with complex syntax are rejected
  // rather than silently changing the destination or label.
  const inline = (line, heading = false) => {
    if (/!\[|\]\s*\[|\[[^\]]+\]:|<\/?[a-z][^>]*>/i.test(line)) throw Error('facebook_inline_unsupported');
    const urls = [];
    const protectedLine = line.replace(/\[[^\]\n]+\]\(https?:\/\/[^\s]+\)|https?:\/\/[^\s<>]+/gi, token => {
      if (token.startsWith('[')) {
        const m = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s()]+)\)$/i);
        if (!m || /[*_`\[\]\\]/.test(m[1])) throw Error('facebook_link_complex');
        return token;
      }
      const marker = '\u0001' + urls.length + '\u0002';
      urls.push(token);
      return marker;
    });
    const nodes = parseFormattedInline(protectedLine);
    const renderNode = (node, decorate) => {
      const link = node.marks?.find(mark => mark.type === 'link');
      if (link) {
        const url = link.attrs.href;
        if (!/^https?:\/\//i.test(url)) throw Error('facebook_link_unsupported');
        return node.text === url ? url : node.text + ' (' + url + ')';
      }
      if (node.marks?.some(mark => ['strong', 'em'].includes(mark.type))) {
        if (/^\s|\s$|\*/.test(node.text) || !node.text) throw Error('facebook_emphasis_complex');
      }
      if (decorate && !node.marks?.some(mark => mark.type === 'code')) {
        const strong = node.marks?.some(mark => mark.type === 'strong');
        const em = node.marks?.some(mark => mark.type === 'em');
        if (heading || strong || em) return stylize(node.text, heading || strong ? 'bold' : 'italic');
      }
      return node.text;
    };
    const result = nodes.map(node => renderNode(node, false)).join('');
    if (/[*`]|(?:^|\s)_[^_]+_(?=\s|$|[.,;!?])|\[[^\]]+\]\(/.test(result)) throw Error('facebook_inline_unsupported');
    const decorated = enriched ? nodes.map(node => renderNode(node, true)).join('') : result;
    return decorated.replace(/\u0001(\d+)\u0002/g, (_, i) => urls[Number(i)]);
  };
  const text = markdown.replace(/\r\n/g, '\n').split('\n').map(line => {
    if (enriched && /^ {0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) return '──────────';
    if (enriched && /^ {0,3}>\s*[^>\s]/.test(line)) return '│ ' + inline(line.replace(/^ {0,3}> ?/, ''));
    if (/^\s*(?:```|~~~|!\[|\||>|(?:[-*_]\s*){3,}$)/.test(line)) throw Error('facebook_block_unsupported');
    const heading = line.match(/^ {0,3}#{1,6}\s+(.+)$/);
    if (heading) return inline(heading[1], true);
    const bullet = line.match(/^(\s*)[-+*]\s+(.*)$/);
    if (bullet) return bullet[1] + '• ' + inline(bullet[2]);
    return inline(line);
  }).join('\n');
  return { schema: enriched ? 'ubikia.facebook-enriched/v1' : 'ubikia.facebook-plain/v1',
    profile: enriched ? 'facebook.enriched' : 'facebook.plain',
    source_sha256: sha(markdown), text, text_sha256: sha(text), publication: 'not_submitted' };
}

export function renderFacebookPlain(markdown) {
  return renderFacebook(markdown, false);
}

export function renderFacebookEnriched(markdown) {
  return renderFacebook(markdown, true);
}
