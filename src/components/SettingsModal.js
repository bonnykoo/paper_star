import { View, Text, Pressable, Switch, Modal, ScrollView, StyleSheet } from 'react-native';
import { colors } from '../theme';

// App settings, opened from the gear on Start: timer direction, demo speed, reset.
export default function SettingsModal({ visible, state, update, onReset, onClose }) {
  const countUp = state.countUp !== false;
  const option = (value, label, hint) => {
    const on = countUp === value;
    return (
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ selected: on }}
        onPress={() => update((s) => ({ ...s, countUp: value }))}
        style={[styles.option, on && styles.optionOn]}
      >
        <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.dot} /> : null}</View>
        <View style={{ flex: 1 }}>
          <Text style={styles.strong}>{label}</Text>
          <Text style={styles.muted}>{hint}</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.scrim}>
        <View style={styles.sheet}>
          <ScrollView contentContainerStyle={{ paddingBottom: 8 }}>
            <View style={styles.header}>
              <Text style={styles.title} accessibilityRole="header">
                Settings
              </Text>
              <Pressable accessibilityRole="button" onPress={onClose} style={styles.done}>
                <Text style={styles.doneText}>Done</Text>
              </Pressable>
            </View>

            <Text style={styles.h2}>Timer</Text>
            <View style={{ gap: 8 }} accessibilityRole="radiogroup">
              {option(true, 'Count up', 'Shows how long you have studied.')}
              {option(false, 'Count down', 'Shows the time left until your session is up.')}
            </View>

            <Text style={styles.h2}>Presenting</Text>
            <View style={[styles.row, styles.line]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.strong}>Demo speed</Text>
                <Text style={styles.muted}>One second counts as one minute.</Text>
              </View>
              <Switch
                value={!!state.demoSpeed}
                onValueChange={(v) => update((s) => ({ ...s, demoSpeed: v }))}
                trackColor={{ true: colors.ink, false: '#BDBDBD' }}
                thumbColor="#fff"
                activeThumbColor="#fff"
                accessibilityLabel="Demo speed"
              />
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onReset();
                onClose();
              }}
              style={styles.line}
            >
              <Text style={styles.strong}>Reset demo data</Text>
              <Text style={styles.muted}>Restores the sample jars, tasks and stars, and shows the welcome again.</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 24, paddingBottom: 32, maxHeight: '85%' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 26, fontWeight: '700', color: colors.ink, letterSpacing: -0.5 },
  done: { minHeight: 44, paddingHorizontal: 6, justifyContent: 'center' },
  doneText: { fontSize: 16, fontWeight: '600', color: colors.ink },
  h2: { fontSize: 15, fontWeight: '600', color: colors.muted, marginTop: 22, marginBottom: 10 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.line },
  optionOn: { borderColor: colors.ink, borderWidth: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#BDBDBD', alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: colors.ink },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  line: { paddingVertical: 12, borderTopWidth: 1, borderColor: colors.line },
  strong: { fontSize: 15, fontWeight: '500', color: colors.ink },
  muted: { fontSize: 13, color: colors.muted, marginTop: 2 },
});
