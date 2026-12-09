/**
 * Subscription sentences that have to be true on both stores.
 *
 * The paywall reads the live price from RevenueCat. Terms and the deletion
 * alert cannot, until the store answers, so they fall back to the launch
 * prices and to a 14-day trial — an Apple-allowed length. 21 days is not an
 * option in App Store Connect.
 */

import { DEFAULT_TRIAL_DAYS } from './pricing.ts';
import { cancelWhere, type StorePlatform } from './paywall.ts';

export const LAUNCH_WEEKLY_PRICE = '$2.99';
export const LAUNCH_YEARLY_PRICE = '$48';

export function subscriptionTerms(input: {
  weeklyPrice?: string | null;
  yearlyPrice?: string | null;
  trialDays?: number | null;
  platform?: StorePlatform;
} = {}): string {
  const weekly = input.weeklyPrice || LAUNCH_WEEKLY_PRICE;
  const yearly = input.yearlyPrice || LAUNCH_YEARLY_PRICE;
  const days =
    input.trialDays && input.trialDays > 0 ? Math.round(input.trialDays) : DEFAULT_TRIAL_DAYS;
  const where = cancelWhere(input.platform ?? 'web');
  return (
    `Lunara+ is an auto-renewing subscription, billed weekly (${weekly}/week) or yearly (${yearly}/year), ` +
    `each with a ${days}-day free trial for new subscribers where the store offers one. ` +
    `One subscription covers both partners in a couple. Prices are in US dollars unless the store shows a local price before you confirm. ` +
    `Payment is charged to your Apple ID or Google Play account when the free trial ends, and the subscription renews automatically unless canceled at least 24 hours before the end of the current period in ${where}. ` +
    `On iOS, Apple's standard licence applies. On Google Play, the Play subscription terms apply as well.`
  );
}

/** Deleting the account does not cancel the store subscription. */
export function deletionKeepsBilling(platform: StorePlatform = 'web'): string {
  return `Deleting your account does not cancel an active subscription. Manage that in ${cancelWhere(platform)}, or you will keep being charged.`;
}
