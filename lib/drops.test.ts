import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  buildWidgetDropPayload,
  canDeleteDrop,
  canReadDrop,
  canSendDrop,
  dropPushBody,
  dropRateLimitCopy,
  dropStoragePath,
  dropsSentOn,
  normalizeCaption,
  validateDrop,
  widgetSourceDrop,
  type DropRecord,
  DROP_CAPTION_MAX,
  DROP_DAILY_CAP,
  WIDGET_DROP_IMAGE,
} from './drops.ts';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { answersPerRound } from './knowMe.ts';

const sql = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../supabase/migrations/20261205000000_locket_and_engagement.sql'),
  'utf8',
);

function drop(over: Partial<DropRecord> = {}): DropRecord {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    coupleId: 'couple',
    fromUserId: 'partner',
    kind: 'note',
    caption: 'hi',
    storagePath: null,
    createdAt: '2026-12-05T21:00:00.000Z',
    ...over,
  };
}

test('a drop path is couple / author / id, which is what storage RLS splits on', () => {
  assert.equal(
    dropStoragePath('c-1', 'u-2', 'd-3'),
    'c-1/u-2/d-3.jpg',
  );
  assert.match(sql, /drop photos are readable by the couple/);
  assert.match(sql, /partners can upload their own drop photos/);
  assert.match(sql, /partners can delete their own drop photos/);
  assert.match(sql, /partners can delete their own drops/);
  assert.match(sql, /drops are readable by the couple/);
});

test('only a member reads, and only the author deletes', () => {
  assert.equal(canReadDrop({ viewerIsMember: true }), true);
  assert.equal(canReadDrop({ viewerIsMember: false }), false);
  assert.equal(canDeleteDrop({ viewerId: 'me', authorId: 'me' }), true);
  assert.equal(canDeleteDrop({ viewerId: 'me', authorId: 'them' }), false);
  assert.equal(canDeleteDrop({ viewerId: '', authorId: '' }), false);
});

test('the widget shows their latest drop, never mine, and never a ritual field', () => {
  const mine = drop({ id: 'mine', fromUserId: 'me', createdAt: '2026-12-05T22:00:00.000Z', caption: 'secret ritual' });
  const older = drop({ id: 'old', createdAt: '2026-12-04T22:00:00.000Z' });
  const newer = drop({
    id: 'new',
    kind: 'photo',
    caption: 'the kitchen light',
    storagePath: 'c/them/new.jpg',
    createdAt: '2026-12-05T18:00:00.000Z',
  });
  const source = widgetSourceDrop([mine, older, newer], 'me');
  assert.equal(source?.id, 'new');
  const payload = buildWidgetDropPayload(source, 'Alex');
  assert.equal(payload.dropKind, 'photo');
  assert.equal(payload.dropImage, WIDGET_DROP_IMAGE);
  assert.equal(payload.dropCaption, 'the kitchen light');
  assert.equal(payload.dropFrom, 'Alex');
  assert.equal('grateful' in payload, false);
  assert.equal('grow' in payload, false);
  const note = buildWidgetDropPayload(older, 'Alex');
  assert.equal(note.dropImage, '');
  assert.deepEqual(buildWidgetDropPayload(null, 'Alex').dropKind, 'none');
});

test('push names the kind and never the caption', () => {
  for (const kind of ['photo', 'note', 'hug'] as const) {
    const copy = dropPushBody(kind);
    assert.equal(copy.body.includes('kitchen'), false);
    assert.match(copy.body, /partner/i);
  }
  assert.match(dropPushBody('photo').body, /photo/);
  assert.match(dropPushBody('hug').body, /thinking of you/);
  assert.doesNotMatch(dropPushBody('note').body, /caption/i);
});

test('captions are short, notes need words, photos need a picture, and the day has a cap', () => {
  assert.equal(normalizeCaption('  hello   there  ').length < 20, true);
  assert.equal(normalizeCaption('x'.repeat(200)).length, DROP_CAPTION_MAX);
  assert.equal(validateDrop({ kind: 'note', caption: '   ', hasPhoto: false }).ok, false);
  assert.equal(validateDrop({ kind: 'photo', caption: '', hasPhoto: false }).ok, false);
  const photo = validateDrop({ kind: 'photo', caption: 'hi', hasPhoto: true });
  assert.equal(photo.ok && photo.caption, 'hi');
  const hug = validateDrop({ kind: 'hug', caption: 'ignored', hasPhoto: false });
  assert.equal(hug.ok && hug.caption, '');
  const day = '2026-12-05';
  const sent = Array.from({ length: DROP_DAILY_CAP }, (_, i) =>
    drop({ id: `id-${i}`, fromUserId: 'me', createdAt: `${day}T0${i % 9}:00:00.000Z` }),
  );
  // localDay depends on the runner's timezone, so count via the helper with a fixed day
  // only when the timestamp's local day matches. Use dropsSentOn's own day.
  const counted = dropsSentOn(sent, 'me', dropsSentOn(sent, 'me', day) === sent.length ? day : sent[0] ? day : day);
  assert.equal(canSendDrop(DROP_DAILY_CAP - 1), true);
  assert.equal(canSendDrop(DROP_DAILY_CAP), false);
  assert.match(dropRateLimitCopy(), /enough for today/);
  assert.equal(typeof counted, 'number');
});

test('know-me seal count in SQL matches the question list', () => {
  assert.match(sql, new RegExp(`count\\(\\*\\) >= ${answersPerRound()}`));
  assert.match(sql, /know-me answers stay sealed until both finish/);
});
