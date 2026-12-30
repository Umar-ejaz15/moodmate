import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as repo from '../db/repo';
import { F, INK, moodOf, TAGS } from '../moods';
import { dayKey, lastDays } from '../stats';
import { Card, Icon, showError, T, useStore } from '../store';

export function JournalScreen() {
  const { db, entries, reload } = useStore();
  const { top } = useSafeAreaInsets();
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [picked, setPicked] = useState<string | null>(null);

  const y = month.getFullYear();
  const m = month.getMonth();
  const length = new Date(y, m + 1, 0).getDate();
  const days = lastDays(entries, length, new Date(y, m, length));
  const blanks = (month.getDay() + 6) % 7; // weeks start on Monday
  const shown = entries.filter((e) => {
    const d = new Date(e.created_at);
    return picked ? dayKey(d) === picked : d.getFullYear() === y && d.getMonth() === m;
  });

  const move = (by: number) => { setMonth(new Date(y, m + by, 1)); setPicked(null); };
  const remove = (id: number) =>
    Alert.alert('Delete this check-in?', 'This cannot be undone.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => repo.deleteEntry(db, id).then(reload).catch(showError) },
    ]);

  return (
    <ScrollView style={{ backgroundColor: '#E9E6F6' }} contentContainerStyle={{ padding: 14, paddingTop: top + 8, gap: 12 }}>
      <Text style={T.title}>Journal</Text>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Pressable onPress={() => move(-1)} hitSlop={14} accessibilityLabel="Previous month"><Text style={T.title}>‹</Text></Pressable>
          <Text style={T.head}>{month.toLocaleDateString('en', { month: 'long', year: 'numeric' })}</Text>
          <Pressable onPress={() => move(1)} hitSlop={14} accessibilityLabel="Next month"><Text style={T.title}>›</Text></Pressable>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <Text key={d} style={[T.small, { width: '14.28%', textAlign: 'center' }]}>{d}</Text>)}
          {Array.from({ length: blanks }, (_, i) => <View key={`b${i}`} style={{ width: '14.28%' }} />)}
          {days.map((d) => (
            <Pressable key={d.key} onPress={() => setPicked(picked === d.key ? null : d.key)} style={{ width: '14.28%', aspectRatio: 1, padding: 2 }}>
              <View style={{ flex: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: d.mood ? moodOf(d.mood).color : '#F2F0F9', borderBottomWidth: d.mood ? 4 : 0, borderColor: '#00000030', borderWidth: picked === d.key ? 2 : 0 }}>
                <Text style={{ fontFamily: F.display, color: INK }}>{d.date.getDate()}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </Card>

      {!shown.length && (
        <Card>
          <Text style={T.head}>Nothing written here</Text>
          <Text style={T.small}>Save a check-in on the Today tab and it will appear.</Text>
        </Card>
      )}
      {shown.map((e) => (
        <Pressable key={e.id} onLongPress={() => remove(e.id)}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Icon name={e.mood} size={56} />
              <View style={{ flex: 1 }}>
                <Text style={T.head}>{moodOf(e.mood).label}, {e.intensity} of 5</Text>
                <Text style={T.small}>{new Date(e.created_at).toLocaleString('en', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</Text>
              </View>
              {e.tags.map((t) => TAGS.some((x) => x.id === t) && <Icon key={t} name={t} size={28} />)}
            </View>
            {!!e.note && <Text style={T.body}>{e.note}</Text>}
          </Card>
        </Pressable>
      ))}
      {!!shown.length && <Text style={[T.small, { textAlign: 'center' }]}>Hold a check-in to delete it.</Text>}
    </ScrollView>
  );
}
