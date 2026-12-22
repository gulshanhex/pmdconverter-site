import test from 'node:test';
import assert from 'node:assert/strict';
import { isPublicationDue } from '../src/config/publication.mjs';
const instant = Date.parse('2026-12-25T00:00:00Z');
test('scheduled publication is hidden until its exact date, then eligible', () => {
  const article = { pubDate: '2026-12-25', draft: false };
  assert.equal(isPublicationDue(article, instant - 1), false);
  assert.equal(isPublicationDue(article, instant), true);
  assert.equal(isPublicationDue(article, instant + 1), true);
});
test('legacy dates remain supported; draft, unset and invalid dates cannot publish', () => {
  assert.equal(isPublicationDue({ published: new Date('2026-12-22') }, instant), true);
  assert.equal(isPublicationDue({ pubDate: '2026-12-22', draft: true }, instant), false);
  assert.equal(isPublicationDue({ pubDate: 'invalid' }, instant), false);
  assert.equal(isPublicationDue({}, instant), false);
  assert.equal(isPublicationDue({ published: '2026-12-22', pubDate: '2027-01-01' }, instant), false);
});
