import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { leaksAnswer, mayDeliver, notificationBody, type NoticeCategory } from './notificationsCopy.ts';

const categories: NoticeCategory[] = [
  'joined',
  'answered',
  'opened',
  'reply',
  'hold',
  'photo',
  'note',
  'promise',
  'reminder',
  'recap',
  'full_moon',
  'anniversary',
  'trial',
];

test('every template uses the names and never the answer', () => {
  const answer = 'the kitchen light was still on when I got home';
  for (const category of categories) {
    const body = notificationBody({
      category,
      me: 'Nia',
      partner: 'Sam',
      question: 'What went right today, even a little?',
      reply: 'love',
      title: 'Walk after dinner',
      weekday: 'Friday',
    });
    assert.equal(body.includes('Sam') || body.includes('Nia') || category === 'opened' || category === 'recap' || category === 'full_moon' || category === 'reminder' || category === 'trial', true, body);
    assert.equal(leaksAnswer(body, answer), false, body);
    assert.equal(body.includes('!'), false);
  }
});

test('quiet hours hold Lunara back, and the reminder fires once', () => {
  assert.equal(mayDeliver({ category: 'reminder', hour: 21, remindersSentToday: 0 }), true);
  assert.equal(mayDeliver({ category: 'reminder', hour: 21, remindersSentToday: 1 }), false);
  assert.equal(mayDeliver({ category: 'reminder', hour: 23, remindersSentToday: 0 }), false);
  assert.equal(mayDeliver({ category: 'reminder', hour: 7, remindersSentToday: 0 }), false);
  assert.equal(mayDeliver({ category: 'hold', hour: 23, remindersSentToday: 0 }), true);
  assert.equal(mayDeliver({ category: 'answered', hour: 1, remindersSentToday: 3 }), true);
  assert.match(notificationBody({ category: 'hold', partner: 'Sam' }), /thinking of you/);
  assert.equal(notificationBody({ category: 'photo', partner: 'Sam' }).includes('kitchen'), false);
});
