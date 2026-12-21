#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { renderFacebookPlain, renderFacebookEnriched } from '../src/publication/facebook-renderer.js';

try {
  const { values, positionals } = parseArgs({
    options: { profile: { type: 'string', default: 'facebook.plain' },
      json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } },
    allowPositionals: true
  });
  if (values.help) {
    console.log('Usage: npm run facebook:render -- [--profile facebook.plain|facebook.enriched] [--json] [Markdown-body-file|-]');
  } else {
    if (positionals.length > 1) throw Error('facebook_one_input_required');
    const renderer = { 'facebook.plain': renderFacebookPlain,
      'facebook.enriched': renderFacebookEnriched }[values.profile];
    if (typeof renderer !== 'function' || !['facebook.plain','facebook.enriched'].includes(values.profile)) throw Error('facebook_profile_unknown');
    const result = renderer(readFileSync(!positionals[0] || positionals[0] === '-' ? 0 : positionals[0], 'utf8'));
    const size = { code_points: [...result.text].length, utf16_units: result.text.length };
    if (values.json) console.log(JSON.stringify({ ...result, size }, null, 2));
    else process.stdout.write(result.text);
  }
} catch (error) {
  console.error('ubikia facebook:render: ' + error.message);
  process.exitCode = 1;
}
