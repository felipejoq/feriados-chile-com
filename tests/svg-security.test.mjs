import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// Exercise the exact transitive dependency that Astro uses for SVG optimization.
const requireFromAstro = createRequire(import.meta.resolve('astro'));
const requireFromSvgo = createRequire(requireFromAstro.resolve('svgo'));
const { optimize } = requireFromAstro('svgo');
const { parse, stringify } = requireFromSvgo('css-what');

test('SVG optimization preserves selector styling, geometry and gradient references', () => {
  const input = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g"><stop stop-color="red"/><stop offset="1" stop-color="blue"/></linearGradient></defs><style>.holiday > rect[data-kind="national"] {fill:url(#g)} .holiday circle {fill:#00ff00}</style><g class="holiday"><rect data-kind="national" width="80" height="40"/><circle cx="50" cy="70" r="20"/></g></svg>';
  const { data } = optimize(input);
  assert.match(data, /viewBox="0 0 100 100"/);
  assert.match(data, /d="M0 0h80v40H0z"/);
  assert.match(data, /<circle cx="50" cy="70" r="20" style="fill:#0f0"/);
  const gradient = data.match(/<linearGradient id="([^"]+)"/);
  assert.ok(gradient);
  assert.ok(data.includes(`fill:url(#${gradient[1]})`));
});

test('CSS serialization escapes structural delimiters instead of escaping the selector scope', () => {
  const tokens = [[{ type: 'tag', name: 'x{color:red}', namespace: null }]];
  assert.equal(stringify(tokens), 'x\\{color\\:red\\}');
  assert.deepEqual(parse(stringify(tokens)), tokens);
  assert.throws(() => parse('{color:red}'));
});

test('deep CSS selectors parse and serialize without a stack overflow', () => {
  const selector = ':not('.repeat(12000) + 'a' + ')'.repeat(12000);
  assert.equal(stringify(parse(selector)), selector);
});
