import { createHash } from 'node:crypto';
import { parseFormattedInline } from '../substack-publisher.js';

const sha = value => createHash('sha256').update(value, 'utf8').digest('hex');

// A deliberately bounded Markdown-body projection. Preserve line boundaries,
// list numbers and raw URLs; reuse the existing inline parser without changing
// its Substack behavior. No network, editorial judgment or browser effects.
export function renderFacebookPlain(markdown) {
  if (typeof markdown !== 'string' || !markdown.trim()) throw Error('facebook_body_required');
  if (/[\u0001\u0002]/.test(markdown)) throw Error('facebook_control_unsupported');
  if (/^---\r?\n/.test(markdown)) throw Error('facebook_body_only');
  // Protect raw URLs before the legacy inline parser can interpret their
  // asterisks as emphasis. Explicit links with complex syntax are rejected
  // rather than silently changing the destination or label.
  const inline = line => {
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
    const result = parseFormattedInline(protectedLine).map(node => {
      const link = node.marks?.find(mark => mark.type === 'link');
      if (link) {
        const url = link.attrs.href;
        if (!/^https?:\/\//i.test(url)) throw Error('facebook_link_unsupported');
        return node.text === url ? url : node.text + ' (' + url + ')';
      }
      if (node.marks?.some(mark => ['strong', 'em'].includes(mark.type))) {
        if (/^\s|\s$|\*/.test(node.text) || !node.text) throw Error('facebook_emphasis_complex');
      }
      return node.text;
    }).join('');
    if (/[*`]|(?:^|\s)_[^_]+_(?=\s|$|[.,;!?])|\[[^\]]+\]\(/.test(result)) throw Error('facebook_inline_unsupported');
    return result.replace(/\u0001(\d+)\u0002/g, (_, i) => urls[Number(i)]);
  };
  const text = markdown.replace(/\r\n/g, '\n').split('\n').map(line => {
    if (/^\s*(?:```|~~~|!\[|\||>|(?:[-*_]\s*){3,}$)/.test(line)) throw Error('facebook_block_unsupported');
    const heading = line.match(/^ {0,3}#{1,6}\s+(.+)$/);
    if (heading) return inline(heading[1]);
    const bullet = line.match(/^(\s*)[-+*]\s+(.*)$/);
    if (bullet) return bullet[1] + '• ' + inline(bullet[2]);
    return inline(line);
  }).join('\n');
  return { schema: 'ubikia.facebook-plain/v1', profile: 'facebook.plain',
    source_sha256: sha(markdown), text, text_sha256: sha(text), publication: 'not_submitted' };
}
