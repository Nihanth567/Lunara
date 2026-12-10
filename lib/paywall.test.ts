import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  cancelWhere,
  p3Title,
  planSortKey,
  renewalDisclosure,
  shouldShowAbandonOffer,
  trialTimelineDays,
  defaultPlanType,
} from './paywall.ts';

test('P3 titles follow the more-of answer, with one fallback', () => {
  assert.equal(p3Title('busy'), 'More close moments on busy days, for both of you.');
  assert.equal(p3Title('distance'), 'Closer across the distance, for both of you.');
  assert.equal(p3Title('little'), 'Every little thing, kept for both of you.');
  assert.equal(p3Title('laugh'), 'More to laugh about, for both of you.');
  assert.equal(p3Title('real'), 'Room for the real stuff, for both of you.');
  assert.equal(p3Title('forward'), 'More to look forward to, for both of you.');
  assert.equal(p3Title(null), 'Lunara Plus, for both of you.');
});

test('day 5 and day 7 are weekdays counted from the start', () => {
  const monday = new Date(2026, 11, 7);
  const days = trialTimelineDays(monday);
  assert.equal(days.day5Weekday, 'Saturday');
  assert.equal(days.day7Weekday, 'Monday');
  const friday = new Date(2026, 11, 4);
  const fromFriday = trialTimelineDays(friday);
  assert.equal(fromFriday.day5Weekday, 'Wednesday');
  assert.equal(fromFriday.day7Weekday, 'Friday');
});

test('the abandon offer is shown at most once', () => {
  assert.equal(shouldShowAbandonOffer(false), true);
  assert.equal(shouldShowAbandonOffer(true), false);
});

test('the renewal disclosure is the same sentence on iOS and Android', () => {
  const ios = renewalDisclosure({
    priceString: '$29.99',
    periodNoun: 'year',
    trialPhrase: '7 days free',
    platform: 'ios',
  });
  const android = renewalDisclosure({
    priceString: '$29.99',
    periodNoun: 'year',
    trialPhrase: '7 days free',
    platform: 'android',
  });
  assert.equal(ios, android);
  assert.equal(cancelWhere('ios'), cancelWhere('android'));
  assert.match(ios, /7 days free, then \$29\.99 per year/);
  assert.match(ios, /Renews automatically until cancelled/);
  assert.equal(defaultPlanType(['WEEKLY', 'ANNUAL']), 'ANNUAL');
  assert.equal(planSortKey('WEEKLY'), 1);
});
