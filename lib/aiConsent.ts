/**
 * Explicit consent before any partner-written text is sent to OpenAI.
 *
 * Apple 5.1.2(i): the prompt has to name the provider. Templates on the
 * device do not need this. Revoking consent stops the remote call.
 */

export const AI_PROVIDER = 'OpenAI';

export const AI_CONSENT_COPY =
  'Grow suggestions can be written with OpenAI from the words you both put on the Grow card. They stay on your couple’s account, they are not therapy, and you can turn this off whenever you like. The card still works without it.';

export function maySendToModel(consented: boolean): boolean {
  return consented === true;
}
