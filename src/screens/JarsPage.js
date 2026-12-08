import { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import Jar from '../components/Jar';
import Star from '../components/Star';
import { colors, NEGLECTED_DAYS } from '../theme';
import { jarFor, isNeglected, formatDate, formatMinutes } from '../data';

// One jar per subject. Tap a jar to unfold its stars and reread what you did.
export default function JarsPage({ state }) {
  const [open, setOpen] = useState(null);

  if (open) {
    const subject = state.subjects.find((s) => s.id === open);
    const stars = jarFor(state, open).slice().sort((a, b) => b.startedAt - a.startedAt);
    return (
      <ScrollView contentContainerStyle={styles.wrap}>
        <Pressable accessibilityRole="button" onPress={() => setOpen(null)} style={styles.back}>
          <Text style={styles.backText}>‹ All jars</Text>
        </Pressable>
        <Text style={styles.h1}>{subject?.name}</Text>
        <Text style={styles.sub}>
          {stars.length === 1 ? '1 star' : `${stars.length} stars`}. Everything you did, in your own words.
        </Text>
        <View style={{ marginTop: 18 }}>
          {stars.length === 0 ? (
            <Text style={styles.sub}>No stars yet. Your first session will fold one here.</Text>
          ) : (
            stars.map((s) => (
              <View key={s.id} style={styles.note}>
                <Star size={22} fold="#fff" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.noteMeta}>
                    {formatDate(s.startedAt)} · {formatMinutes(s.minutes)}
                  </Text>
                  <Text style={styles.noteText}>{s.note}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    );
  }

  const neglected = state.subjects.filter((s) => isNeglected(state, s.id));

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.h1}>Jars</Text>
      <Text style={styles.sub}>Tap a jar to unfold your stars.</Text>

      <View style={styles.grid}>
        {state.subjects.map((s) => {
          const n = jarFor(state, s.id).length;
          return (
            <Pressable
              key={s.id}
              accessibilityRole="button"
              accessibilityLabel={`${s.name} jar, ${n} stars`}
              onPress={() => setOpen(s.id)}
              style={styles.cell}
            >
              <Jar items={Array.from({ length: n }, () => ({}))} width={84} />
              <Text style={styles.cellName}>{s.name}</Text>
              <Text style={styles.cellCount}>{n === 1 ? '1 star' : `${n} stars`}</Text>
            </Pressable>
          );
        })}
      </View>

      {neglected.length ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quiet for a while</Text>
          <Text style={styles.cardText}>
            {neglected.map((s) => s.name).join(', ')} {neglected.length === 1 ? 'has' : 'have'} had no new star in{' '}
            {NEGLECTED_DAYS}+ days.
          </Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  h1: { fontSize: 34, fontWeight: '700', letterSpacing: -0.8, color: colors.ink },
  sub: { fontSize: 15, color: colors.muted, marginTop: 4, lineHeight: 21 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 22 },
  cell: { width: '30%', flexGrow: 1, alignItems: 'center', paddingVertical: 8 },
  cellName: { fontSize: 15, fontWeight: '600', marginTop: 8, color: colors.ink },
  cellCount: { fontSize: 13, color: colors.muted, marginTop: 2 },
  card: { backgroundColor: colors.soft, borderRadius: 12, padding: 14, marginTop: 20 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: colors.ink },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 3, lineHeight: 20 },
  back: { height: 44, justifyContent: 'center' },
  backText: { fontSize: 16, color: colors.ink, fontWeight: '500' },
  note: { flexDirection: 'row', gap: 12, paddingVertical: 14, borderTopWidth: 1, borderColor: colors.line },
  noteMeta: { fontSize: 13, color: colors.muted },
  noteText: { fontSize: 16, color: colors.ink, marginTop: 3, lineHeight: 22 },
});
