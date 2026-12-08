import { useEffect, useRef, useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import TabBar from './src/components/TabBar';
import WelcomeModal from './src/components/WelcomeModal';
import SettingsModal from './src/components/SettingsModal';
import StartPage from './src/screens/StartPage';
import PlanPage from './src/screens/PlanPage';
import JarsPage from './src/screens/JarsPage';
import FriendsPage, { FRIENDS } from './src/screens/FriendsPage';
import FocusScreen, { elapsedMinutes } from './src/screens/FocusScreen';
import FoldScreen from './src/screens/FoldScreen';
import { colors, QUICK_START_MINUTES } from './src/theme';
import { loadState, saveState, freshState, newId, subjectName, jarItems } from './src/data';

const START_PAGE = 1;

export default function App() {
  const [state, setState] = useState(null);
  const [mode, setMode] = useState('home'); // home | focus | fold
  const [last, setLast] = useState(null); // the session being folded
  const [page, setPage] = useState(START_PAGE);
  const [duration, setDuration] = useState(QUICK_START_MINUTES); // quick start by default
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const pager = useRef(null);

  // Load saved data. A session that was running when the app closed resumes.
  useEffect(() => {
    loadState().then((s) => {
      setState({ showMe: true, ...s });
      if (s.active) setMode('focus');
    });
  }, []);

  const update = (fn) =>
    setState((prev) => {
      const next = fn(prev);
      saveState(next);
      return next;
    });

  const goToPage = (i) => {
    setPage(i);
    pager.current?.scrollTo({ x: i * width, animated: true });
  };

  if (!state) {
    return (
      <View style={[styles.fill, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.ink} />
      </View>
    );
  }

  const step = state.steps[0] || null;

  const start = (withFriend = null) => {
    const subjectId = step?.subjectId || state.subjects[0]?.id || null;
    update((s) => ({
      ...s,
      active: {
        startedAt: Date.now(),
        subjectId,
        subjectName: subjectName(s, subjectId),
        stepId: step?.id || null,
        stepText: step?.text || null,
        withFriend,
        targetMinutes: duration,
        countUp: s.countUp !== false,
        extended: false,
        demoSpeed: s.demoSpeed,
      },
    }));
    setMode('focus');
  };

  // The session is saved here, before the note (automatic tracking).
  const endSession = (minutesRaw) => {
    const a = state.active;
    if (!a) return;
    const minutes = Math.round((minutesRaw ?? elapsedMinutes(a)) * 10) / 10;
    const session = {
      id: newId(),
      subjectId: a.subjectId,
      startedAt: a.startedAt,
      minutes,
      note: '', // optional; can be added or edited later in Jars
    };
    update((s) => ({ ...s, active: null, sessions: [...s.sessions, session] }));
    setLast({ ...session, stepId: a.stepId, stepText: a.stepText });
    setMode('fold');
  };

  const fold = ({ note, nextStep, subjectId, keepStep, paperId }) => {
    update((s) => {
      let steps = s.steps;
      if (last.stepId && !keepStep) steps = steps.filter((x) => x.id !== last.stepId);
      if (nextStep) steps = [{ id: newId(), subjectId, text: nextStep }, ...steps];
      return {
        ...s,
        steps,
        paper: paperId,
        sessions: s.sessions.map((x) => (x.id === last.id ? { ...x, note, subjectId, paperId } : x)),
      };
    });
    setLast((l) => ({ ...l, subjectId, note, paperId }));
  };

  const goHome = () => {
    setMode('home');
    setPage(START_PAGE);
  };

  const dark = mode === 'focus';
  const friendStudying = FRIENDS.find((f) => f.studying)?.name;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.fill, { backgroundColor: dark ? colors.night : colors.paper }]}>
        <StatusBar style={dark ? 'light' : 'dark'} />

        {mode === 'focus' && state.active ? (
          <FocusScreen
            active={state.active}
            onExtend={(target) => update((s) => ({ ...s, active: { ...s.active, targetMinutes: target, extended: true } }))}
            onEnd={endSession}
            onCancel={() => {
              // Stopped before 15 seconds: nothing is saved and no star is folded.
              update((s) => ({ ...s, active: null }));
              goHome();
            }}
          />
        ) : null}

        {mode === 'fold' && last ? (
          <FoldScreen
            key={last.id}
            session={last}
            subjects={state.subjects}
            jarItems={jarItems(state, last.subjectId)}
            totalStars={state.sessions.length}
            lastPaper={state.paper}
            upNext={state.steps[0]?.text}
            onFold={fold}
            onAgain={() => start()}
            onDone={goHome}
          />
        ) : null}

        {mode === 'home' ? (
          <View style={styles.fill} onLayout={(e) => {
            setWidth(e.nativeEvent.layout.width);
            setHeight(e.nativeEvent.layout.height - 62);
          }}>
            {width > 0 ? (
              <ScrollView
                ref={pager}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                contentOffset={{ x: START_PAGE * width, y: 0 }}
                onLayout={() => pager.current?.scrollTo({ x: page * width, animated: false })}
                onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
                style={styles.fill}
                contentContainerStyle={{ flexGrow: 1 }}
              >
                <View style={{ width, height }}>
                  <PlanPage state={state} update={update} />
                </View>
                <View style={{ width, height }}>
                  <StartPage
                    step={step}
                    subject={step ? subjectName(state, step.subjectId) : null}
                    friendStudying={friendStudying}
                    gift={state.inbox?.[0]}
                    onKeepGift={(g) =>
                      update((s) => ({
                        ...s,
                        inbox: (s.inbox || []).filter((x) => x.id !== g.id),
                        gifts: [...(s.gifts || []), g],
                      }))
                    }
                    duration={duration}
                    onDuration={setDuration}
                    onSettings={() => setSettingsOpen(true)}
                    onStart={() => start()}
                  />
                </View>
                <View style={{ width, height }}>
                  <JarsPage state={state} update={update} />
                </View>
                <View style={{ width, height }}>
                  <FriendsPage showMe={state.showMe} sent={state.sent} update={update} onJoin={(name) => start(name)} />
                </View>
              </ScrollView>
            ) : null}

            <TabBar current={page} onSelect={goToPage} />
            <SettingsModal
              visible={settingsOpen}
              state={state}
              update={update}
              onReset={() => {
                update(() => ({ showMe: true, ...freshState() }));
                setDuration(QUICK_START_MINUTES);
                goToPage(START_PAGE);
              }}
              onClose={() => setSettingsOpen(false)}
            />
            <WelcomeModal visible={!state.welcomed} onClose={() => update((s) => ({ ...s, welcomed: true }))} />
          </View>
        ) : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.paper },
});
