/**
 * Locket-style drops: a photo, a short note, or a hug, meant for the other
 * person's home screen.
 *
 * The widget may show what was sent here, because sending it is the consent.
 * It must never show a ritual answer. Push copy names the kind and never the
 * caption — a lock screen is not a private room.
 *
 * Storage path: `{coupleId}/{userId}/{dropId}.jpg`
 * The RLS policies in `supabase/migrations/20261205000000_locket_and_engagement.sql`
 * mirror `canReadDrop` and `canDeleteDrop`.
 */

import { toDateKey } from './streak.ts';

export type DropKind = 'photo' | 'note' | 'hug';

export const DROP_BUCKET = 'drops';
export const DROP_CAPTION_MAX = 80;
export const DROP_DAILY_CAP = 12;
export const WIDGET_DROP_IMAGE = 'latest-drop.jpg';

/** Stable id for the scripted partner in demo mode. */
export const DEMO_PARTNER_ID = 'demo-partner';

export interface DropRecord {
  id: string;
  coupleId: string;
  fromUserId: string;
  kind: DropKind;
  caption: string;
  storagePath: string | null;
  createdAt: string;
}

export function newDropId(): string {
  const cryptoRef = globalThis.crypto;
  if (cryptoRef && typeof cryptoRef.randomUUID === 'function') return cryptoRef.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const rand = Math.floor(Math.random() * 16);
    const value = ch === 'x' ? rand : (rand & 0x3) | 0x8;
    return value.toString(16);
  });
}

export function dropStoragePath(coupleId: string, userId: string, dropId: string): string {
  return `${coupleId}/${userId}/${dropId}.jpg`;
}

export function isLocalDrop(path: string): boolean {
  return path.startsWith('file:') || path.startsWith('/');
}

/** A couple member can read every drop in the couple. Nobody else can. */
export function canReadDrop(input: { viewerIsMember: boolean }): boolean {
  return input.viewerIsMember;
}

/** Only the author deletes. A partner can see a drop and cannot erase it. */
export function canDeleteDrop(input: { viewerId: string; authorId: string }): boolean {
  return input.viewerId.length > 0 && input.viewerId === input.authorId;
}

export function normalizeCaption(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, DROP_CAPTION_MAX);
}

export function localDay(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return toDateKey(date);
}

export function dropsSentOn(drops: DropRecord[], userId: string, day: string): number {
  return drops.filter((drop) => drop.fromUserId === userId && localDay(drop.createdAt) === day).length;
}

export function canSendDrop(sentToday: number): boolean {
  return sentToday < DROP_DAILY_CAP;
}

export function dropRateLimitCopy(): string {
  return 'That’s enough for today. The home screen stays a small thing.';
}

/**
 * What the widget shows: the latest drop from the other person. Your own
 * photo stays in the feed; their home screen is where yours lands, and this
 * phone shows theirs.
 */
export function widgetSourceDrop(drops: DropRecord[], myUserId: string): DropRecord | null {
  const theirs = drops
    .filter((drop) => drop.fromUserId !== myUserId && drop.kind !== 'hug')
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
  return theirs[0] ?? null;
}

export interface WidgetDropPayload {
  dropId: string;
  dropKind: DropKind | 'none';
  dropCaption: string;
  dropFrom: string;
  dropAt: string;
  /** Filename inside the app group, or empty when there is no photo to draw. */
  dropImage: string;
}

export function emptyWidgetDrop(): WidgetDropPayload {
  return { dropId: '', dropKind: 'none', dropCaption: '', dropFrom: '', dropAt: '', dropImage: '' };
}

export function buildWidgetDropPayload(drop: DropRecord | null, fromName: string): WidgetDropPayload {
  if (!drop) return emptyWidgetDrop();
  const caption = normalizeCaption(drop.caption);
  return {
    dropId: drop.id,
    dropKind: drop.kind,
    dropCaption: caption,
    dropFrom: fromName,
    dropAt: drop.createdAt,
    dropImage: drop.kind === 'photo' && drop.storagePath ? WIDGET_DROP_IMAGE : '',
  };
}

/**
 * Lock-screen copy. The caption stays in the app and, if they sent it for
 * the widget, on the widget — never in the push.
 */
export function dropPushBody(kind: DropKind, name = 'Your partner'): { title: string; body: string } {
  switch (kind) {
    case 'photo':
      return { title: 'Lunara', body: `${name} sent you a photo.` };
    case 'hug':
      return { title: 'Lunara', body: `${name} is thinking of you.` };
    case 'note':
      return { title: 'Lunara', body: `${name} sent you a note.` };
  }
}

/** A sendable drop, or a reason it is not. */
export function validateDrop(input: {
  kind: DropKind;
  caption: string;
  hasPhoto: boolean;
}): { ok: true; caption: string } | { ok: false; reason: string } {
  const caption = normalizeCaption(input.caption);
  if (input.kind === 'photo' && !input.hasPhoto) return { ok: false, reason: 'Take a photo first.' };
  if (input.kind === 'note' && caption.length === 0) return { ok: false, reason: 'Write a little something first.' };
  if (input.kind === 'hug' && caption.length > 0) {
    // A hug is the gesture. A caption would be a note.
    return { ok: true, caption: '' };
  }
  return { ok: true, caption };
}
