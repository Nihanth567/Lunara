import { DEFAULT_TRIAL_DAYS } from './pricing.ts';
import type { MoreOf } from './questions.ts';

export type StorePlatform = 'ios' | 'android' | 'web';

/** Annual, then weekly. Anything else is unlisted. */
export function planSortKey(packageType: string): number | null {
  if (packageType === 'ANNUAL') return 0;
  if (packageType === 'WEEKLY') return 1;
  return null;
}

export function defaultPlanType(packageTypes: string[]): string | null {
  if (packageTypes.includes('ANNUAL')) return 'ANNUAL';
  if (packageTypes.includes('WEEKLY')) return 'WEEKLY';
  return null;
}

export function isDeclinePackage(identifier: string): boolean {
  return /decline|welcome|first_year|first-year/i.test(identifier);
}

const P3_TITLES: Record<MoreOf, string> = {
  busy: 'More close moments on busy days, for both of you.',
  distance: 'Closer across the distance, for both of you.',
  little: 'Every little thing, kept for both of you.',
  laugh: 'More to laugh about, for both of you.',
  real: 'Room for the real stuff, for both of you.',
  forward: 'More to look forward to, for both of you.',
};

export function p3Title(moreOf: MoreOf | null | undefined): string {
  if (!moreOf) return 'Lunara Plus, for both of you.';
  return P3_TITLES[moreOf];
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function addLocalDays(start: Date, days: number): Date {
  const next = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

/** Day 5 is the reminder. Day 7 is when the plan starts. Today is day 0. */
export function trialTimelineDays(start: Date): { day5: Date; day7: Date; day5Weekday: string; day7Weekday: string } {
  const day5 = addLocalDays(start, 5);
  const day7 = addLocalDays(start, 7);
  return {
    day5,
    day7,
    day5Weekday: WEEKDAYS[day5.getDay()],
    day7Weekday: WEEKDAYS[day7.getDay()],
  };
}

export interface TimelineRow {
  id: 'today' | 'reminder' | 'billing';
  title: string;
  body: string;
}

export function trialTimelineRows(input: {
  start: Date;
  partner: string;
  plusLine: string;
}): TimelineRow[] {
  const days = trialTimelineDays(input.start);
  return [
    {
      id: 'today',
      title: 'Today',
      body: `Plus for you and ${input.partner}. ${input.plusLine}`,
    },
    {
      id: 'reminder',
      title: days.day5Weekday,
      body: "We'll send you a reminder.",
    },
    {
      id: 'billing',
      title: days.day7Weekday,
      body: 'Your plan starts. Cancel anytime before.',
    },
  ];
}

export const PLUS_LINE = 'Unlimited promises, a bonus question any night, longer voice notes.';

export const FREE_LINE = 'Your nightly question, photos and every memory are always free.';

export function paywallCta(input: { plan: 'yearly' | 'weekly'; trialEligible: boolean; price: string }): string {
  if (input.plan === 'weekly') return `Subscribe for ${input.price} a week`;
  if (input.trialEligible) return 'Start my free week';
  return `Subscribe for ${input.price} a year`;
}

/** Where a subscription is cancelled. The same sentence on both stores. */
export function cancelWhere(platform: StorePlatform): string {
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
  const period = input.periodNoun === 'year' || input.periodNoun === 'week' ? input.periodNoun : input.periodNoun;
  const renewal = `Renews automatically until cancelled. Cancel anytime in ${cancelWhere(input.platform)} at least 24 hours before renewal.`;
  if (input.trialPhrase) {
    return `${input.trialPhrase}, then ${input.priceString} per ${period}. ${renewal}`;
  }
  return `${input.priceString} per ${period}. ${renewal}`;
}

export const ABANDON_SEEN_KEY = 'lunara_decline_offer_v1';

/** Once per install, and only after the payment sheet is cancelled. */
export function shouldShowAbandonOffer(alreadySeen: boolean): boolean {
  return !alreadySeen;
}

export function fallbackTrialDays(): number {
  return DEFAULT_TRIAL_DAYS;
}

export interface PlanCardModel {
  title: string;
  billed: string;
  detail: string;
  badge: string | null;
}

export function planCard(input: {
  packageType: string;
  priceString: string;
  perMonthString?: string | null;
  trialLabel: string | null;
}): PlanCardModel {
  if (input.packageType === 'ANNUAL') {
    return {
      title: 'Yearly',
      billed: `${input.priceString} a year`,
      detail: input.perMonthString
        ? `${input.trialLabel ?? '7 days free'}, then ${input.perMonthString} a month for both of you`
        : 'Billed once a year',
      badge: null,
    };
  }
  return {
    title: 'Weekly',
    billed: `${input.priceString} a week`,
    detail: 'no free trial',
    badge: null,
  };
}
