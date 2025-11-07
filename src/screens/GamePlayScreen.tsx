import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  Image,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { nanoid } from 'nanoid/non-secure';
import { RootStackParamList, PlayerDTO } from '../navigation/types';

const BG = require('../assets/background.png');
const PANEL = require('../assets/onb_text_panel.png');
const BTN_GREEN = require('../assets/onb_btn_green.png');
const BTN_GRAY = require('../assets/onb_btn_g.png');
const ICON_PHOTO = require('../assets/icon_photo.png');

type Props = NativeStackScreenProps<RootStackParamList, 'GamePlay'>;

const TASKS: string[] = [
  'Imagine yourself catching a giant fish!',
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

const BROWN = '#4B2606';

export default function GamePlayScreen({ route, navigation }: Props) {
  const { width } = useWindowDimensions();
  const scale = useMemo(() => Math.min(1, width / 430), [width]);

  const passedPlayers: PlayerDTO[] = (route.params?.players as PlayerDTO[]) ?? [];
  const players: PlayerDTO[] = useMemo(
    () => passedPlayers.slice(0, 2),
    [passedPlayers]
  );

  const ROUNDS = 5;
  const [round, setRound] = useState<number>(1);
  const [turn, setTurn] = useState<number>(0);

  const initialScores = useMemo<Record<string, number>>(() => {
    const acc: Record<string, number> = {};
    for (const p of players) acc[p.id] = 0;
    return acc;
  }, [players]);
  const [scores, setScores] = useState<Record<string, number>>(initialScores);

  const PANEL_W = Math.min(400 * scale, width * 0.9);
  const PANEL_H = 190 * scale;
  const BTN_W = 320 * scale;
  const BTN_H = 120 * scale;

  const current: PlayerDTO | undefined = players[turn];

  const task = useMemo(() => {
    const idx = Math.floor(Math.random() * TASKS.length);
    return TASKS[idx];
  }, [round, turn]);

  const goNext = () => {
    const nextTurn = turn + 1;
    if (nextTurn < players.length) {
      setTurn(nextTurn);
      return;
    }
    if (round < ROUNDS) {
      setRound(r => r + 1);
      setTurn(0);
    } else {
      const finalPlayers: PlayerDTO[] = players.map(p => ({
        ...p,
        score: scores[p.id] ?? 0,
      }));
      navigation.navigate('Result', { sessionId: nanoid(), players: finalPlayers });
    }
  };

  const onCompleted = () => {
    if (current?.id) {
      setScores(prev => ({ ...prev, [current.id]: (prev[current.id] ?? 0) + 1 }));
    }
    goNext();
  };

  const onSkipped = () => {
    goNext();
  };

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <View style={{ height: 40 }} />

      <ImageBackground source={PANEL} resizeMode="contain" style={[styles.panel, { width: PANEL_W, height: PANEL_H }]}>
        <View style={styles.topRowWrap}>
          <View style={styles.centeredTopRow}>
            <View style={styles.avatarBox}>
              {current?.avatarUri ? (
                <Image source={{ uri: current.avatarUri }} style={styles.avatar} />
              ) : (
                <Image source={ICON_PHOTO} style={[styles.avatar, { tintColor: '#fff' }]} />
              )}
            </View>
            <Text numberOfLines={2} style={styles.topName}>
              {current?.name ?? 'PLAYER'}
            </Text>
          </View>
        </View>
      </ImageBackground>

      <ImageBackground
        source={PANEL}
        resizeMode="contain"
        style={[styles.panel, { width: PANEL_W, height: PANEL_H, marginTop: 16 }]}
      >
        <Text style={styles.roundTitle}>ROUND {round} / {ROUNDS}</Text>
        <Text style={styles.taskText}>{task}</Text>
      </ImageBackground>

      <Pressable onPress={onCompleted} style={{ width: BTN_W, height: BTN_H, alignSelf: 'center', marginTop: 22 }}>
        <ImageBackground source={BTN_GREEN} resizeMode="contain" style={styles.btn}>
          <Text style={styles.btnText}>COMPLETED</Text>
        </ImageBackground>
      </Pressable>

      <Pressable onPress={onSkipped} style={{ width: BTN_W, height: BTN_H, alignSelf: 'center', marginTop: 18 }}>
        <ImageBackground source={BTN_GRAY} resizeMode="contain" style={styles.btn}>
          <Text style={[styles.btnText, { color: '#2E2E2E' }]}>NOT INCLUDED</Text>
        </ImageBackground>
      </Pressable>

      <Pressable onPress={() => navigation.replace('Home')} style={styles.exitWrap}>
        <Text style={styles.exitText}>EXIT TO HOME</Text>
      </Pressable>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  panel: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  topRowWrap: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  centeredTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 14 },
  avatarBox: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: BROWN,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatar: { width: '88%', height: '88%', resizeMode: 'contain' },
  topName: { flexShrink: 1, color: '#fff', fontWeight: '900', fontSize: 20, marginLeft: 6 },
  roundTitle: { color: '#FFFFFF', fontWeight: '900', fontSize: 28, textAlign: 'center', letterSpacing: 1, marginBottom: 8 },
  taskText: { color: '#FFFFFF', fontWeight: '900', fontSize: 20, textAlign: 'center', width: '86%', lineHeight: 26 },
  btn: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 22, letterSpacing: 0.5, textAlign: 'center' },
  exitWrap: { position: 'absolute', bottom: 22, alignSelf: 'center' },
  exitText: { color: '#FFFFFF', opacity: 0.9, fontWeight: '700', letterSpacing: 1 },
});
