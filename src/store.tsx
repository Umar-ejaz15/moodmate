import { createContext, useContext } from 'react';
import { Alert, Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Db, Entry } from './db/repo';
import type { Look } from './three/Buddy';
import { F, INK, MUTED, PAPER } from './moods';

type Store = { db: Db; entries: Entry[]; reload: () => Promise<void>; name: string; setName: (n: string) => void; look: Look; setLook: (l: Look) => void };
const Ctx = createContext<Store | null>(null);
export const StoreProvider = Ctx.Provider;
export const useStore = () => useContext(Ctx)!;
export const showError = (e: unknown) => Alert.alert('That did not work', e instanceof Error ? e.message : String(e));

export const ICON: Record<string, ImageSourcePropType> = {
  great: require('../assets/icons/great.png'), good: require('../assets/icons/good.png'), okay: require('../assets/icons/okay.png'),
  anxious: require('../assets/icons/anxious.png'), sad: require('../assets/icons/sad.png'), angry: require('../assets/icons/angry.png'),
  study: require('../assets/icons/study.png'), sleep: require('../assets/icons/sleep.png'), friends: require('../assets/icons/friends.png'),
  family: require('../assets/icons/family.png'), exercise: require('../assets/icons/exercise.png'), food: require('../assets/icons/food.png'),
  today: require('../assets/icons/today.png'), journal: require('../assets/icons/journal.png'), insights: require('../assets/icons/insights.png'),
  breathe: require('../assets/icons/breathe.png'), me: require('../assets/icons/me.png'),
};
export const Icon = ({ name, size }: { name: string; size: number }) => <Image source={ICON[name]} style={{ width: size, height: size }} />;

export function Button({ label, onPress, quiet }: { label: string; onPress: () => void; quiet?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.button, quiet && s.quiet, pressed && { transform: [{ translateY: 3 }], borderBottomWidth: 2 }]}>
      <Text style={[s.buttonText, quiet && { color: INK }]}>{label}</Text>
    </Pressable>
  );
}
export const Card = ({ children }: { children: React.ReactNode }) => <View style={s.card}>{children}</View>;

export const T = StyleSheet.create({
  title: { fontFamily: F.display, fontSize: 30, lineHeight: 40, color: INK },
  head: { fontFamily: F.display, fontSize: 20, lineHeight: 28, color: INK },
  body: { fontFamily: F.body, fontSize: 16, lineHeight: 23, color: INK },
  small: { fontFamily: F.body, fontSize: 14, lineHeight: 19, color: MUTED },
});
const s = StyleSheet.create({
  // A thick lower edge makes buttons look like solid objects, to match the 3D.
  button: { backgroundColor: INK, borderRadius: 18, borderBottomWidth: 5, borderColor: '#08050F', paddingVertical: 13, paddingHorizontal: 20, alignItems: 'center' },
  quiet: { backgroundColor: PAPER, borderColor: '#D9D5E8' },
  buttonText: { fontFamily: F.display, fontSize: 18, color: PAPER },
  card: { backgroundColor: PAPER, borderRadius: 26, padding: 16, gap: 12 },
});
