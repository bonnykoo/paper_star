import { useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, StyleSheet } from 'react-native';
import Jar from '../components/Jar';
import Star from '../components/Star';
import { colors } from '../theme';
import { newId, jarFor, jarItems, formatDate, formatMinutes } from '../data';

const ENCOURAGEMENTS = [
  'Every star in here started with five small minutes.',
  'Small steps still move you forward.',
  'You showed up. That is the hardest part.',
  'Progress, not perfection.',
  'One task at a time is enough.',
  'A slow day still counts.',
  'Look how far your jars have come.',
];
import { FRIEND_PAPER, PAPERS, paperById, unlockedCount, starsToNext, STARS_PER_UNLOCK } from '../papers';

// One jar per subject. Tap a jar to unfold its stars and reread what you did.
export default function JarsPage({ state, update }) {
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(null); // session id whose note is being edited
  const [draft, setDraft] = useState('');

  const saveNote = () => {
    const text = draft.trim();
    update((s) => ({ ...s, sessions: s.sessions.map((x) => (x.id === editing ? { ...x, note: text } : x)) }));
    setEditing(null);
  };

  const addJar = () => {
    const n = name.trim();
    if (!n) return;
    update((s) => ({ ...s, subjects: [...s.subjects, { id: newId(), name: n }] }));
    setName('');
    setAdding(false);
  };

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
          {stars.length === 1 ? '1 star' : `${stars.length} stars`}. Everything you did, in your own words. Tap a star to edit its note.
        </Text>
        <View style={{ marginTop: 18 }}>
          {stars.length === 0 ? (
            <Text style={styles.sub}>No stars yet. Your first session will fold one here.</Text>
          ) : (
            stars.map((s) =>
              editing === s.id ? (
                <View key={s.id} style={styles.note}>
                  <Star size={22} paper={paperById(s.paperId)} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.noteMeta}>
                      {formatDate(s.startedAt)} · {formatMinutes(s.minutes)}
                    </Text>
                    <TextInput
                      value={draft}
                      onChangeText={setDraft}
                      onSubmitEditing={saveNote}
                      autoFocus
                      placeholder="What did you get done?"
                      placeholderTextColor="#8A8A8A"
                      style={styles.editInput}
                      accessibilityLabel="Edit note"
                    />
                    <View style={styles.editRow}>
                      <Pressable accessibilityRole="button" onPress={saveNote} style={styles.saveBtn}>
                        <Text style={styles.saveText}>Save</Text>
                      </Pressable>
                      <Pressable accessibilityRole="button" onPress={() => setEditing(null)} style={styles.cancel}>
                        <Text style={styles.cancelText}>Cancel</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              ) : (
                <Pressable
                  key={s.id}
                  accessibilityRole="button"
                  accessibilityLabel={s.note ? `Edit note: ${s.note}` : 'Add a note to this star'}
                  onPress={() => {
                    setEditing(s.id);
                    setDraft(s.note || '');
                  }}
                  style={styles.note}
                >
                  <Star size={22} paper={paperById(s.paperId)} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.noteMeta}>
                      {formatDate(s.startedAt)} · {formatMinutes(s.minutes)}
                    </Text>
                    {s.note ? (
                      <Text style={styles.noteText}>{s.note}</Text>
                    ) : (
                      <Text style={styles.noteEmpty}>No note yet · Add one</Text>
                    )}
                  </View>
                  <Text style={styles.editHint}>Edit</Text>
                </Pressable>
              )
            )
          )}
        </View>
      </ScrollView>
    );
  }

  // A new encouraging line each day.
  const quote = ENCOURAGEMENTS.at(Math.floor(Date.now() / 864e5) % ENCOURAGEMENTS.length);
  const total = state.sessions.length;
  const unlocked = unlockedCount(total);
  const toNext = starsToNext(total);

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
              <Jar items={jarItems(state, s.id)} width={84} />
              <Text style={styles.cellName}>{s.name}</Text>
              <Text style={styles.cellCount}>{n === 1 ? '1 star' : `${n} stars`}</Text>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add a new jar"
          onPress={() => setAdding(true)}
          style={styles.cell}
        >
          <View style={styles.plusJar}>
            <Text style={styles.plus}>+</Text>
          </View>
          <Text style={styles.cellName}>New jar</Text>
          <Text style={styles.cellCount}> </Text>
        </Pressable>
      </View>

      {adding ? (
        <View style={styles.addCard}>
          <Text style={styles.cardTitle}>Name your new jar</Text>
          <View style={styles.addRow}>
            <TextInput
              value={name}
              onChangeText={setName}
              onSubmitEditing={addJar}
              autoFocus
              placeholder="Biology"
              placeholderTextColor="#8A8A8A"
              style={styles.input}
              accessibilityLabel="New jar name"
            />
            <Pressable accessibilityRole="button" accessibilityLabel="Add jar" onPress={addJar} style={styles.addBtn}>
              <Text style={styles.addText}>Add</Text>
            </Pressable>
          </View>
          <Pressable accessibilityRole="button" onPress={() => { setAdding(false); setName(''); }} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.quote}>
        <Star size={18} />
        <Text style={styles.quoteText}>{quote}</Text>
      </View>

      {state.gifts?.length ? (
        <>
          <Text style={styles.h2}>From friends</Text>
          <Text style={styles.sub}>Stars your friends sent you, with their notes.</Text>
          <View style={{ marginTop: 8 }}>
            {state.gifts
              .slice()
              .sort((a, b) => b.at - a.at)
              .map((g) => (
                <View key={g.id} style={styles.note}>
                  <Star size={22} paper={FRIEND_PAPER} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.noteMeta}>
                      {g.from} · {formatDate(g.at)}
                    </Text>
                    <Text style={styles.noteText}>{g.note}</Text>
                  </View>
                </View>
              ))}
          </View>
        </>
      ) : null}

      <Text style={styles.h2}>Papers</Text>
      <Text style={styles.sub}>
        {total} stars folded.{' '}
        {toNext ? `${toNext} more to unlock ${PAPERS[unlocked].name}.` : 'Every paper unlocked.'}
      </Text>
      <View style={styles.papers}>
        {PAPERS.map((p, i) => {
          const open = i < unlocked;
          return (
            <View key={p.id} style={styles.paperCell} accessibilityLabel={open ? `${p.name}, unlocked` : `${p.name}, unlocks at ${i * STARS_PER_UNLOCK} stars`}>
              <View style={{ opacity: open ? 1 : 0.25 }}>
                <Star size={34} paper={p} />
              </View>
              <Text style={styles.paperName}>{p.name}</Text>
              <Text style={styles.paperMeta}>{open ? 'Unlocked' : `${i * STARS_PER_UNLOCK} stars`}</Text>
            </View>
          );
        })}
      </View>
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
  h2: { fontSize: 18, fontWeight: '600', marginTop: 28, color: colors.ink },
  papers: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  paperCell: { width: '30%', flexGrow: 1, alignItems: 'center', paddingVertical: 10, borderWidth: 1, borderColor: colors.line, borderRadius: 12 },
  paperName: { fontSize: 13, fontWeight: '500', color: colors.ink, marginTop: 6 },
  paperMeta: { fontSize: 12, color: colors.muted, marginTop: 1 },
  plusJar: {
    width: 84,
    height: 94,
    marginTop: 9,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#9A9A9A',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: { fontSize: 34, fontWeight: '300', color: colors.ink },
  addCard: { backgroundColor: colors.soft, borderRadius: 12, padding: 14, marginTop: 16 },
  addRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  input: { flex: 1, minWidth: 0, height: 46, backgroundColor: '#fff', borderWidth: 1, borderColor: '#D6D6D4', borderRadius: 11, paddingHorizontal: 12, fontSize: 15, color: colors.ink },
  addBtn: { height: 46, paddingHorizontal: 18, borderRadius: 11, backgroundColor: colors.ink, justifyContent: 'center' },
  addText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  cancel: { height: 40, justifyContent: 'center', alignSelf: 'flex-start' },
  cancelText: { fontSize: 14, color: colors.muted },
  noteEmpty: { fontSize: 16, color: colors.muted, marginTop: 3, fontStyle: 'italic' },
  editHint: { fontSize: 13, color: colors.muted, alignSelf: 'center', paddingLeft: 8 },
  editInput: { height: 44, borderWidth: 1, borderColor: '#D6D6D4', borderRadius: 10, paddingHorizontal: 12, fontSize: 15, color: colors.ink, marginTop: 6 },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  saveBtn: { height: 38, paddingHorizontal: 16, borderRadius: 10, backgroundColor: colors.ink, justifyContent: 'center' },
  saveText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  quote: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.soft, borderRadius: 12, padding: 14, marginTop: 20 },
  quoteText: { flex: 1, fontSize: 15, fontWeight: '500', color: colors.ink, lineHeight: 21 },
  back: { height: 44, justifyContent: 'center' },
  backText: { fontSize: 16, color: colors.ink, fontWeight: '500' },
  note: { flexDirection: 'row', gap: 12, paddingVertical: 14, borderTopWidth: 1, borderColor: colors.line },
  noteMeta: { fontSize: 13, color: colors.muted },
  noteText: { fontSize: 16, color: colors.ink, marginTop: 3, lineHeight: 22 },
});
