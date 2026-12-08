import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import Jar from '../components/Jar';
import { colors, SESSION_MINUTES, MINUTES_PER_STAR } from '../theme';

// Elapsed study minutes, worked out from the start time so the session keeps
// counting even if the phone locks or the app is closed (automatic tracking).
export function elapsedMinutes(active, now = Date.now()) {
  const factor = active.demoSpeed ? 60 : 1;
  const m = ((now - active.startedAt) / 60000) * factor;
  return Math.min(SESSION_MINUTES, Math.max(0, m));
}

export default function FocusScreen({ active, jarItems, onEnd }) {
  useKeepAwake();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), active.demoSpeed ? 100 : 500);
    return () => clearInterval(id);
  }, [active.demoSpeed]);

  const minutes = elapsedMinutes(active, now);
  const stars = Math.floor(minutes / MINUTES_PER_STAR);
  const done = minutes >= SESSION_MINUTES;

  // A small buzz each time a star is earned.
  useEffect(() => {
    if (stars > 0) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [stars]);

  // The session ends on its own at 25 minutes.
  useEffect(() => {
    if (done) onEnd(SESSION_MINUTES, stars);
  }, [done]);

  const leftSec = Math.max(0, Math.round((SESSION_MINUTES - minutes) * 60));
  const clock = `${Math.floor(leftSec / 60)}:${String(leftSec % 60).padStart(2, '0')}`;
  const toNextSec = Math.round((MINUTES_PER_STAR - (minutes % MINUTES_PER_STAR)) * 60);
  const next = `${Math.floor(toNextSec / 60)}:${String(toNextSec % 60).padStart(2, '0')}`;

  const items = [...jarItems, ...Array.from({ length: stars }, () => ({ big: false }))];

  return (
    <View style={styles.wrap}>
      <View style={{ alignItems: 'center' }}>
        <Text style={styles.task}>{active.taskName || 'Free study'}</Text>
        <Text style={styles.sub}>Keep your phone face down. Stars are added for you.</Text>
      </View>

      <View style={{ alignItems: 'center', marginTop: 36 }}>
        <Text style={styles.clock}>{clock}</Text>
        <Text style={styles.sub2}>Next star in {next}</Text>
      </View>

      <View style={styles.center}>
        <Jar items={items} width={180} dark />
        <Text style={[styles.sub2, { marginTop: 14 }]}>
          {stars === 1 ? '1 star earned' : `${stars} stars earned`}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => onEnd(minutes, stars)}
        style={({ pressed }) => [styles.stop, pressed && { opacity: 0.7 }]}
      >
        <Text style={styles.stopText}>Stop. Your stars stay.</Text>
      </Pressable>
      {active.demoSpeed ? <Text style={styles.demo}>Demo speed: 1 second = 1 minute</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.night, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 24 },
  task: { color: '#fff', fontSize: 16, fontWeight: '600', textAlign: 'center' },
  sub: { color: colors.mutedOnDark, fontSize: 13, marginTop: 6, textAlign: 'center' },
  clock: { color: '#fff', fontSize: 84, fontWeight: '500', letterSpacing: -3, fontVariant: ['tabular-nums'] },
  sub2: { color: colors.mutedOnDark, fontSize: 15, marginTop: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stop: {
    height: 58,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#5A5A5A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopText: { color: '#fff', fontSize: 17, fontWeight: '500' },
  demo: { color: colors.mutedOnDark, fontSize: 12, textAlign: 'center', marginTop: 10 },
});
