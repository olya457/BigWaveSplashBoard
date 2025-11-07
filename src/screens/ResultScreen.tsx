import React, { useMemo, useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  Image,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  Share,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, PlayerDTO } from '../navigation/types';
import { updateCurrentSession, getCurrentSession, finishSession } from '../store/gameStore';

const BG         = require('../assets/background.png');
const PANEL      = require('../assets/onb_text_panel.png');
const BTN_GREEN  = require('../assets/onb_btn_green.png');
const ICON_PHOTO = require('../assets/icon_photo.png');

type Props = NativeStackScreenProps<RootStackParamList, 'Result'>;

const GUIDE_LINES = [
  "Are you ready, fishermen? Remember: the main thing is not to win, but not to let your tackle into the water!",
  "Keep your balance and your smile — waves respect calm captains.",
  "Teamwork lands the biggest catch. Cheer each other on!",
  "Every round is a new tide. Missed one? The next wave is yours.",
];

const WISH_POOL = [
  'Sing the Wave Hymn.',
  'Do three fishing moves—cast, reel in, celebrate.',
  'Sing “Bul-bul-bul” for 10 seconds.',
  'Act out how you caught an invisible fish.',
  'Imagine a wave covering you.',
  'Put on an imaginary winner’s Panama hat.',
  'Compliment the sea.',
  'Pretend you’ve been slapped by a fish.',
  'Wave your hands and greet the waves.',
  'Raise an imaginary glass and toast “To those who never give up.”',
];

