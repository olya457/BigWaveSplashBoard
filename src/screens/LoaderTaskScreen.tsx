import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ImageBackground, StyleSheet, useWindowDimensions } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';

const BG = require('../assets/background.png');
const PANEL = require('../assets/onb_text_panel.png');

type Props = NativeStackScreenProps<RootStackParamList, 'LoaderTask'>;

const TASKS = [
  'Pretend to catch a giant fish!',
  'Show how you react when a fish comes off the hook.',
  'Pretend to be covered by a wave.',
  'Pretend to shout “That’s the catch!”',
  'Pretend to pull the catch with both hands.',
  'Pretend to catch fish from a boat in the rain.',
  'Pretend to proudly pose with an imaginary fish.',
  'Pretend to get your fishing line tangled in your hair.',
  'Pretend to be happy when you catch your first fish.',
  'Pretend to be outwitted by a fish.',
  'Pretend to carefully remove the fish from the hook.',
  'Pretend to be doused with water by another fisherman.',
  'Pretend to be pulled into the water by a giant fish!',
  'Pretend to cast your fishing line into the water with the strength of a champion.',
  'Pretend to celebrate and dance after a big catch.',
  'Pretend to sleep with a fishing rod in your hand.',
  'Pretend to have a fish jump out in front of you.',
  'Pretend to fall into the water but try to save your tackle.',
  'Pretend to explain that “that fish was just gigantic.”',
  'Pretend to catch a goldfish and make a wish.',
  'Pretend to fight with a fish that ran away.',
  'Pretend to have Carl call you and pretend not to hear.',
  'Pretend to be standing on a boat like the captain of a big ship.',
  'Pretend to be hit on the head by a float.',
  'Pretend to tell your friends about the “biggest fish ever caught.”',
  'Pretend to be the fish being caught.',
  'Picture holding a net and catching fish in the air.',
  'Pretend a wave has washed away your chair.',
  'Show how you dry your clothes after fishing.',
  'Picture throwing bait into the water and saying, “That’s my wave!”',
];

export default function LoaderTaskScreen({ route, navigation }: Props) {
  const { width } = useWindowDimensions();
  const scale = useMemo(() => Math.min(1, width / 430), [width]);
  const W = 370 * scale, H = 200 * scale;

  const [text, setText] = useState<string>('');
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const pickRandom = () => TASKS[Math.floor(Math.random() * TASKS.length)];

  useFocusEffect(
    useCallback(() => {
      const newText = route.params?.message ?? pickRandom();
      setText(newText);

      if (timerRef.current) clearTimeout(timerRef.current);
      const next = route.params?.next ?? 'GamePlay';
      const nextParams = (route.params as any)?.nextParams ?? {};
      timerRef.current = setTimeout(() => {
        (navigation as any).replace(next, nextParams);
      }, 20000);

      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    }, [navigation, route.params])
  );

  return (
    <ImageBackground source={BG} style={{ flex: 1 }} resizeMode="cover">
      <View style={styles.c}>
        <ImageBackground
          source={PANEL}
          style={{ width: W, height: H, alignItems: 'center', justifyContent: 'center' }}
          resizeMode="contain"
        >
          <Text style={styles.t}>{text}</Text>
        </ImageBackground>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  c: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  t: { color: '#fff', fontWeight: '800', textAlign: 'center', width: '82%', lineHeight: 20, fontSize: 14 },
});
