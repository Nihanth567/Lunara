import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/context/AppContext';
import { DEMO_PARTNER_ID } from '@/lib/drops';
import {
  KNOW_ME_QUESTIONS,
  roundIdFor,
  type KnowAnswer,
  type KnowRole,
} from '@/lib/knowMe';
import { todayKey } from '@/lib/streak';

function storageKey(coupleId: string): string {
  return `lunara_know_me_v1:${coupleId}`;
}

/** A stand-in partner who has already answered, so a demo round can open. */
function demoPartnerAnswers(coupleId: string, roundId: string): KnowAnswer[] {
  void coupleId;
  return KNOW_ME_QUESTIONS.flatMap((question) =>
    (['self', 'guess'] as const).map((role) => ({
      userId: DEMO_PARTNER_ID,
      roundId,
      questionId: question.id,
      role,
      choiceId: question.options[0].id,
    })),
  );
}

export function useKnowMe() {
  const { couple, user } = useApp();
  const [answers, setAnswers] = useState<KnowAnswer[]>([]);
  const [loading, setLoading] = useState(true);
  const roundId = roundIdFor(todayKey());

  const load = useCallback(async () => {
    if (!couple || !user) {
      setLoading(false);
      return;
    }
    if (couple.isDemoMode) {
      const raw = await AsyncStorage.getItem(storageKey(couple.id));
      const stored: KnowAnswer[] = raw ? JSON.parse(raw) : [];
      const withPartner = stored.some(
        (answer) => answer.userId === DEMO_PARTNER_ID && answer.roundId === roundId,
      )
        ? stored
        : [...stored, ...demoPartnerAnswers(couple.id, roundId)];
      setAnswers(withPartner);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('know_me_answers')
      .select('user_id, round_id, question_id, role, choice_id')
      .eq('couple_id', couple.id);
    if (!error && data) {
      setAnswers(
        data
          .filter((row) => row.role === 'self' || row.role === 'guess')
          .map((row) => ({
            userId: row.user_id,
            roundId: row.round_id,
            questionId: row.question_id,
            role: row.role as KnowRole,
            choiceId: row.choice_id,
          })),
      );
    }
    setLoading(false);
  }, [couple, roundId, user]);

  useEffect(() => {
    void load();
  }, [load]);

  const saveAnswer = useCallback(
    async (questionId: string, role: KnowRole, choiceId: string) => {
      if (!couple || !user) throw new Error('Pair with your partner first.');
      const next: KnowAnswer = { userId: user.id, roundId, questionId, role, choiceId };
      const merged = [
        ...answers.filter(
          (answer) =>
            !(
              answer.userId === user.id &&
              answer.roundId === roundId &&
              answer.questionId === questionId &&
              answer.role === role
            ),
        ),
        next,
      ];
      if (couple.isDemoMode) {
        await AsyncStorage.setItem(storageKey(couple.id), JSON.stringify(merged));
        setAnswers(merged);
        return;
      }
      const { error } = await supabase.from('know_me_answers').upsert({
        couple_id: couple.id,
        user_id: user.id,
        round_id: roundId,
        question_id: questionId,
        role,
        choice_id: choiceId,
        updated_at: new Date().toISOString(),
      });
      if (error) throw new Error(error.message);
      setAnswers(merged);
    },
    [answers, couple, roundId, user],
  );

  return { answers, loading, roundId, saveAnswer, reload: load };
}
