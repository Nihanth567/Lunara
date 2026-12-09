import { Platform } from 'react-native';
import Purchases, {
  type CustomerInfo,
  type PurchasesPackage,
} from 'react-native-purchases';
import { DEFAULT_TRIAL_DAYS } from '@/lib/pricing';
import { defaultPlanType, planSortKey } from '@/lib/paywall';

/**
 * The single entitlement. An active weekly or yearly subscription —
 * including one still inside its introductory free trial — grants it.
 *
 * Renamed from `lunara_pro`. If the RevenueCat dashboard still calls it
 * `lunara_pro`, the app will read every customer as unentitled and the front
 * gate will lock out paying users, so the dashboard rename is not optional and
 * has to land with this build rather than after it.
 */
export const ENTITLEMENT_ID = 'premium';

/**
 * The store products this app expects in the `default` offering.
 *
 * These are declared here for documentation and for the config check below —
 * nothing in the client hardcodes a price. Prices, trial length and
 * localisation all come from the store via RevenueCat, because a price written
 * into an app binary is a price that goes stale in a region you do not watch.
 *
 * At launch: weekly $2.99 and yearly $48, each with a 14-day free trial
 * (the Apple-allowed 2-week length — 21 days is not an App Store option).
 * Monthly is no longer sold; if the offering still carries one, the paywall
 * leaves it unlisted (see `packageRank`).
 */
export const PRODUCT_IDS = {
  weekly: 'lunara_premium_weekly',
  yearly: 'lunara_premium_yearly',
} as const;

/**
 * The trial we ask the stores for. The *authoritative* number is whatever
 * `introPrice` reports on the package the person is looking at. This is only
 * the fallback for Terms and reminders before the store has answered, and it
 * is an Apple-allowed length (2 weeks). See `DEFAULT_TRIAL_DAYS`.
 */
export const TRIAL_DAYS = DEFAULT_TRIAL_DAYS;

const IOS_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY;
const ANDROID_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY;

let configured = false;

function apiKeyForPlatform(): string | undefined {
  return Platform.OS === 'ios' ? IOS_API_KEY : Platform.OS === 'android' ? ANDROID_API_KEY : undefined;
}

/** Configure RevenueCat with the Supabase user id as the app_user_id, so the
 *  RevenueCat → Supabase webhook can attribute a purchase to the right profile. */
export async function configurePurchases(userId: string): Promise<void> {
  const apiKey = apiKeyForPlatform();
  if (!apiKey || Platform.OS === 'web') return;

  if (!configured) {
    Purchases.configure({ apiKey, appUserID: userId });
    configured = true;
  } else {
    await Purchases.logIn(userId);
  }
}

export async function logOutPurchases(): Promise<void> {
  if (!configured) return;
  try {
    await Purchases.logOut();
  } catch {
    // Already anonymous — safe to ignore.
  }
}

export function isPurchasesConfigured(): boolean {
  return configured;
}

export async function getCurrentOffering() {
  if (!configured) return null;
  const offerings = await Purchases.getOfferings();
  return offerings.current;
}

export function isEntitled(customerInfo: CustomerInfo): boolean {
  return typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== 'undefined';
}

export async function purchase(pkg: PurchasesPackage): Promise<boolean> {
  const { customerInfo } = await Purchases.purchasePackage(pkg);
  return isEntitled(customerInfo);
}

export async function restore(): Promise<boolean> {
  const customerInfo = await Purchases.restorePurchases();
  return isEntitled(customerInfo);
}

/**
 * Whether *this device's* RevenueCat customer currently holds `premium`.
 *
 * This is the authoritative answer for the person who paid, and it is available
 * the instant a purchase or restore completes. The server's copy
 * (`profiles.is_subscribed`, written by the RevenueCat webhook) can be seconds
 * or minutes behind, and a restore emits no webhook at all — which is exactly
 * why Pro used to stay locked after a successful "Restore Purchases".
 */
export async function checkIsPro(): Promise<boolean> {
  if (!configured) return false;
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return isEntitled(customerInfo);
  } catch {
    return false;
  }
}

