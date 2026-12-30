import { AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold } from '@expo-google-fonts/atkinson-hyperlegible';
import { Baloo2_700Bold } from '@expo-google-fonts/baloo-2';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import * as SQLite from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Keyboard, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as repo from './src/db/repo';
import { F, INK, MUTED } from './src/moods';
import { BreatheScreen } from './src/screens/BreatheScreen';
import { InsightsScreen } from './src/screens/InsightsScreen';
import { JournalScreen } from './src/screens/JournalScreen';
import { MeScreen } from './src/screens/MeScreen';
import { TodayScreen } from './src/screens/TodayScreen';
import { Icon, showError, StoreProvider } from './src/store';
import { DEFAULT_LOOK, Look } from './src/three/Buddy';

const Tab = createBottomTabNavigator();
const TABS = [
  { name: 'Today', icon: 'today', component: TodayScreen },
  { name: 'Journal', icon: 'journal', component: JournalScreen },
  { name: 'Insights', icon: 'insights', component: InsightsScreen },
  { name: 'Breathe', icon: 'breathe', component: BreatheScreen },
  { name: 'Me', icon: 'me', component: MeScreen },
];

function TabBar({ state, navigation }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', () => setTyping(true));
    const b = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  if (typing) return null;
  return (
    <View style={{ flexDirection: 'row', backgroundColor: '#FFFFFF', paddingTop: 6, paddingBottom: bottom + 6 }}>
      {state.routes.map((route, i) => {
        const on = state.index === i;
        return (
          <Pressable key={route.key} accessibilityRole="tab" accessibilityLabel={route.name} accessibilityState={{ selected: on }} onPress={() => navigation.navigate(route.name)} style={{ flex: 1, alignItems: 'center' }}>
            <View style={{ transform: [{ translateY: on ? -3 : 0 }, { scale: on ? 1.18 : 1 }], opacity: on ? 1 : 0.7 }}>
              <Icon name={TABS[i].icon} size={34} />
            </View>
            <Text style={{ fontFamily: F.display, fontSize: 12, color: on ? INK : MUTED }}>{route.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function App() {
  const [fonts, fontError] = useFonts({ Baloo2_700Bold, AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold });
  const [db, setDb] = useState<repo.Db>();
  const [entries, setEntries] = useState<repo.Entry[]>([]);
  const [name, setNameState] = useState('');
  const [look, setLookState] = useState<Look>(DEFAULT_LOOK);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const opened = (await SQLite.openDatabaseAsync('moodmate.db')) as unknown as repo.Db;
      await repo.init(opened);
      setEntries(await repo.entries(opened));
      setNameState(await repo.getSetting(opened, 'name', ''));
      setLookState({ ...DEFAULT_LOOK, ...(await repo.getSetting(opened, 'look', DEFAULT_LOOK)) });
      setDb(opened);
    })().catch((e) => setError(String(e)));
  }, []);

  const reload = useCallback(async () => { if (db) setEntries(await repo.entries(db)); }, [db]);

  if (error) return <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}><Text>MoodMate could not open its journal. Close the app and try again.{'\n\n'}{error}</Text></View>;
  if (!db || !(fonts || fontError)) return <View style={{ flex: 1, backgroundColor: '#62C68A' }} />;

  const setName = (n: string) => { setNameState(n); repo.setSetting(db, 'name', n).catch(showError); };
  const setLook = (l: Look) => { setLookState(l); repo.setSetting(db, 'look', l).catch(showError); };

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <StoreProvider value={{ db, entries, reload, name, setName, look, setLook }}>
        <NavigationContainer>
          <Tab.Navigator tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false }}>
            {TABS.map((t) => <Tab.Screen key={t.name} name={t.name} component={t.component} />)}
          </Tab.Navigator>
        </NavigationContainer>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
