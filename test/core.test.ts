import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fetchGames, parseGames } from '../src/games.ts';
import { texts } from '../src/i18n.ts';
import { Store } from '../src/store.ts';

const sample = {
  id: 1, title: 'Cool Game (Epic Games) Giveaway', worth: '$19.99', platforms: 'PC, Epic Games Store',
  open_giveaway_url: 'https://example.com/g', end_date: '2030-01-01 00:00:00', status: 'Active',
};

test('parses a giveaway', () => {
  const [game] = parseGames([sample]);
  assert.equal(game!.title, 'Cool Game (Epic Games)');
  assert.equal(game!.store, 'Epic Games');
  assert.equal(game!.ends, 1893456000);
});

test('drops unsafe or broken entries', () => {
  assert.deepEqual(parseGames([{ ...sample, open_giveaway_url: 'javascript:x' }, null, {}]), []);
  assert.deepEqual(parseGames({ status: 0 }), []);
});

test('handles empty and failed responses', async () => {
  const empty = (() => Promise.resolve(new Response('{}', { status: 201 }))) as typeof fetch;
  const broken = (() => Promise.resolve(new Response('', { status: 500 }))) as typeof fetch;
  assert.deepEqual(await fetchGames(empty), []);
  await assert.rejects(fetchGames(broken), /500/);
});

test('stores settings and picks language', () => {
  const path = join(mkdtempSync(join(tmpdir(), 'fg-')), 'data.json');
  const store = new Store(path);
  store.guilds.g = { channelId: 'c', lang: 'tr', sent: [1] };
  store.save();
  assert.deepEqual(new Store(path).guilds.g!.sent, [1]);
  assert.equal(texts('tr').free, 'BEDAVA');
  assert.equal(texts('de').free, 'FREE');
});
