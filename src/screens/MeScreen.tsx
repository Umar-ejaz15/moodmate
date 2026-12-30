import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as repo from '../db/repo';
import { F, INK, MUTED } from '../moods';
import { Button, Card, showError, T, useStore } from '../store';
import { Look, SHIRTS, SKINS } from '../three/Buddy';
import { Stage } from '../three/Stage';
import { World } from '../three/World';

const HAIR: { id: Look['hair']; label: string }[] = [{ id: 'short', label: 'Short' }, { id: 'bun', label: 'Bun' }, { id: 'long', label: 'Long' }, { id: 'pony', label: 'Ponytail' }, { id: 'curly', label: 'Curly' }, { id: 'hijab', label: 'Hijab' }];
const PETS: { id: Look['pet']; label: string }[] = [{ id: 'cat', label: 'Cat' }, { id: 'bunny', label: 'Bunny' }, { id: 'none', label: 'No pet' }];

export function MeScreen() {
  const { db, reload, name, setName, look, setLook } = useStore();
  const { top } = useSafeAreaInsets();

  const swatches = (colors: string[], key: 'skin' | 'shirt') => (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      {colors.map((c, i) => (
        <Pressable key={c} onPress={() => setLook({ ...look, [key]: c })} accessibilityLabel={`${key} colour ${i + 1}`} accessibilityState={{ selected: look[key] === c }}
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c, borderWidth: look[key] === c ? 4 : 0, borderColor: INK }} />
      ))}
    </View>
  );
  const chips = <K extends 'hair' | 'pet'>(options: { id: Look[K]; label: string }[], key: K) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((o) => (
        <Pressable key={o.id} onPress={() => setLook({ ...look, [key]: o.id })} accessibilityState={{ selected: look[key] === o.id }}
          style={{ flexGrow: 1, minWidth: '29%', alignItems: 'center', paddingVertical: 10, borderRadius: 14, backgroundColor: look[key] === o.id ? INK : '#F2F0F9' }}>
          <Text style={{ fontFamily: F.display, fontSize: 16, color: look[key] === o.id ? '#FFFFFF' : INK }}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
  const clear = () =>
    Alert.alert('Delete every check-in?', 'Your whole journal is erased. This cannot be undone.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Delete all', style: 'destructive', onPress: () => repo.clearEntries(db).then(reload).catch(showError) },
    ]);

  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={{ backgroundColor: '#FFDCCF' }} contentContainerStyle={{ padding: 14, paddingTop: top + 8, gap: 12 }}>
      <Text style={T.title}>Your MoodMate</Text>
      <Stage style={{ height: 280 }} camera={[0, 1.8, 9.3]} target={[0, 0.35, 0]} limit={0.8}>
        <World mood="good" look={look} />
      </Stage>
      <Card>
        <Text style={T.head}>Your name</Text>
        <TextInput value={name} onChangeText={setName} maxLength={20} placeholder="What should I call you?" placeholderTextColor={MUTED} style={{ fontFamily: F.body, fontSize: 16, color: INK, backgroundColor: '#F2F0F9', borderRadius: 14, padding: 12 }} />
        <Text style={T.head}>Skin</Text>
        {swatches(SKINS, 'skin')}
        <Text style={T.head}>Clothes</Text>
        {swatches(SHIRTS, 'shirt')}
        <Text style={T.head}>Hair</Text>
        {chips(HAIR, 'hair')}
        <Text style={T.head}>Pet</Text>
        {chips(PETS, 'pet')}
      </Card>
      <Card>
        <Text style={T.head}>Your privacy</Text>
        <Text style={T.body}>Your journal is stored only on this phone. MoodMate is a diary, not a medical tool.</Text>
        <Button quiet label="Delete all check-ins" onPress={clear} />
      </Card>
    </ScrollView>
  );
}
