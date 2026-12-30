import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as repo from '../db/repo';
import { F, INK, moodOf, TAGS } from '../moods';
import { brightTag, counts, lastDays, roughPatch, streak } from '../stats';
import { Button, Card, Icon, showError, T, useStore } from '../store';
import { MonthBlocks, MoodRing, WeekBars } from '../three/Charts';
import { Stage } from '../three/Stage';

const VIEWS = [
  { id: 'week', label: 'Week', hint: 'Taller bars are brighter days. Drag to turn.' },
  { id: 'month', label: '5 weeks', hint: 'One block per day, oldest at the back.' },
  { id: 'mix', label: 'Mood mix', hint: 'How often each mood showed up.' },
] as const;

export function InsightsScreen() {
  const { db, entries, reload } = useStore();
  const { top } = useSafeAreaInsets();
  const [view, setView] = useState<(typeof VIEWS)[number]['id']>('week');
  const week = lastDays(entries, 7);
  const mix = counts(entries);
  const bright = TAGS.find((t) => t.id === brightTag(entries));
  const hasSamples = entries.some((e) => e.note === 'Sample entry');

  return (
    <ScrollView style={{ backgroundColor: '#CFE9E1' }} contentContainerStyle={{ padding: 14, paddingTop: top + 8, gap: 12 }}>
      <Text style={T.title}>Insights</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {VIEWS.map((v) => (
          <Pressable key={v.id} onPress={() => setView(v.id)} style={{ flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 16, backgroundColor: view === v.id ? INK : '#FFFFFF' }}>
            <Text style={{ fontFamily: F.display, fontSize: 16, color: view === v.id ? '#FFFFFF' : INK }}>{v.label}</Text>
          </Pressable>
        ))}
      </View>

      <Stage key={view} style={{ height: 300 }} camera={[0, 2, 9.5]} target={[0, 0.2, 0]} limit={view === 'mix' ? Math.PI : 0.7}>
        {view === 'week' ? <WeekBars days={week} /> : view === 'month' ? <MonthBlocks days={lastDays(entries, 35)} /> : <MoodRing counts={mix} />}
      </Stage>
      <Text style={[T.small, { textAlign: 'center' }]}>{VIEWS.find((v) => v.id === view)!.hint}</Text>

      {view === 'week' && (
        <View style={{ flexDirection: 'row' }}>
          {week.map((d) => (
            <View key={d.key} style={{ flex: 1, alignItems: 'center' }}>
              {d.mood ? <Icon name={d.mood} size={34} /> : <View style={{ height: 34, justifyContent: 'center' }}><Text style={T.small}>–</Text></View>}
              <Text style={T.small}>{d.date.toLocaleDateString('en', { weekday: 'short' })}</Text>
            </View>
          ))}
        </View>
      )}
      {view === 'mix' && (
        <Card>
          {mix.map((c) => (
            <View key={c.mood} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 16, height: 16, borderRadius: 5, backgroundColor: moodOf(c.mood).color }} />
              <Text style={[T.body, { flex: 1 }]}>{moodOf(c.mood).label}</Text>
              <Text style={T.head}>{c.n}</Text>
            </View>
          ))}
        </Card>
      )}

      <Card>
        <Text style={T.head}>{streak(entries)} day streak</Text>
        <Text style={T.body}>{entries.length} check-ins in total.</Text>
        {bright && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Icon name={bright.id} size={44} />
            <Text style={[T.body, { flex: 1 }]}>{bright.label} shows up most on your good days.</Text>
          </View>
        )}
      </Card>
      {roughPatch(entries) && (
        <Card>
          <Text style={T.head}>It has been a heavy few days</Text>
          <Text style={T.body}>Talking to someone you trust, or a counsellor, can help. You do not have to sort it out alone.</Text>
        </Card>
      )}

      {hasSamples ? (
        <Button quiet label="Remove sample data" onPress={() => repo.removeSamples(db).then(reload).catch(showError)} />
      ) : (
        <Button quiet label="Add two weeks of sample data" onPress={() => repo.addSamples(db).then(reload).catch(showError)} />
      )}
    </ScrollView>
  );
}
