import React, { useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { maxFontScale, maxFontScaleDisplay, type } from '@/constants/type';
import { kindColor, partnerColor, space, useTheme } from '@/constants/theme';
import { bonusKinds, type QuestionKind } from '@/lib/questions';
import { CoveScene } from '@/components/cove/CoveScene';
import { Paper, PrimaryButton, TextButton } from '@/components/ui/Chrome';
import { SpringPressable } from '@/components/SpringPressable';
import { haptic } from '@/lib/haptics';
import { useTonight } from '@/hooks/useTonight';
import { useMarket } from '@/hooks/useMarket';
import { useLaunch } from '@/hooks/useLaunch';
import { inviteShareMessage } from '@/lib/inviteLinks';
import { MOOD_LABELS, MOODS } from '@/lib/moodWeather';
import { QUESTION_STARTERS, questionTextOk, questionWriter, tonightQuestionChoice } from '@/lib/partnerQuestion';
import { updateWidgetMood } from '@/lib/widget';
import { swapFrom } from '@/lib/questions';
import { REPLY_CHIPS, replyLabel } from '@/lib/replies';
import { weekDots } from '@/lib/stones';
import { useApp } from '@/context/AppContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

function clockBand(): 0 | 1 | 2 | 3 {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 8) return 0;
  if (hour >= 8 && hour < 17) return 1;
  if (hour >= 17 && hour < 20) return 2;
  return 3;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function TonightScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const app = useApp();
  const tonight = useTonight();
  const market = useMarket();
  const launch = useLaunch();
  const [colorName, setColorName] = useState('coral');
  const [holding, setHolding] = useState(false);
  const [bonusOpen, setBonusOpen] = useState(false);

  React.useEffect(() => {
    void AsyncStorage.getItem('lunara_color_v1').then((value) => {
      if (value) setColorName(value);
    });
  }, []);

  const mine = partnerColor(colorName);
  const theirs = partnerColor(colorName === 'sea' ? 'coral' : 'sea');
  const kind = kindColor[tonight.kind];
  const dots = weekDots(
    app.entries.filter((entry) => entry.submitted && entry.partnerSubmitted).map((entry) => entry.date),
    app.ritualDate,
  );
  const nightLabel = `${DAYS[new Date(`${app.ritualDate}T12:00:00`).getDay()]} night`;
  const writerId = questionWriter(app.ritualDate, [app.user?.id ?? 'me', app.couple?.partnerId ?? 'partner']);
  const writerPrompt = !launch.custom && tonightQuestionChoice({
    nightDate: app.ritualDate,
    weekday: launch.questionWeekday,
    hour: new Date().getHours(),
    writerId,
    meId: app.user?.id ?? 'me',
    custom: null,
    bank: tonight.prompt.text,
  }).promptToWrite;
  const meState = tonight.state.id === 'opened' ? 2 : tonight.state.id === 'sealed' || tonight.state.id === 'ready' ? 1 : 0;
  const partnerState = !tonight.paired ? 0 : tonight.state.id === 'opened' ? 3 : tonight.state.id === 'partner_first' || tonight.state.id === 'ready' ? 2 : 1;

  const confirmSwap = () => {
    Alert.alert(
      "Swap tonight's question?",
      'You get one swap a night, for both of you.',
      [
        { text: 'Keep this one', style: 'cancel' },
        {
          text: 'Swap',
          onPress: () => {
            haptic.swap();
            const next = swapFrom(app.couple?.id ?? 'solo', tonight.prompt);
            void tonight.rememberSwap(next.key);
          },
        },
      ],
    );
  };

  const sendHold = () => {
    setHolding(false);
    haptic.holdSend();
    void app.sendDrop({ kind: 'hug' }).catch(() => {
      haptic.error();
    });
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[type.footnote, { color: colors.text2 }]} maxFontSizeMultiplier={maxFontScale}>{nightLabel}</Text>
        <Text style={[type.footnote, { color: theirs.night }]} maxFontSizeMultiplier={maxFontScale}>{tonight.partnerName}</Text>
      </View>
      <CoveScene
        me={meState}
        partner={partnerState}
        timeOfDay={clockBand()}
        meColor={mine.night}
        partnerColor={theirs.night}
        reveal={tonight.state.id === 'opened' || tonight.state.id === 'ready'}
        hold={holding}
        asleep={tonight.state.id === 'quiet_morning'}
        placed={market.ownedIds}
        accent={colors.accent}
        mood={launch.mood?.mood ?? null}
      />
      {market.notice ? (
        <SpringPressable onPress={() => void market.dismissNotice()} feedback="highlight" style={{ paddingHorizontal: space.s5, paddingTop: space.s2 }}>
          <Text style={[type.callout, { color: colors.text2 }]}>{market.notice}</Text>
        </SpringPressable>
      ) : null}
      <SpringPressable
        onPressIn={() => setHolding(true)}
        onPressOut={() => holding && sendHold()}
        delayLongPress={800}
        onLongPress={sendHold}
        haptic="none"
        feedback="highlight"
        accessibilityLabel={`Press and hold ${tonight.partnerName} to let them know you are thinking of them.`}
      >
        <View style={styles.dots}>
          {dots.map((on, index) => (
            <View key={index} style={[styles.dot, { backgroundColor: on ? colors.accent : colors.surface2, borderColor: colors.line }]} />
          ))}
        </View>
      </SpringPressable>
      <Text style={[type.footnote, { color: colors.text2, textAlign: 'center' }]} maxFontSizeMultiplier={maxFontScale}>
        {tonight.nights} nights together
      </Text>
      <Paper>
        <Text style={[type.eyebrow, { color: kind.text }]} maxFontSizeMultiplier={maxFontScale}>{kind.label}</Text>
        <Text style={[type.question, { color: colors.text, marginTop: space.s2 }]} maxFontSizeMultiplier={maxFontScaleDisplay}>
          {launch.custom?.text || tonight.prompt.text}
        </Text>
        {launch.custom ? (
          <Text style={[type.footnote, { color: colors.link, marginTop: space.s2 }]}>Asked by {launch.custom.authorName}</Text>
        ) : null}
        <Text style={[type.callout, { color: colors.text2, marginTop: space.s3 }]} maxFontSizeMultiplier={maxFontScale}>
          {tonight.state.status(tonight.partnerName)}
        </Text>
        {tonight.state.id === 'opened' ? (
          <View style={{ marginTop: space.s4, gap: space.s3 }}>
            <Text style={[type.footnote, { color: theirs.dayText }]}>{tonight.partnerName}</Text>
            <Text style={[type.words, { color: colors.text }]} maxFontSizeMultiplier={maxFontScale}>{tonight.theirs}</Text>
            <Text style={[type.footnote, { color: colors.text2 }]}>You</Text>
            <Text style={[type.body, { color: colors.text }]} maxFontSizeMultiplier={maxFontScale}>{tonight.mine}</Text>
            <Text style={[type.footnote, { color: colors.text2 }]}>Reply to {tonight.partnerName}</Text>
            <View style={styles.chips}>
              {REPLY_CHIPS.map((chip) => (
                <SpringPressable
                  key={chip.value}
                  haptic="none"
                  onPress={() => {
                    haptic.reply();
                    void app.updateTodayEntry({ myReaction: chip.value });
                  }}
                  style={[styles.chip, { backgroundColor: tonight.myReply === chip.value ? colors.accent : colors.surface2 }]}
                >
                  <Text style={[type.callout, { color: colors.text }]}>{chip.label}</Text>
                </SpringPressable>
              ))}
            </View>
            {tonight.theirReply ? (
              <Text style={[type.footnote, { color: colors.text2 }]}>
                {tonight.partnerName} replied: {replyLabel(tonight.theirReply)}
              </Text>
            ) : null}
            <Text style={[type.footnote, { color: colors.text3 }]}>Night {tonight.nights} together.</Text>
          </View>
        ) : null}
        <View style={{ marginTop: space.s4, gap: space.s2 }}>
          <Text style={[type.footnote, { color: colors.text2 }]}>Your sky today</Text>
          <View style={styles.chips}>
            {MOODS.map((mood) => (
              <SpringPressable
                key={mood}
                haptic="selection"
                accessibilityLabel={MOOD_LABELS[mood]}
                onPress={() => {
                  void launch.saveMood(mood, launch.mood?.note ?? '');
                  updateWidgetMood(mood);
                }}
                style={[styles.chip, { backgroundColor: launch.mood?.mood === mood ? colors.accent : colors.surface2 }]}
              >
                <Text style={[type.callout, { color: colors.text }]}>{MOOD_LABELS[mood]}</Text>
              </SpringPressable>
            ))}
          </View>
          <TextButton label="Send a doodle" onPress={() => router.push('/doodle')} />
          {writerPrompt ? (
            <View style={{ gap: space.s2 }}>
              <Text style={[type.callout, { color: colors.text2 }]}>Want to ask tonight's question? A few starters, if you like.</Text>
              {QUESTION_STARTERS.map((starter) => (
                <TextButton
                  key={starter}
                  label={starter}
                  onPress={() => {
                    if (!questionTextOk(starter)) return;
                    void launch.saveCustom(starter, app.user?.name || 'You');
                  }}
                />
              ))}
            </View>
          ) : null}
          {tonight.state.primary && tonight.state.id !== 'unpaired' ? (
            <PrimaryButton
              label={tonight.state.primary}
              onPress={() => {
                if (tonight.state.id === 'ready') {
                  haptic.paws();
                  void tonight.openTonight().then(() => haptic.success());
                  return;
                }
                router.push('/answer');
              }}
            />
          ) : null}
          {tonight.state.id === 'unpaired' ? (
            <PrimaryButton
              label={tonight.mine || launch.solo ? 'Send invite' : 'Answer'}
              onPress={() => {
                if (tonight.mine || launch.solo) {
                  const code = app.couple?.inviteCode;
                  if (code) void Share.share({ message: inviteShareMessage(code) });
                  else router.push('/(onboarding)/invite');
                  return;
                }
                router.push('/answer');
              }}
            />
          ) : null}
          {tonight.state.id === 'unpaired' && (tonight.mine || launch.solo) ? (
            <Text style={[type.callout, { color: colors.text2 }]}>Yours is sealed. It opens when they answer theirs.</Text>
          ) : null}
          {tonight.state.secondary && !tonight.swapped && tonight.state.secondary === 'Swap question' ? (
            <TextButton label="Swap question" onPress={confirmSwap} />
          ) : null}
          {tonight.state.secondary === 'See this night' ? (
            <TextButton label="See this night" onPress={() => router.push(`/night/${app.ritualDate}`)} />
          ) : null}
          {tonight.state.secondary === 'Edit my answer' ? (
            <TextButton label="Edit my answer" onPress={() => router.push('/answer')} />
          ) : null}
          {!tonight.state.id || tonight.state.id === 'neither' || tonight.state.id === 'quiet_morning' ? (
            tonight.plus ? (
              <TextButton label="Another kind" onPress={() => setBonusOpen((open) => !open)} />
            ) : (
              <TextButton label="Another kind" onPress={() => router.push('/(modals)/paywall')} />
            )
          ) : null}
          {bonusOpen ? bonusKinds(tonight.kind).map((kindName) => (
            <TextButton
              key={kindName}
              label={kindColor[kindName].label}
              onPress={() => {
                void tonight.chooseBonus(kindName as QuestionKind);
                setBonusOpen(false);
              }}
            />
          )) : null}
        </View>
      </Paper>
      <View style={{ height: 120 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: space.s10 },
  header: {
    paddingTop: 56,
    paddingHorizontal: space.s5,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: space.s3 },
  dot: { width: 8, height: 8, borderRadius: 4, borderWidth: StyleSheet.hairlineWidth },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s2 },
  chip: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
});
