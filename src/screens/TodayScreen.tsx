import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as repo from '../db/repo';
import { F, INK, MoodId, moodOf, MOODS, MUTED, TAGS } from '../moods';
import { Button, Card, Icon, showError, T, useStore } from '../store';
import { Stage } from '../three/Stage';
import { World } from '../three/World';

export function TodayScreen() {
  const { db, reload, name, look } = useStore();
  const { top } = useSafeAreaInsets();
  const [mood, setMood] = useState<MoodId>('good');
  const [intensity, setIntensity] = useState(3);
  const [tags, setTags] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const info = moodOf(mood);

  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 3000);
    return () => clearTimeout(t);
  }, [saved]);

  const pick = (m: MoodId) => {
    setMood(m);
    setSaved(false);
    Haptics.selectionAsync().catch(() => {});
  };
  const save = async () => {
    try {
      await repo.addEntry(db, { mood, intensity, tags, note, created_at: Date.now() });
      await reload();
      setTags([]);
      setNote('');
      setSaved(true);
    } catch (e) {
      showError(e);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: info.color }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: top + 8, paddingBottom: 24 }}>
        <View style={{ paddingHorizontal: 20 }}>
          <Text style={T.title}>{name ? `How are you, ${name}?` : 'How are you today?'}</Text>
          <Text style={T.body}>{saved ? 'Saved to your journal.' : info.say}</Text>
        </View>

        <Stage style={{ height: 320 }} camera={[0, 1.8, 9.3]} target={[0, 0.35, 0]} limit={0.8}>
          <World mood={mood} look={look} />
        </Stage>

        <View style={{ paddingHorizontal: 14, gap: 12 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {MOODS.map((m) => (
              <Pressable key={m.id} onPress={() => pick(m.id)} accessibilityState={{ selected: m.id === mood }} style={{ width: '33.33%', padding: 4 }}>
                <View style={{ alignItems: 'center', paddingVertical: 8, borderRadius: 22, backgroundColor: m.id === mood ? '#FFFFFF' : '#FFFFFF66', borderBottomWidth: m.id === mood ? 5 : 0, borderColor: INK }}>
                  <Icon name={m.id} size={70} />
                  <Text style={{ fontFamily: F.display, fontSize: 15, color: INK }}>{m.label}</Text>
                </View>
              </Pressable>
            ))}
          </View>

          <Card>
            <Text style={T.head}>How strong is it?</Text>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable key={n} onPress={() => setIntensity(n)} accessibilityLabel={`Strength ${n} of 5`} style={{ flex: 1, justifyContent: 'flex-end', height: 62 }}>
                  <View style={{ height: 16 + n * 9, borderRadius: 10, backgroundColor: n <= intensity ? info.color : '#EDEBF5', borderBottomWidth: 4, borderColor: n <= intensity ? '#00000033' : '#D9D5E8' }} />
                </Pressable>
              ))}
            </View>

            <Text style={T.head}>What is it about?</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {TAGS.map((t) => {
                const on = tags.includes(t.id);
                return (
                  <Pressable key={t.id} onPress={() => setTags(on ? tags.filter((x) => x !== t.id) : [...tags, t.id])} accessibilityState={{ selected: on }} style={{ width: '33.33%', alignItems: 'center', paddingVertical: 8, borderRadius: 18, borderWidth: 2, borderColor: on ? INK : 'transparent' }}>
                    <Icon name={t.id} size={46} />
                    <Text style={T.small}>{t.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <TextInput value={note} onChangeText={setNote} placeholder="Write a few words (optional)" placeholderTextColor={MUTED} multiline maxLength={400} style={{ fontFamily: F.body, fontSize: 16, color: INK, backgroundColor: '#F2F0F9', borderRadius: 16, padding: 14, minHeight: 84, textAlignVertical: 'top' }} />
            <Button label="Save check-in" onPress={save} />
          </Card>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
