import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, T } from '../store';
import { Orb } from '../three/Orb';
import { Stage } from '../three/Stage';

const STEPS = [
  { label: 'Breathe in', seconds: 4, size: 1.3 },
  { label: 'Hold', seconds: 4, size: 1.3 },
  { label: 'Breathe out', seconds: 6, size: 0.7 },
];

export function BreatheScreen() {
  const { top } = useSafeAreaInsets();
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  const [left, setLeft] = useState(STEPS[0].seconds);
  const [rounds, setRounds] = useState(0);
  const now = STEPS[step];

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => {
      if (left > 1) return setLeft(left - 1);
      const next = (step + 1) % STEPS.length;
      if (next === 0) setRounds(rounds + 1);
      setStep(next);
      setLeft(STEPS[next].seconds);
    }, 1000);
    return () => clearTimeout(t);
  }, [running, left, step, rounds]);

  const toggle = () => {
    setRunning(!running);
    setStep(0);
    setLeft(STEPS[0].seconds);
    if (!running) setRounds(0);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#D8E2FF', paddingTop: top + 8, padding: 20 }}>
      <Text style={T.title}>Breathe</Text>
      <Text style={T.body}>In for 4, hold for 4, out for 6. Follow the ball.</Text>
      <Stage style={{ flex: 1 }} camera={[0, 0, 9]}>
        <Orb size={running ? now.size : 1} seconds={running ? now.seconds : 1} />
      </Stage>
      <View style={{ alignItems: 'center', gap: 4, marginBottom: 16 }}>
        <Text style={T.title}>{running ? `${now.label} ${left}` : 'Ready when you are'}</Text>
        <Text style={T.small}>{rounds} full {rounds === 1 ? 'round' : 'rounds'}</Text>
      </View>
      <Button label={running ? 'Stop' : 'Start breathing'} onPress={toggle} />
    </View>
  );
}
