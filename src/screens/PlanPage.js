import { useState } from 'react';
import { View, Text, Pressable, TextInput, ScrollView, Switch, StyleSheet } from 'react-native';
import { colors } from '../theme';
import { newId, subjectName } from '../data';

// A short list of concrete next steps. The top one is what Start shows.
export default function PlanPage({ state, update, onReset }) {
  const [text, setText] = useState('');
  const [subjectId, setSubjectId] = useState(state.subjects[0]?.id);
  const [newSubject, setNewSubject] = useState('');

  const addStep = () => {
    const t = text.trim();
    if (!t) return;
    update((s) => ({ ...s, steps: [...s.steps, { id: newId(), subjectId, text: t }] }));
    setText('');
  };
  const toTop = (id) =>
    update((s) => {
      const step = s.steps.find((x) => x.id === id);
      return { ...s, steps: [step, ...s.steps.filter((x) => x.id !== id)] };
    });
  const remove = (id) => update((s) => ({ ...s, steps: s.steps.filter((x) => x.id !== id) }));
  const addSubject = () => {
    const n = newSubject.trim();
    if (!n) return;
    const id = newId();
    update((s) => ({ ...s, subjects: [...s.subjects, { id, name: n }] }));
    setSubjectId(id);
    setNewSubject('');
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <Text style={styles.h1}>Next steps</Text>
      <Text style={styles.sub}>Small and concrete, like "Problems 7–10". The top one is what Start shows.</Text>

      <View style={{ marginTop: 18, borderTopWidth: 1, borderColor: colors.line }}>
        {state.steps.length === 0 ? (
          <Text style={[styles.sub, { paddingVertical: 14 }]}>No steps yet. Start will offer free study.</Text>
        ) : (
          state.steps.map((st, i) => (
            <View key={st.id} style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowSubject}>{i === 0 ? `Up next · ${subjectName(state, st.subjectId)}` : subjectName(state, st.subjectId)}</Text>
                <Text style={styles.rowText}>{st.text}</Text>
              </View>
              {i > 0 ? (
                <Pressable accessibilityRole="button" onPress={() => toTop(st.id)} style={styles.small}>
                  <Text style={styles.smallText}>Do next</Text>
                </Pressable>
              ) : null}
              <Pressable accessibilityRole="button" onPress={() => remove(st.id)} style={styles.small}>
                <Text style={styles.smallText}>Remove</Text>
              </Pressable>
            </View>
          ))
        )}
      </View>

      <Text style={styles.h2}>Add a step</Text>
      <View style={styles.chips}>
        {state.subjects.map((s) => (
          <Pressable
            key={s.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: subjectId === s.id }}
            onPress={() => setSubjectId(s.id)}
            style={[styles.chip, subjectId === s.id && styles.chipOn]}
          >
            <Text style={[styles.chipText, subjectId === s.id && { color: '#fff' }]}>{s.name}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.addRow}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={addStep}
          placeholder="Read pages 40–45"
          placeholderTextColor="#8A8A8A"
          style={styles.input}
          accessibilityLabel="New step"
        />
        <Pressable accessibilityRole="button" onPress={addStep} style={styles.addBtn}>
          <Text style={styles.addText}>Add</Text>
        </Pressable>
      </View>

      <Text style={styles.h2}>Subjects</Text>
      <Text style={styles.sub}>Each subject has its own jar.</Text>
      <View style={styles.addRow}>
        <TextInput
          value={newSubject}
          onChangeText={setNewSubject}
          onSubmitEditing={addSubject}
          placeholder="New subject, like Biology"
          placeholderTextColor="#8A8A8A"
          style={styles.input}
          accessibilityLabel="New subject"
        />
        <Pressable accessibilityRole="button" onPress={addSubject} style={styles.addBtn}>
          <Text style={styles.addText}>Add</Text>
        </Pressable>
      </View>

      <Text style={styles.h2}>Settings</Text>
      <View style={[styles.setting, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.strong}>Demo speed</Text>
          <Text style={styles.muted}>One second counts as one minute, for presenting.</Text>
        </View>
        <Switch
          value={state.demoSpeed}
          onValueChange={(v) => update((s) => ({ ...s, demoSpeed: v }))}
          trackColor={{ true: colors.ink, false: '#BDBDBD' }}
          thumbColor="#fff"
          activeThumbColor="#fff"
        />
      </View>
      <Pressable accessibilityRole="button" onPress={onReset} style={styles.setting}>
        <Text style={styles.strong}>Reset demo data</Text>
        <Text style={styles.muted}>Restores the sample subjects, steps and stars.</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  h1: { fontSize: 34, fontWeight: '700', letterSpacing: -0.8, color: colors.ink },
  sub: { fontSize: 15, color: colors.muted, marginTop: 4, lineHeight: 21 },
  h2: { fontSize: 18, fontWeight: '600', marginTop: 28, color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, borderBottomWidth: 1, borderColor: colors.line, paddingVertical: 10 },
  rowSubject: { fontSize: 12, color: colors.muted, fontWeight: '500' },
  rowText: { fontSize: 16, fontWeight: '500', color: colors.ink, marginTop: 2 },
  small: { padding: 8, minHeight: 44, justifyContent: 'center' },
  smallText: { fontSize: 13, color: colors.muted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  chip: { paddingHorizontal: 14, height: 38, borderRadius: 19, borderWidth: 1, borderColor: '#CFCFCD', justifyContent: 'center' },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 14, fontWeight: '500', color: colors.ink },
  addRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  input: { flex: 1, height: 46, borderWidth: 1, borderColor: '#D6D6D4', borderRadius: 11, paddingHorizontal: 12, fontSize: 15, color: colors.ink },
  addBtn: { height: 46, paddingHorizontal: 18, borderRadius: 11, backgroundColor: colors.ink, justifyContent: 'center' },
  addText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  setting: { paddingVertical: 12, borderTopWidth: 1, borderColor: colors.line, marginTop: 6 },
  strong: { fontSize: 15, fontWeight: '500', color: colors.ink },
  muted: { fontSize: 13, color: colors.muted, marginTop: 2 },
});