/**
 * Subscribe to entitlement changes RevenueCat notices on its own — a renewal
 * landing, a subscription lapsing, a purchase made on the user's other device.
 * Returns an unsubscribe function; a no-op if Purchases was never configured.
 */
export function onEntitlementChange(listener: (entitled: boolean) => void): () => void {
  if (!configured) return () => {};
  const handler = (customerInfo: CustomerInfo) => listener(isEntitled(customerInfo));
  Purchases.addCustomerInfoUpdateListener(handler);
  return () => Purchases.removeCustomerInfoUpdateListener(handler);
}

/**
 * Whether this customer is inside an introductory free trial rather than
 * paying. `isEntitled` is true for both, and the gate deliberately does not
 * distinguish — a trialing couple gets the whole product. This exists for copy
 * and for the trial-ending reminder.
 */
export function isTrialing(customerInfo: CustomerInfo): boolean {
  const ent = customerInfo.entitlements.active[ENTITLEMENT_ID];
  return ent?.periodType === 'TRIAL';
}

/** When the active entitlement lapses (ISO string), or null if there is none. */
export function entitlementExpiry(customerInfo: CustomerInfo): string | null {
  return customerInfo.entitlements.active[ENTITLEMENT_ID]?.expirationDate ?? null;
}

/**
 * Display order for the plan list, and the one genuinely load-bearing
 * monetisation decision in this file.
 *
 * **Annual first, and annual pre-selected.** Weekly stays on the screen.
 *
 * The launch paywall experiment (see `lib/paywall.ts`) leads with the yearly
 * plan: the billed amount is the prominent price, which is also what Google
 * Play requires for a non-monthly plan, and a couple who wants the smaller
 * weekly commitment can still choose it. The ordering lives in `planSortKey`
 * so a dashboard drag cannot silently revert it.
 *
 * Those two are the only plans sold. Anything else the offering carries — a
 * leftover monthly, a custom package — ranks `null` and is left unlisted.
 */
export function packageRank(pkg: PurchasesPackage): number | null {
  return planSortKey(pkg.packageType);
}

/** The plans the paywall lists: weekly, then yearly, and nothing else. */
export function orderPackages(packages: PurchasesPackage[]): PurchasesPackage[] {
  return packages
    .filter((pkg) => packageRank(pkg) !== null)
    .sort((a, b) => (packageRank(a) ?? 0) - (packageRank(b) ?? 0));
}

/**
 * The plan selected when the paywall opens: annual, or weekly if that is all
 * the offering contains, or nothing.
 */
export function defaultPackage(packages: PurchasesPackage[]): PurchasesPackage | null {
  const preferred = defaultPlanType(packages.map((pkg) => pkg.packageType));
  if (!preferred) return null;
  return packages.find((pkg) => pkg.packageType === preferred) ?? null;
}

/**
 * Whether a RevenueCat key exists for this platform at all.
 *
 * Distinct from `isPurchasesConfigured()`, which says whether configuration has
 * *happened yet*. This says whether it could ever happen — and the front gate
 * needs the difference: no key means there is nothing to sell and nothing to
 * read, which is a misconfiguration in production and simply "web" in dev.
 */
export function hasStoreKey(): boolean {
  return Boolean(apiKeyForPlatform());
}

export interface TrialInfo {
  /** Inside a free introductory period rather than paying. */
  trialing: boolean;
  /** When the current period lapses, or null if there is no entitlement. */
  expiresAt: Date | null;
}

/**
 * Trial state for the person holding this phone.
 *
 * Deliberately separate from `checkIsPro()`: the gate does not care whether
 * someone is trialing or paying (both are entitled), and mixing the two
 * questions is how a gate ends up accidentally locking out trial users.
 */
export async function getTrialInfo(): Promise<TrialInfo> {
  if (!configured) return { trialing: false, expiresAt: null };
  try {
    const info = await Purchases.getCustomerInfo();
    const iso = entitlementExpiry(info);
    return { trialing: isTrialing(info), expiresAt: iso ? new Date(iso) : null };
  } catch {
    return { trialing: false, expiresAt: null };
  }
}
