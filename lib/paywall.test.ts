import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { DEFAULT_TRIAL_DAYS } from './pricing.ts';
import {
  cancelWhere,
  defaultPlanType,
  isDeclinePackage,
  parsePaywallVariant,
  paywallCta,
  paywallSteps,
  planCard,
  planSortKey,
  purchaseGate,
  renewalDisclosure,
  resolvePaywallExperiment,
  resolvePaywallVariant,
  trialTimeline,
  type PaywallVariant,
  type StorePlatform,
} from './paywall.ts';
import { deletionKeepsBilling, subscriptionTerms } from './billingCopy.ts';

test('offering metadata picks the layout, then a remote flag, then the multi-step default', () => {
  assert.equal(resolvePaywallVariant({ offeringMetadata: { paywall_variant: 'simple' } }), 'simple');
  assert.equal(resolvePaywallVariant({ offeringMetadata: { paywallVariant: 'steps' } }), 'steps');
  assert.equal(
    resolvePaywallVariant({
      offeringMetadata: { paywall_variant: 'nope' },
      remoteFlag: 'simple',
    }),
    'simple',
  );
  assert.equal(resolvePaywallVariant({ remoteFlag: 'steps' }), 'steps');
  assert.equal(resolvePaywallVariant({}), 'steps');
  assert.equal(parsePaywallVariant('honest'), 'steps');
  assert.equal(parsePaywallVariant('single'), 'simple');
});

test('annual is the default and sorts ahead of weekly; monthly is unlisted', () => {
  assert.equal(defaultPlanType(['WEEKLY', 'ANNUAL']), 'ANNUAL');
  assert.equal(defaultPlanType(['WEEKLY']), 'WEEKLY');
  assert.equal(defaultPlanType(['MONTHLY']), null);
  assert.equal(planSortKey('ANNUAL'), 0);
  assert.equal(planSortKey('WEEKLY'), 1);
  assert.equal(planSortKey('MONTHLY'), null);
});

test('the billed price is the prominent line on a yearly plan', () => {
  const card = planCard({
    packageType: 'ANNUAL',
    priceString: '$48',
    perWeekString: '$0.92',
    trialLabel: '14-day free trial',
    yearlySaving: 69,
  });
  assert.equal(card.billed, '$48/year');
  assert.equal(card.billed.includes('week'), false);
  assert.match(card.detail, /\$0\.92\/week/);
  assert.match(card.detail, /Save 69%/);
  assert.equal(card.badge, 'Best value');
  const weekly = planCard({
    packageType: 'WEEKLY',
    priceString: '$2.99',
    trialLabel: null,
    yearlySaving: null,
  });
  assert.equal(weekly.billed, '$2.99/week');
});

const variants: PaywallVariant[] = ['steps', 'simple'];
const platforms: StorePlatform[] = ['ios', 'android'];

test('each variant, trial, platform, and pairing combination stays honest', () => {
  for (const variant of variants) {
    for (const trialEligible of [true, false]) {
      for (const platform of platforms) {
        for (const paired of [true, false]) {
          const steps = paywallSteps(variant, trialEligible);
          if (variant === 'simple') assert.deepEqual(steps, ['plans']);
          else if (trialEligible) assert.deepEqual(steps, ['value', 'timeline', 'plans']);
          else assert.deepEqual(steps, ['value', 'plans']);

          const timeline = trialEligible
            ? trialTimeline({
                trialDays: 14,
                billedPrice: '$48/year',
                reminderLeadDays: 3,
                remindersOn: true,
              })
            : null;
          if (trialEligible) {
            assert.equal(timeline?.[2]?.label, 'Day 14');
            assert.match(timeline?.[2]?.title ?? '', /\$48\/year/);
          } else {
            assert.equal(timeline, null);
          }

          const disclosure = renewalDisclosure({
            priceString: '$48',
            periodNoun: 'year',
            trialPhrase: trialEligible ? '14-day free trial' : null,
            platform,
          });
          assert.match(disclosure, /App Store/);
          assert.match(disclosure, /Google Play/);
          assert.doesNotMatch(disclosure, /Apple ID settings/);
          assert.doesNotMatch(disclosure, /iOS Account Settings/);
          if (trialEligible) assert.match(disclosure, /14-day free trial/);
          else assert.doesNotMatch(disclosure, /free trial/);

          const gate = purchaseGate({ canPurchase: paired });
          assert.equal(gate.enabled, paired);
          assert.equal(gate.notice === null, paired);

          const cta = paywallCta({
            trialLabel: trialEligible ? '14-day free trial' : null,
            billed: '$48/year',
          });
          if (trialEligible) assert.equal(cta, 'Start 14-day free trial');
          else assert.equal(cta, 'Subscribe — $48/year');

          const where = cancelWhere(platform);
          assert.match(where, /App Store/);
          assert.match(where, /Google Play/);
        }
      }
    }
  }
});

test('terms follow the store when it answers, and otherwise say 7 days', () => {
  assert.equal(DEFAULT_TRIAL_DAYS, 7);
  const fallback = subscriptionTerms();
  assert.match(fallback, /7-day/);
  assert.match(fallback, /\$2\.99/);
  assert.match(fallback, /\$29\.99/);
  assert.match(fallback, /both/);
  assert.doesNotMatch(fallback, /21-day/);
  assert.doesNotMatch(fallback, /\$48/);
  assert.match(fallback, /Apple ID or Google Play/);
  const fromStore = subscriptionTerms({
    weeklyPrice: '€3.49',
    yearlyPrice: '€49',
    trialDays: 7,
    platform: 'android',
  });
  assert.match(fromStore, /7-day/);
  assert.match(fromStore, /€49/);
  assert.match(deletionKeepsBilling('ios'), /App Store or Google Play/);
  assert.match(deletionKeepsBilling('android'), /App Store or Google Play/);
  assert.doesNotMatch(deletionKeepsBilling('ios'), /Apple ID subscription/);
});

test('experiment metadata names trial length, price, and the decline offer', () => {
  const experiment = resolvePaywallExperiment({
    offeringMetadata: { paywall_variant: 'simple', trial_arm: '14', price_arm: '39.99', decline_offer: 'off' },
  });
  assert.equal(experiment.variant, 'simple');
  assert.equal(experiment.trialArm, 14);
  assert.equal(experiment.priceArm, '39.99');
  assert.equal(experiment.declineOffer, false);
  assert.equal(resolvePaywallExperiment({}).declineOffer, true);
  assert.equal(isDeclinePackage('lunara_premium_yearly_first_year'), true);
  assert.equal(isDeclinePackage('lunara_premium_yearly'), false);
});

test('a timeline is not invented when the store offers no trial', () => {
  assert.equal(trialTimeline({ trialDays: 0, billedPrice: '$48/year', reminderLeadDays: 3, remindersOn: false }), null);
  assert.equal(paywallCta({ trialLabel: null, billed: null }), 'Choose a plan');
});