export default function ResultScreen({ route, navigation }: Props) {
  const { width, height } = useWindowDimensions();
  const wScale = Math.min(1, width / 430);
  const hScale = Math.min(1, height / 900);
  const scale  = Math.min(wScale, hScale);

  const PANEL_W = Math.min(360 * scale, width * 0.9);
  const PANEL_H = 190 * scale;
  const BTN_W   = Math.min(300 * scale, width * 0.84);
  const BTN_H   = Math.max(96 * scale, 84);

  const [players, setPlayers] = useState<PlayerDTO[]>(() => route.params.players ?? []);

  useEffect(() => {
    (async () => {
      if (players.length > 0) return; 
      const curr = await getCurrentSession();
      if (curr && curr.players?.length) {
    
        setPlayers(
          curr.players.map(p => ({
            id: (p as any).id ?? p.name,
            name: p.name,
            score: p.score ?? 0,
            avatarUri: p.avatarUri,
          }))
        );
      }
    })();
  }, [players.length]);

  useEffect(() => {
    (async () => {
      if (!players.length) return;
      const curr = await getCurrentSession();
      if (!curr) return;
      await updateCurrentSession(s => {
        const byKey = new Map<string, number>();
        players.forEach(p => byKey.set((p as any).id ?? p.name, p.score ?? 0));
        s.players = s.players.map(p => {
          const key = (p as any).id ?? p.name;
          const val = byKey.get(key);
          return typeof val === 'number' ? { ...p, score: val } : p;
        });
        return { ...s };
      });
    })();
  }, [players]);

  const p1 = players[0];
  const p2 = players[1];

  const guideText = useMemo(
    () => GUIDE_LINES[Math.floor(Math.random() * GUIDE_LINES.length)],
    []
  );

  const wishIndexParam = (route.params as any)?.wishIndex as number | undefined;
  const wishText = useMemo(() => {
    if (typeof wishIndexParam === 'number' && wishIndexParam >= 0 && wishIndexParam < WISH_POOL.length) {
      return WISH_POOL[wishIndexParam];
    }
    return WISH_POOL[Math.floor(Math.random() * WISH_POOL.length)];
  }, [wishIndexParam]);

  const shareIt = useCallback(async () => {
    const msg = `Duel result — ${p1?.name ?? 'Player 1'} ${p1?.score ?? 0} pts — ${p2?.name ?? 'Player 2'} ${p2?.score ?? 0} pts`;
    try { await Share.share({ message: msg }); } catch {}
  }, [p1?.name, p1?.score, p2?.name, p2?.score]);

  const goAward = useCallback(async () => {
    await finishSession();
    navigation.navigate('Award', {
      sessionId: route.params.sessionId,
      players: players, 
    });
  }, [navigation, route.params.sessionId, players]);

  return (
    <ImageBackground source={BG} style={s.bg} resizeMode="cover">
      <View style={s.container}>
        <View style={[s.content, { marginTop: 40 }]}>
          <StrokeTitle
            text="DUEL RESULT"
            fontSize={24 * scale}
            strokeColor="#2DC15A"
            textColor="#FFFFFF"
            offset={1.2}
          />

          <ImageBackground
            source={PANEL}
            resizeMode="contain"
            style={[s.panel, { width: PANEL_W, height: PANEL_H, paddingHorizontal: 18 * scale }]}
          >
            <View style={[s.row, { gap: 10 * scale, width: '88%' }]}>
              <View style={[
                s.square,
                { width: 54 * scale, height: 54 * scale, borderRadius: 12 * scale }
              ]}>
                <Image source={ICON_PHOTO} style={s.fill} />
              </View>
              <Text
                style={[
                  s.guideText,
                  { fontSize: 12 * scale, lineHeight: 16 * scale, flexShrink: 1, width: '86%' },
                ]}
                numberOfLines={4}
              >
                {guideText}
              </Text>
            </View>
          </ImageBackground>

          <View style={{ width: PANEL_W }}>
            {p1 ? (
              <ScoreRow
                scale={scale}
                name={(p1.name ?? 'PLAYER 1').toUpperCase()}
                points={`${p1.score ?? 0} points`}
                avatarUri={p1.avatarUri}
                spacerWidth={8 * scale}
              />
            ) : (
              <PlaceholderRow scale={scale} label="PLAYER 1 NOT SET" />
            )}

            {p2 ? (
              <ScoreRow
                style={{ marginTop: 8 * scale }}
                scale={scale}
                name={(p2.name ?? 'PLAYER 2').toUpperCase()}
                points={`${p2.score ?? 0} points`}
                avatarUri={p2.avatarUri}
                spacerWidth={8 * scale}
              />
            ) : (
              <PlaceholderRow scale={scale} label="PLAYER 2 NOT SET" style={{ marginTop: 8 * scale }} />
            )}
          </View>

          <ImageBackground
            source={PANEL}
            resizeMode="contain"
            style={[s.panel, { width: PANEL_W, height: PANEL_H, paddingHorizontal: 18 * scale }]}
          >
            <Text style={[s.wishTitle, { fontSize: 16 * scale, marginBottom: 6 * scale }]}>
              Wishes from Karl
            </Text>
            <Text
              style={[s.wishText, { fontSize: 13 * scale, width: '86%', lineHeight: 17 * scale }]}
              numberOfLines={4}
            >
              {wishText}
            </Text>
          </ImageBackground>

          <Pressable onPress={shareIt} style={{ width: BTN_W, height: BTN_H }}>
            <ImageBackground source={BTN_GREEN} resizeMode="contain" style={s.btn}>
              <Text style={[s.btnText, { fontSize: 18 * scale }]}>SHARE RESULT</Text>
            </ImageBackground>
          </Pressable>

          <Pressable onPress={goAward} style={{ width: BTN_W, height: BTN_H, marginTop: 10 }}>
            <ImageBackground source={BTN_GREEN} resizeMode="contain" style={s.btn}>
              <Text style={[s.btnText, { fontSize: 18 * scale }]}>GET AWARD</Text>
            </ImageBackground>
          </Pressable>
        </View>

        <Pressable onPress={() => navigation.replace('Home')} style={s.exit}>
          <Text style={s.exitText}>EXIT TO HOME</Text>
        </Pressable>
      </View>
    </ImageBackground>
  );
}

