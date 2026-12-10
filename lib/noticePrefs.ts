/** Which partner notes are allowed. All on until someone turns a row off. */

export interface NoticePrefs {
  joined: boolean;
  answered: boolean;
  opened: boolean;
  reply: boolean;
  hold: boolean;
  photo: boolean;
  promise: boolean;
  reminder: boolean;
  recap: boolean;
  fullMoon: boolean;
  anniversary: boolean;
}

export const DEFAULT_NOTICE_PREFS: NoticePrefs = {
  joined: true,
  answered: true,
  opened: true,
  reply: true,
  hold: true,
  photo: true,
  promise: true,
  reminder: true,
  recap: true,
  fullMoon: true,
  anniversary: true,
};

export const NOTICE_ROWS: { key: keyof NoticePrefs; label: string }[] = [
  { key: 'joined', label: 'Partner joined' },
  { key: 'answered', label: 'Partner answered' },
  { key: 'opened', label: 'Opened' },
  { key: 'reply', label: 'Replies' },
  { key: 'hold', label: 'Holds' },
  { key: 'photo', label: 'Photos and notes' },
  { key: 'promise', label: 'Promises' },
  { key: 'reminder', label: 'Reminder' },
  { key: 'recap', label: 'Sunday recap' },
  { key: 'fullMoon', label: 'Full moon' },
  { key: 'anniversary', label: 'Anniversary' },
];

export const NOTICE_PREFS_KEY = 'lunara_notice_prefs_v1';
export const QUIET_HOURS = 'Quiet hours are 11 pm to 8 am, except when your partner writes.';
