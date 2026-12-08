import { useState } from 'react';
import { View, Text, Pressable, TextInput, ScrollView, Switch, StyleSheet } from 'react-native';
import Star from '../components/Star';
import { colors } from '../theme';
import { formatMinutes } from '../data';

const GOALS = [60, 120, 180];

// Decide what to study ahead of time, so starting has no decisions (Section 6.3).
export default function PlannerPage({ state, todayMinutes, update, onReset }) {
  const [draft, setDraft] = useState('');
  const pct = Math.min(100, Math.round((todayMinutes / state.dailyGoalMinutes) * 100));
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const addTask = () => {
    const name = draft.trim();
    if (!name) return;
    update((s) => ({ ...s, tasks: [...s.tasks, { id: Math.random().toString(36).slice(2), name, done: false }] }));
    setDraft('');
  };
  const toggle = (id) =>
    update((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }));
  const remove = (id) => update((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));

  return (
    <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <Star size={40} fold="#fff" />
      <Text style={styles.h1}>Planner</Text>
      <Text style={styles.date}>{today}</Text>

      <Text style={styles.h2}>Today</Text>
      <View style={{ borderTopWidth: 1, borderColor: colors.line }}>
        {state.tasks.map((t) => (
          <View key={t.id} style={styles.task}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: t.done }}
              accessibilityLabel={t.name}
              onPress={() => toggle(t.id)}
              style={styles.taskMain}
            >
              <Star size={22} fill={t.done ? colors.ink : 'transparent'} stroke={colors.ink} />
              <Text style={[styles.taskText, t.done && styles.taskDone]}>{t.name}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => remove(t.id)} style={styles.remove}>
              <Text style={styles.removeText}>Remove</Text>
            </Pressable>
          </View>
        ))}
      </View>
      <View style={styles.addRow}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={addTask}
          placeholder="Add a task, like Biology: Chapter 2"
          placeholderTextColor="#8A8A8A"
          style={styles.input}
          returnKeyType="done"
          accessibilityLabel="New task"
        />
        <Pressable accessibilityRole="button" onPress={addTask} style={styles.addBtn}>
          <Text style={styles.addText}>Add</Text>
        </Pressable>
      </View>
      <Text style={styles.hint}>The top open task is what Start shows next.</Text>

      <Text style={styles.h2}>Daily goal</Text>
      <View style={styles.card}>
        <View style={styles.between}>
          <Text style={styles.strong}>{formatMinutes(todayMinutes)}</Text>
          <Text style={styles.muted}>of {formatMinutes(state.dailyGoalMinutes)}</Text>
        </View>
        <View style={styles.bar}>
          <View style={[styles.barFill, { width: `${pct}%` }]} />
        </View>
        <View style={styles.chips}>
          {GOALS.map((g) => {
            const on = state.dailyGoalMinutes === g;
            return (
              <Pressable
                key={g}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => update((s) => ({ ...s, dailyGoalMinutes: g }))}
                style={[styles.chip, on && styles.chipOn]}
              >
                <Text style={[styles.chipText, on && { color: '#fff' }]}>{formatMinutes(g)}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Text style={styles.h2}>Settings</Text>
      <View style={[styles.between, styles.setting]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.strong}>Demo speed</Text>
          <Text style={styles.muted}>One second counts as one minute, for presenting.</Text>
        </View>
        <Switch
          value={state.demoSpeed}
          onValueChange={(v) => update((s) => ({ ...s, demoSpeed: v }))}
          trackColor={{ true: colors.ink, false: '#BDBDBD' }}
          thumbColor="#fff"
        />
      </View>
      <Pressable accessibilityRole="button" onPress={onReset} style={styles.setting}>
        <Text style={styles.strong}>Reset demo data</Text>
        <Text style={styles.muted}>Clears sessions and restores the sample tasks.</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  h1: { fontSize: 34, fontWeight: '700', letterSpacing: -0.8, marginTop: 10, color: colors.ink },
  date: { fontSize: 15, color: colors.muted, marginTop: 4 },
  h2: { fontSize: 18, fontWeight: '600', marginTop: 28, marginBottom: 8, color: colors.ink },
  task: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: colors.line, minHeight: 50 },
  taskMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 8 },
  taskText: { fontSize: 15, fontWeight: '500', color: colors.ink, flex: 1 },
  taskDone: { color: colors.muted, textDecorationLine: 'line-through' },
  remove: { padding: 10 },
  removeText: { fontSize: 13, color: colors.muted },
  addRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  input: {
    flex: 1,
    height: 46,
    borderWidth: 1,
    borderColor: '#D6D6D4',
    borderRadius: 11,
    paddingHorizontal: 12,
    fontSize: 15,
    color: colors.ink,
  },
  addBtn: { height: 46, paddingHorizontal: 18, borderRadius: 11, backgroundColor: colors.ink, justifyContent: 'center' },
  addText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  hint: { fontSize: 13, color: colors.muted, marginTop: 8 },
  card: { backgroundColor: colors.soft, borderRadius: 12, padding: 15 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  strong: { fontSize: 15, fontWeight: '500', color: colors.ink },
  muted: { fontSize: 13, color: colors.muted, marginTop: 2 },
  bar: { height: 6, borderRadius: 3, backgroundColor: '#E2E2E0', marginTop: 10, overflow: 'hidden' },
  barFill: { height: 6, backgroundColor: colors.ink },
  chips: { flexDirection: 'row', gap: 8, marginTop: 14 },
  chip: { paddingHorizontal: 14, height: 36, borderRadius: 18, borderWidth: 1, borderColor: '#CFCFCD', justifyContent: 'center' },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 14, fontWeight: '500', color: colors.ink },
  setting: { paddingVertical: 12, borderTopWidth: 1, borderColor: colors.line },
});