function ScoreRow({
  scale,
  name,
  points,
  avatarUri,
  spacerWidth = 8,
  style,
}: {
  scale: number;
  name: string;
  points: string;
  avatarUri?: string;
  spacerWidth?: number;
  style?: any;
}) {
  return (
    <View style={[s.scoreItem, style]}>
      <View
        style={[
          s.square,
          {
            width: 38 * scale,
            height: 38 * scale,
            borderRadius: 10 * scale,
            marginRight: 8 * scale,
          },
        ]}
      >
        {avatarUri
          ? <Image source={{ uri: avatarUri }} style={s.fill} />
          : <Image source={ICON_PHOTO} style={[s.fill, { tintColor: '#fff' }]} />}
      </View>
      <Text style={[s.scoreName, { fontSize: 12 * scale }]} numberOfLines={1}>
        {name}
      </Text>
      <View style={{ width: spacerWidth }} />
      <Text style={[s.scorePoints, { fontSize: 12 * scale }]} numberOfLines={1}>
        {points}
      </Text>
    </View>
  );
}

function PlaceholderRow({ scale, label, style }: { scale: number; label: string; style?: any }) {
  return (
    <View style={[s.scoreItem, style]}>
      <View
        style={[
          s.square,
          { width: 38 * scale, height: 38 * scale, borderRadius: 10 * scale, marginRight: 8 * scale, opacity: 0.5 },
        ]}
      >
        <Image source={ICON_PHOTO} style={[s.fill, { tintColor: '#fff' }]} />
      </View>
      <Text style={[s.scoreName, { fontSize: 12 * scale, opacity: 0.7 }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function StrokeTitle({
  text,
  fontSize,
  strokeColor = '#2DC15A',
  textColor = '#FFFFFF',
  offset = 1,
}: {
  text: string;
  fontSize: number;
  strokeColor?: string;
  textColor?: string;
  offset?: number;
}) {
  const base = { position: 'absolute' as const, fontWeight: '900' as const, letterSpacing: 1, fontSize };
  return (
    <View style={{ marginBottom: 2 }}>
      <Text style={[base, { color: strokeColor, left: -offset }]}>{text}</Text>
      <Text style={[base, { color: strokeColor, left: offset }]}>{text}</Text>
      <Text style={[base, { color: strokeColor, top: -offset }]}>{text}</Text>
      <Text style={[base, { color: strokeColor, top: offset }]}>{text}</Text>
      <Text style={[base, { color: strokeColor, left: -offset, top: -offset }]}>{text}</Text>
      <Text style={[base, { color: strokeColor, left: offset, top: -offset }]}>{text}</Text>
      <Text style={[base, { color: strokeColor, left: -offset, top: offset }]}>{text}</Text>
      <Text style={[base, { color: strokeColor, left: offset, top: offset }]}>{text}</Text>
      <Text style={{ fontSize, color: textColor, fontWeight: '900', letterSpacing: 1 }}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  bg: { flex: 1 },
  container: { flex: 1, alignItems: 'center', paddingBottom: 120 },
  content: { alignItems: 'center', gap: 14, width: '100%' },
  panel: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  square: {
    backgroundColor: '#4B2606',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fill: { width: '100%', height: '100%', resizeMode: 'cover' },
  guideText: { color: '#FFFFFF', fontWeight: '700', textAlign: 'left' },
  scoreItem: { flexDirection: 'row', alignItems: 'center' },
  scoreName: { color: '#FFFFFF', fontWeight: '800' },
  scorePoints: { color: '#C8FFC8', fontWeight: '900' },
  wishTitle: { color: '#FFFFFF', fontWeight: '900' },
  wishText: { color: '#FFFFFF', fontWeight: '700', textAlign: 'center' },
  btn: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#FFFFFF', fontWeight: '900', letterSpacing: 0.4 },
  exit: { position: 'absolute', bottom: 20, alignSelf: 'center' },
  exitText: { color: '#EAEAEA', fontWeight: '700', opacity: 0.9 },
});
