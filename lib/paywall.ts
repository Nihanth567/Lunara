/**
 * Which paywall a person sees, and the words on it.
 *
 * RevenueCat Experiments assign an offering. Each offering carries the same
 * products and a metadata flag, so the two layouts can be compared without a
 * new build. Prices and the trial length still come from the store.
 *
 * No countdown, no invented discount, no "continue free" — there is no free
 * product behind the gate. The billed amount is the prominent price.
 */

import { DEFAULT_TRIAL_DAYS } from './pricing.ts';

export type PaywallVariant = 'steps' | 'simple';

export type PaywallStep = 'value' | 'timeline' | 'plans';

export type StorePlatform = 'ios' | 'android' | 'web';

const VARIANT_KEYS = ['paywall_variant', 'paywallVariant'] as const;

export function parsePaywallVariant(value: unknown): PaywallVariant | null {
  if (value === 'steps' || value === 'simple') return value;
  if (value === 'a' || value === 'multi' || value === 'honest') return 'steps';
  if (value === 'b' || value === 'single') return 'simple';
  return null;
}

/**
 * Offering metadata wins, then an explicit remote flag, then the multi-step
 * layout. An unknown value is ignored rather than guessed into the other arm.
 */
export function resolvePaywallVariant(input: {
  offeringMetadata?: Record<string, unknown> | null;
  remoteFlag?: string | null;
}): PaywallVariant {
  const meta = input.offeringMetadata;
  if (meta) {
    for (const key of VARIANT_KEYS) {
      const parsed = parsePaywallVariant(meta[key]);
      if (parsed) return parsed;
    }
  }
  const fromFlag = parsePaywallVariant(input.remoteFlag);
  if (fromFlag) return fromFlag;
  return 'steps';
}

/** Annual, then weekly. Anything else is unlisted. */
export function planSortKey(packageType: string): number | null {
  if (packageType === 'ANNUAL') return 0;
  if (packageType === 'WEEKLY') return 1;
  return null;
}

/** Annual when the offering has it, otherwise weekly, otherwise nothing. */
export function defaultPlanType(packageTypes: string[]): string | null {
  if (packageTypes.includes('ANNUAL')) return 'ANNUAL';
  if (packageTypes.includes('WEEKLY')) return 'WEEKLY';
  return null;
}

/**
 * Steps for the multi-step layout. A plan with no trial skips the timeline —
 * there is nothing honest to put on it. The simple layout is one screen.
 */
export function paywallSteps(variant: PaywallVariant, trialEligible: boolean): PaywallStep[] {
  if (variant === 'simple') return ['plans'];
  return trialEligible ? ['value', 'timeline', 'plans'] : ['value', 'plans'];
}

export interface TimelineNode {
  id: 'today' | 'reminder' | 'billing';
  label: string;
  title: string;
  body: string;
}

/**
 * Today, a reminder, the day the charge happens. Days are counted from the
 * trial the store reported. The reminder is a promise we can keep: it uses
 * the same lead as the local notification, and it is optional.
 */
export function trialTimeline(input: {
  trialDays: number;
  billedPrice: string;
  reminderLeadDays: number;
  remindersOn: boolean;
}): TimelineNode[] | null {
  const days = Math.round(input.trialDays);
  if (!Number.isFinite(days) || days <= 0) return null;
  const lead = Math.max(1, Math.round(input.reminderLeadDays));
  const remindOn = Math.max(1, days - lead);
  const reminderBody = input.remindersOn
    ? `We'll remind you ${lead === 1 ? 'the day before' : `${lead} days before`} it ends. You can turn that off in Us.`
    : 'Optional. Turn on a reminder and we’ll tell you before it ends. The trial is the same either way.';
  return [
    {
      id: 'today',
      label: 'Today',
      title: 'Lunara opens for both of you',
      body: 'One subscription. Your partner never pays, and never sees this screen.',
    },
    {
      id: 'reminder',
      label: remindOn === 1 ? 'Day 1' : `Day ${remindOn}`,
      title: "We'll remind you",
      body: reminderBody,
    },
    {
      id: 'billing',
      label: `Day ${days}`,
      title: `You're charged ${input.billedPrice}`,
      body: 'Cancel before then and you will not be charged. No payment is due today.',
    },
  ];
}

/** Where a subscription is cancelled. The same sentence on both stores. */
export function cancelWhere(platform: StorePlatform): string {
  // Accepted so every caller names the platform it is running on, and so a
  // test can lock both of them to this sentence. Branching here is how a
  // build ends up telling an Android reviewer to open Apple ID settings.
  if (platform !== 'ios' && platform !== 'android' && platform !== 'web') {
    return 'your App Store or Google Play subscription settings';
  }
  return 'your App Store or Google Play subscription settings';
}

