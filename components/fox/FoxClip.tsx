import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useReducedMotion } from 'react-native-reanimated';

const stills = {
  idle: require('@/assets/companion/fox-v2/stills/fox-idle.jpg'),
  curious: require('@/assets/companion/fox-v2/stills/fox-curious.jpg'),
  sleepy: require('@/assets/companion/fox-v2/stills/fox-sleepy.jpg'),
  happy: require('@/assets/companion/fox-v2/stills/fox-scarf-happy.jpg'),
  reunion: require('@/assets/companion/fox-v2/stills/fox-reunion.jpg'),
  meadow: require('@/assets/companion/fox-v2/stills/fox-meadow.jpg'),
  crown: require('@/assets/companion/fox-v2/stills/fox-crown.jpg'),
  beanie: require('@/assets/companion/fox-v2/stills/fox-beanie.jpg'),
} as const;

const loops = {
  idle: require('@/assets/companion/fox-v2/loops/idle-loop.hevc.mp4'),
  curious: require('@/assets/companion/fox-v2/loops/seal-reaction.hevc.mp4'),
  sleepy: require('@/assets/companion/fox-v2/loops/sleepy-loop.hevc.mp4'),
  happy: require('@/assets/companion/fox-v2/loops/happy-scarf-loop.hevc.mp4'),
  reunion: require('@/assets/companion/fox-v2/loops/reunion-loop.hevc.mp4'),
  meadow: null,
  crown: null,
  beanie: null,
} as const;

export type FoxPose = keyof typeof stills;

/**
 * Plum fox, or both foxes on reunion. The ember fox appears only in the reunion still.
 * Poster is the resting still, never a mid-blink frame. Loops stay muted.
 */
export function FoxClip({
  pose,
  active = true,
  height = 300,
}: {
  pose: FoxPose;
  active?: boolean;
  height?: number;
}) {
  const reduced = useReducedMotion();
  const loop = loops[pose];
  const stillOnly = reduced || !loop || !active;
  const player = useVideoPlayer(loop, (item) => {
    item.loop = pose !== 'curious';
    item.muted = true;
  });

  React.useEffect(() => {
    if (stillOnly || !loop) {
      player.pause();
      return;
    }
    player.loop = pose !== 'curious';
    player.muted = true;
    let gone = false;
    void player.replaceAsync(loop).then(() => {
      if (!gone) player.play();
    });
    return () => {
      gone = true;
      player.pause();
    };
  }, [active, loop, player, pose, reduced, stillOnly]);

  return (
    <View style={[styles.well, { height }]} accessibilityLabel="A gentle plum fox.">
      <Image source={stills[pose]} style={StyleSheet.absoluteFill} resizeMode="cover" />
      {stillOnly ? null : (
        <VideoView
          player={player}
          style={StyleSheet.absoluteFill}
          nativeControls={false}
          contentFit="cover"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  well: { width: '100%', overflow: 'hidden', backgroundColor: '#2A1043' },
});
