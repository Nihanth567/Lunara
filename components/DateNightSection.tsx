import { radius } from '@/constants/tokens';
import React, { useMemo, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SpringPressable } from '@/components/SpringPressable';
import { palette } from '@/constants/colors';
import {
  DATE_IDEAS,
  DATE_THEMES,
  PREVIEW_DATE_IDEAS,
  type DateIdea,
  type DateTheme,
} from '@/lib/growth';

interface Props {
  isPro: boolean;
  onUnlock: () => void;
}

const THEME_ICON: Record<DateTheme, keyof typeof Ionicons.glyphMap> = {
  Cozy: 'bonfire-outline',
  Outdoor: 'trail-sign-outline',
  Conversational: 'chatbubbles-outline',
};

function IdeaCard({
  idea,
  width,
  style,
}: {
  idea: DateIdea;
  width?: number;
  style?: ViewStyle;
}) {
  return (
    <View style={[styles.ideaCard, width ? { width } : null, style]}>
      <View style={styles.ideaHeader}>
        <Ionicons name={THEME_ICON[idea.theme]} size={15} color={palette.content[1]} />
        <Text style={styles.ideaTheme}>{idea.theme}</Text>
        <Text style={styles.ideaDuration}>{idea.duration}</Text>
      </View>
      <Text style={styles.ideaTitle}>{idea.title}</Text>
      <Text style={styles.ideaDesc}>{idea.description}</Text>
    </View>
  );
}

/** "Growth & Date Night Ideas" — teaser for free users, full deck for Pro. */
export function DateNightSection({ isPro, onUnlock }: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const [theme, setTheme] = useState<DateTheme>('Cozy');
  const [page, setPage] = useState(0);

  // Card width inside the 22px screen padding used by the Us tab.
  const cardWidth = screenWidth - 44;

  const deck = useMemo(() => DATE_IDEAS.filter((d) => d.theme === theme), [theme]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / (cardWidth + 12));
    if (next !== page) setPage(next);
  };

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Growth & Date Night Ideas</Text>

      {!isPro && (
        <View style={styles.previewWrap}>
          {PREVIEW_DATE_IDEAS.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} />
          ))}
          <View style={styles.lockRow}>
            <Ionicons name="lock-closed" size={13} color={palette.content[2]} />
            <Text style={styles.lockText}>
              {DATE_IDEAS.length} ideas across Cozy, Outdoor & Conversational themes
            </Text>
          </View>
          <SpringPressable style={styles.unlockBtn} onPress={onUnlock}>
            <Ionicons name="sparkles" size={16} color={palette.ink[0]} />
            <Text style={styles.unlockText}>Unlock the full date-night playbook with Lunara+</Text>
          </SpringPressable>
        </View>
      )}

      {isPro && (
        <View>
          <View style={styles.themeRow}>
            {DATE_THEMES.map((t) => {
              const active = t === theme;
              return (
                <SpringPressable
                  key={t}
                  style={[styles.themeChip, active && styles.themeChipActive]}
                  haptic="selection"
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    setTheme(t);
                    setPage(0);
                  }}
                >
                  <Ionicons
                    name={THEME_ICON[t]}
                    size={13}
                    color={active ? palette.content[0] : palette.content[1]}
                  />
                  <Text style={[styles.themeChipText, active && styles.themeChipTextActive]}>{t}</Text>
                </SpringPressable>
              );
            })}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onScroll}
            snapToInterval={cardWidth + 12}
            disableIntervalMomentum
            decelerationRate="fast"
            key={theme}
          >
            {deck.map((idea, i) => (
              <IdeaCard
                key={idea.id}
                idea={idea}
                width={cardWidth}
                style={i < deck.length - 1 ? { marginRight: 12 } : undefined}
              />
            ))}
          </ScrollView>

          <View style={styles.dots}>
            {deck.map((_, i) => (
              <View key={i} style={[styles.dot, i === page && styles.dotActive]} />
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 24, gap: 12 },
  sectionTitle: {
    fontSize: 12,
    fontFamily: 'Nunito_600SemiBold',
    color: palette.content[2],
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingLeft: 4,
  },
  previewWrap: { gap: 12 },

  ideaCard: {
    backgroundColor: palette.ink[2],
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(247, 241, 232,0.08)',
    padding: 18,
    gap: 8,
  },
  ideaHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ideaTheme: {
    fontSize: 12,
    fontFamily: 'Nunito_700Bold',
    color: palette.content[1],
    letterSpacing: 0.3,
    flex: 1,
  },
  ideaDuration: {
    fontSize: 12,
    fontFamily: 'Nunito_400Regular',
    color: palette.content[2],
  },
  ideaTitle: {
    fontSize: 16,
    fontFamily: 'Nunito_700Bold',
    color: palette.content[0],
  },
  ideaDesc: {
    fontSize: 12,
    fontFamily: 'Nunito_400Regular',
    color: palette.content[1],
    lineHeight: 19,
  },

  lockRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 4 },
  lockText: { fontSize: 12, fontFamily: 'Nunito_400Regular', color: palette.content[2] },
  unlockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: palette.accent.glow,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 184, 107,0.35)',
  },
  unlockText: {
    fontSize: 12,
    fontFamily: 'Nunito_700Bold',
    color: palette.ink[0],
    textAlign: 'center',
    flexShrink: 1,
  },

  themeRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  themeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(247, 241, 232,0.08)',
    backgroundColor: 'rgba(247, 241, 232,0.04)',
  },
  themeChipActive: {
    borderColor: 'rgba(247, 241, 232,0.4)',
    backgroundColor: 'rgba(247, 241, 232,0.16)',
  },
  themeChipText: { fontSize: 12, fontFamily: 'Nunito_600SemiBold', color: palette.content[1] },
  themeChipTextActive: { color: palette.content[0] },

  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center', marginTop: 12 },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(247, 241, 232,0.15)',
  },
  dotActive: { backgroundColor: palette.content[1] },
});