export function renewalDisclosure(input: {
  priceString: string;
  periodNoun: string;
  trialPhrase: string | null;
  platform: StorePlatform;
}): string {
  const price = `${input.priceString}/${input.periodNoun === 'year' ? 'year' : input.periodNoun === 'week' ? 'week' : input.periodNoun}`;
  const renewal = `Automatically renews every ${input.periodNoun} at ${input.priceString} until you cancel. Cancel anytime in ${cancelWhere(input.platform)}.`;
  const offer = input.trialPhrase
    ? `Lunara+ — one subscription covers both of you. ${input.trialPhrase}, then ${price}. ${renewal}`
    : `Lunara+ — one subscription covers both of you. ${price}. ${renewal}`;
  return offer;
}

export interface PlanCardModel {
  title: string;
  /** The amount and period that are actually billed. This is the large line. */
  billed: string;
  /** Saving and per-week equivalent. Always smaller than `billed`. */
  detail: string;
  badge: string | null;
}

/**
 * The yearly card leads with the yearly price. A per-week figure is allowed
 * only as secondary detail — Google Play treats a monthly-equivalent as the
 * most prominent price on an annual plan as a violation.
 */
export function planCard(input: {
  packageType: string;
  priceString: string;
  perWeekString?: string | null;
  trialLabel: string | null;
  yearlySaving: number | null;
}): PlanCardModel {
  if (input.packageType === 'ANNUAL') {
    const bits = [
      input.yearlySaving ? `Save ${input.yearlySaving}%` : null,
      input.perWeekString ? `about ${input.perWeekString}/week` : null,
    ].filter(Boolean);
    return {
      title: 'Yearly',
      billed: `${input.priceString}/year`,
      detail: bits.length ? bits.join(' · ') : 'Billed once a year',
      badge: 'Best value',
    };
  }
  if (input.packageType === 'WEEKLY') {
    return {
      title: 'Weekly',
      billed: `${input.priceString}/week`,
      detail: input.trialLabel ? 'Then billed every week' : 'Billed every week',
      badge: input.trialLabel,
    };
  }
  return {
    title: 'Plan',
    billed: input.priceString,
    detail: 'Billed each period',
    badge: input.trialLabel,
  };
}

export function paywallCta(input: { trialLabel: string | null; billed: string | null }): string {
  if (!input.billed) return 'Choose a plan';
  if (input.trialLabel) return `Start ${input.trialLabel}`;
  return `Subscribe — ${input.billed}`;
}

export function purchaseGate(input: { canPurchase: boolean }): { enabled: boolean; notice: string | null } {
  if (input.canPurchase) return { enabled: true, notice: null };
  return {
    enabled: false,
    notice:
      'You’re exploring Lunara on your own. Pro is one subscription for two people, so it unlocks once your partner has joined — nothing to pay for until then.',
  };
}

/** Fallback trial length for copy that has not heard from the store yet. */
export function fallbackTrialDays(): number {
  return DEFAULT_TRIAL_DAYS;
}

export interface PaywallExperiment {
  variant: PaywallVariant;
  /** Label for analytics. The trial the button shows still comes from the store. */
  trialArm: 7 | 14 | null;
  /** Label for analytics. The billed price still comes from the store. */
  priceArm: '29.99' | '39.99' | null;
  /** The $19.99 first-year offer after Not now. Off hides it even if the product exists. */
  declineOffer: boolean;
}

function armTrial(value: unknown): 7 | 14 | null {
  if (value === 7 || value === '7' || value === '7-day') return 7;
  if (value === 14 || value === '14' || value === '14-day') return 14;
  return null;
}

function armPrice(value: unknown): '29.99' | '39.99' | null {
  if (value === '29.99' || value === 29.99) return '29.99';
  if (value === '39.99' || value === 39.99) return '39.99';
  return null;
}

/**
 * Layout plus the three planned experiments. Each one is a different
 * RevenueCat offering (different intro offer or price in the stores). Metadata
 * only names which arm this offering is, so results can be read without a
 * new build. The numbers on screen still come from the store.
 */
export function resolvePaywallExperiment(input: {
  offeringMetadata?: Record<string, unknown> | null;
  remoteFlag?: string | null;
}): PaywallExperiment {
  const meta = input.offeringMetadata ?? {};
  const decline = meta.decline_offer ?? meta.declineOffer;
  return {
    variant: resolvePaywallVariant(input),
    trialArm: armTrial(meta.trial_arm ?? meta.trialArm),
    priceArm: armPrice(meta.price_arm ?? meta.priceArm),
    declineOffer: decline !== 'off' && decline !== false && decline !== '0',
  };
}

export function isDeclinePackage(identifier: string): boolean {
  return /decline|welcome|first_year|first-year/i.test(identifier);
}
