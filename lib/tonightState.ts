export type TonightStateId =
  | 'unpaired'
  | 'neither'
  | 'quiet_morning'
  | 'sealed'
  | 'partner_first'
  | 'ready'
  | 'opened';

export interface TonightStateInput {
  paired: boolean;
  mySubmitted: boolean;
  partnerSubmitted: boolean;
  opened: boolean;
  /** Yesterday had no answers from either of you, and today is a new question. */
  quietMorning?: boolean;
}

export interface TonightState {
  id: TonightStateId;
  status: (partner: string) => string;
  primary: string | null;
  secondary: string | null;
}

export function tonightState(input: TonightStateInput): TonightState {
  if (!input.paired) {
    return {
      id: 'unpaired',
      status: () => 'Waiting for your person.',
      primary: 'Send invite again',
      secondary: 'Copy code',
    };
  }
  if (input.mySubmitted && input.partnerSubmitted && input.opened) {
    return {
      id: 'opened',
      status: () => 'You both answered.',
      primary: null,
      secondary: 'See this night',
    };
  }
  if (input.mySubmitted && input.partnerSubmitted) {
    return {
      id: 'ready',
      status: () => 'You both answered.',
      primary: 'Open tonight',
      secondary: null,
    };
  }
  if (input.mySubmitted) {
    return {
      id: 'sealed',
      status: (partner) => `Yours is sealed. It opens when ${partner} answers.`,
      primary: null,
      secondary: 'Edit my answer',
    };
  }
  if (input.partnerSubmitted) {
    return {
      id: 'partner_first',
      status: (partner) => `${partner} answered. Yours opens theirs.`,
      primary: 'Answer',
      secondary: null,
    };
  }
  if (input.quietMorning) {
    return {
      id: 'quiet_morning',
      status: (partner) => `${partner} hasn't answered yet.`,
      primary: 'Answer',
      secondary: 'Swap question',
    };
  }
  return {
    id: 'neither',
    status: (partner) => `${partner} hasn't answered yet.`,
    primary: 'Answer',
    secondary: 'Swap question',
  };
}
