import { useEffect, useState } from 'react';
import { View, Text, Pressable, Modal, StyleSheet } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { colors, QUICK_START_MINUTES, EXTENSIONS, MAX_OVERTIME_MINUTES, MIN_SECONDS } from '../theme';

// Minutes studied, worked out from the start time so the session keeps counting
// if the phone locks or the app closes (automatic tracking).
export function targetOf(active) {
  return active.targetMinutes || QUICK_START_MINUTES;
}

export function elapsedMinutes(active, now = Date.now()) {
  const factor = active.demoSpeed ? 60 : 1;
  const cap = targetOf(active) + MAX_OVERTIME_MINUTES;
  return Math.min(cap, Math.max(0, ((now - active.startedAt) / 60000) * factor));
}

function clock(minutes) {
  const s = Math.max(0, Math.round(minutes * 60));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function FocusScreen({ active, onExtend, onEnd, onCancel }) {
  const [tooQuick, setTooQuick] = useState(false);
  useKeepAwake();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), active.demoSpeed ? 100 : 500);
    return () => clearInterval(id);
  }, [active.demoSpeed]);

  const minutes = elapsedMinutes(active, now);
  // Seconds as shown on the timer (sped up in demo speed), so the rule matches what the student sees.
  const timerSeconds = minutes * 60;
  const canFold = timerSeconds >= MIN_SECONDS;
  const secondsToFold = Math.max(1, Math.ceil(MIN_SECONDS - timerSeconds));
  const stop = () => (canFold ? onEnd(minutes) : setTooQuick(true));
  const target = targetOf(active);
  const timeUp = minutes >= target;
  // Nobody answered "time's up" for 30 minutes: end and save the session.
  const abandoned = minutes >= target + MAX_OVERTIME_MINUTES;

  useEffect(() => {
    if (timeUp) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [timeUp, target]);

  useEffect(() => {
    if (abandoned) onEnd(minutes);
  }, [abandoned]);

  // Add time from now if the student has already run over.
  const extend = (n) => onExtend(Math.max(target, Math.ceil(minutes)) + n);

  const countUp = active.countUp !== false;
  const big = timeUp || countUp ? clock(minutes) : clock(target - minutes);
  const caption = timeUp ? 'Studied so far' : null; // while counting down, just the timer
  const firstPeriod = !active.extended;

  return (
    <View style={styles.wrap}>
      <View style={{ alignItems: 'center' }}>
        <Text style={styles.subject}>{active.subjectName}</Text>
        <Text style={styles.step}>{active.stepText || 'Free study'}</Text>
        {active.withFriend ? <Text style={styles.with}>Studying with {active.withFriend}</Text> : null}
      </View>

      <View style={styles.center}>
        <Text style={styles.clock}>{big}</Text>
        {caption ? <Text style={styles.caption}>{caption}</Text> : null}
      </View>

      {timeUp ? (
        <View style={styles.ask}>
          <Text style={styles.askTitle}>{firstPeriod ? 'You started. That was the hard part.' : "Time's up."}</Text>
          <Text style={styles.askSub}>Add more time, or stop here. Either way you fold a star.</Text>
          <View style={styles.extendRow}>
            {EXTENSIONS.map((n) => (
              <Pressable
                key={n}
                accessibilityRole="button"
                accessibilityLabel={`Add ${n} minutes`}
                onPress={() => extend(n)}
                style={styles.extend}
              >
                <Text style={styles.extendText}>+{n}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.extendUnit}>minutes</Text>
          <Pressable accessibilityRole="button" onPress={stop} style={styles.ghost}>
            <Text style={styles.ghostText}>Stop here</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable accessibilityRole="button" onPress={stop} style={styles.stop}>
          <Text style={styles.stopText}>{canFold ? 'Stop and fold my star' : 'Stop'}</Text>
        </Pressable>
      )}

      <Modal visible={tooQuick} transparent animationType="slide" onRequestClose={() => setTooQuick(false)}>
        <View style={styles.scrim}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Too quick to fold a star</Text>
            <Text style={styles.sheetText}>
              {canFold
                ? 'You can fold a star now.'
                : `Stars fold after ${MIN_SECONDS} seconds of studying. You're ${secondsToFold} ${secondsToFold === 1 ? 'second' : 'seconds'} away.`}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => setTooQuick(false)} style={styles.sheetPrimary}>
              <Text style={styles.sheetPrimaryText}>Keep going</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setTooQuick(false);
                onCancel();
              }}
              style={styles.sheetGhost}
            >
              <Text style={styles.sheetGhostText}>Stop anyway</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      {active.demoSpeed ? <Text style={styles.demo}>Demo speed: 1 second = 1 minute</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.night, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 24 },
  subject: { color: colors.mutedOnDark, fontSize: 14, fontWeight: '500' },
  step: { color: '#fff', fontSize: 20, fontWeight: '600', textAlign: 'center', marginTop: 6 },
  with: { color: colors.mutedOnDark, fontSize: 14, marginTop: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  clock: { color: '#fff', fontSize: 84, fontWeight: '500', letterSpacing: -3, fontVariant: ['tabular-nums'] },
  caption: { color: colors.mutedOnDark, fontSize: 16, marginTop: 10, textAlign: 'center' },
  ask: { backgroundColor: '#1C1C1C', borderRadius: 18, padding: 18 },
  askTitle: { color: '#fff', fontSize: 18, fontWeight: '600' },
  askSub: { color: colors.mutedOnDark, fontSize: 14, marginTop: 6, marginBottom: 14, lineHeight: 20 },
  extendRow: { flexDirection: 'row', gap: 8 },
  extend: { flex: 1, height: 54, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  extendText: { color: colors.ink, fontSize: 18, fontWeight: '700' },
  extendUnit: { color: colors.mutedOnDark, fontSize: 12, textAlign: 'center', marginTop: 6 },
  primary: { height: 54, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.ink, fontSize: 17, fontWeight: '600' },
  ghost: { height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  ghostText: { color: '#fff', fontSize: 16, fontWeight: '500' },
  stop: { height: 58, borderRadius: 16, borderWidth: 1.5, borderColor: '#5A5A5A', alignItems: 'center', justifyContent: 'center' },
  stopText: { color: '#fff', fontSize: 17, fontWeight: '500' },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 24, paddingBottom: 32 },
  sheetTitle: { fontSize: 22, fontWeight: '700', color: colors.ink },
  sheetText: { fontSize: 15, color: colors.muted, marginTop: 6, lineHeight: 21 },
  sheetPrimary: { height: 54, borderRadius: 14, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  sheetPrimaryText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  sheetGhost: { height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  sheetGhostText: { fontSize: 16, fontWeight: '500', color: colors.ink },
  demo: { color: colors.mutedOnDark, fontSize: 12, textAlign: 'center', marginTop: 10 },
});
