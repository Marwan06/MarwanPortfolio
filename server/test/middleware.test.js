import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, requireFields, validateUrl } from '../src/middleware.js';

test('requireFields accepts non-empty strings', () => {
  assert.doesNotThrow(() => requireFields({ name: 'Marwan' }, ['name']));
});

test('requireFields rejects absent and whitespace-only values', () => {
  assert.throws(() => requireFields({}, ['name']), (error) => error instanceof ApiError && error.status === 400);
  assert.throws(() => requireFields({ name: '  ' }, ['name']), /name is required/);
});

test('validateUrl accepts HTTP(S) and allows optional empty fields', () => {
  assert.doesNotThrow(() => validateUrl('https://example.com', 'url'));
  assert.doesNotThrow(() => validateUrl('', 'url', { optional: true }));
});

test('validateUrl rejects malformed or unsafe protocols', () => {
  assert.throws(() => validateUrl('javascript:alert(1)', 'url'), /valid http/);
  assert.throws(() => validateUrl('not a URL', 'url'), /valid http/);
});
