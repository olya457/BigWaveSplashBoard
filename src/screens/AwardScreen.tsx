import React, { useMemo, useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  Pressable,
  Share,
  useWindowDimensions,
  Animated,
  Easing,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { nanoid } from 'nanoid/non-secure';
import { RootStackParamList, PlayerDTO } from '../navigation/types';
import {
  getLastResult,
  saveResultAndTrophyOnce,
  type LastResultSnapshot,
  type TrophyKey,
} from '../store/gameStore';

const BG = require('../assets/background.png');
const PANEL = require('../assets/onb_text_panel.png');
const BTN_GREEN = require('../assets/onb_btn_green.png');
const ICON_PHOTO = require('../assets/icon_photo.png');
const ICON_BACK = require('../assets/icon_back.png');

const TROPHY_GREEN = require('../assets/trophy_green_fin.png');
const TROPHY_GOLD  = require('../assets/trophy_golden_wave.png');
const TROPHY_REEL  = require('../assets/trophy_master_reel.png');
const TROPHY_BOX   = require('../assets/trophy_tackle_box.png');

type AwardKey = TrophyKey;
const TROPHY_MAP: Record<AwardKey, any> = {
  green: TROPHY_GREEN,
  gold:  TROPHY_GOLD,
  reel:  TROPHY_REEL,
  box:   TROPHY_BOX,
};

type Props = NativeStackScreenProps<RootStackParamList, 'Award'>;

const AWARD_TEXT: Record<AwardKey, { title: string; lines: string[] }> = {
  green: {
    title: 'Green Fin Trophy',
    lines: [
      'What is awarded: get it after your first duel in the game.',
      'Karl says: “Every fisherman starts with a small fish.',
      'The main thing is not to lose your gear and mood!”',
    ],
  },
  gold: {
    title: 'Golden Wave Cup',
    lines: [
      'What is awarded: for 5 consecutive victories in duels.',
      '“That’s it! You’re not just catching fish anymore —',
      'you rule the sea!”',
    ],
  },
  reel: {
    title: 'Master’s Reel Award',
    lines: [
      'What is awarded: for 10 duels played — regardless of the result.',
      '“A fisherman with experience knows:',
      'the main thing is how many times you didn’t give up!”',
    ],
  },
  box: {
    title: 'Tackle Box Medal',
    lines: [
      'What is awarded: for 7 consecutive days of activity in the app.',
      '“You’re like a real pro — your tackle is always ready,',
      'even when the sea is asleep.”',
    ],
  },
};

export default function AwardScreen({ navigation, route }: Props) {
  const routeAny = route.params as any;
  const players = ((routeAny?.players ?? []) as PlayerDTO[]).map(p => ({ ...p, score: p.score ?? 0 }));
  const [sessionId] = useState<string>(() =>
    typeof routeAny?.sessionId === 'string' && routeAny.sessionId.length > 0 ? routeAny.sessionId : nanoid()
  );

  const [snapshot, setSnapshot] = useState<LastResultSnapshot | null>(null);
  const didInitRef = useRef(false);

  const { width } = useWindowDimensions();
  const scale = Math.min(1, width / 430);
  const SIZES = {
    panelW: Math.min(360 * scale, width * 0.92),
    panelH: 240 * scale,  
    bottomExtra: 80,      
    avatar: 90 * scale,
    trophy: 84 * scale,
    btnSmallW: 128 * scale,
    btnSmallH: 44 * scale,
  };
  const bottomH = SIZES.panelH + SIZES.bottomExtra;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(-8)).current;

  const topOpacity = useRef(new Animated.Value(0)).current;
  const topY = useRef(new Animated.Value(12)).current;

  const bottomOpacity = useRef(new Animated.Value(0)).current;
  const bottomY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.stagger(90, [
      Animated.parallel([
        Animated.timing(titleOpacity, { toValue: 1, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(titleY,       { toValue: 0, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(topOpacity,   { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(topY,         { toValue: 0, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(bottomOpacity,{ toValue: 1, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(bottomY,      { toValue: 0, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();
  }, [titleOpacity, titleY, topOpacity, topY, bottomOpacity, bottomY]);
  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;

    (async () => {
      if (players.length > 0) {
        const sorted = [...players].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
        const top = sorted[0];
        const topScore = top?.score ?? 0;
        const sameTop = sorted.filter(p => (p.score ?? 0) === topScore);
        const isTie = sameTop.length > 1;

        const winnerId = (top?.id as string) || `anon-${nanoid(6)}`;
        const winnerName = isTie ? 'TIE' : (top?.name ?? 'Player');

        const snap = await saveResultAndTrophyOnce({
          sessionId,
          winnerId,
          winnerName,
          score: topScore,
          avatarUri: top?.avatarUri,
        });
        setSnapshot(snap);
      } else {
        const last = await getLastResult();
        setSnapshot(last);
      }
    })();
  }, [players, sessionId]);

  const key: TrophyKey | null = snapshot?.iconKey ?? null;

  const trophyImg = useMemo(() => {
    if (!key) return null;
    return TROPHY_MAP[key as AwardKey];
  }, [key]);

  const { title, lines } = useMemo(() => {
    if (!key) return { title: '—', lines: ['No award yet'] as string[] };
    const data = AWARD_TEXT[key as AwardKey];
    return { title: data.title, lines: data.lines };
  }, [key]);

  const score = snapshot?.score ?? 0;

  const onShare = useCallback(async () => {
    if (!snapshot) return;
    const nm = snapshot.winnerName === 'TIE' ? 'Tie' : snapshot.winnerName;
    const awardTitle = key ? AWARD_TEXT[key as AwardKey].title : 'No award';
    try {
      await Share.share({ message: `Winner: ${nm}\nAward: ${awardTitle}\nScore: ${snapshot.score}` });
    } catch {}
  }, [snapshot, key]);

  return (
    <ImageBackground source={BG} style={{ flex: 1 }} resizeMode="cover">
      <View style={[styles.topBar, { marginTop: 40 }]}>
        <Pressable onPress={() => navigation.navigate('Home')} hitSlop={10} style={styles.backBtn}>
          <Image source={ICON_BACK} style={{ width: 28, height: 28, resizeMode: 'contain' }} />
        </Pressable>
        <Animated.View style={{ opacity: titleOpacity, transform: [{ translateY: titleY }] }}>
          <StrokeTitle text="AWARD" fontSize={26 * scale} strokeColor="#27D469" textColor="#020202ff" offset={1.2} />
        </Animated.View>

        <View style={{ width: 28 }} />
      </View>

      <View style={styles.body}>
        <Animated.View style={{ opacity: topOpacity, transform: [{ translateY: topY }] }}>
          <ImageBackground
            source={PANEL}
            resizeMode="contain"
            style={[styles.panel, { width: SIZES.panelW, height: SIZES.panelH }]}
          >
            <View style={[styles.topRow, { width: '88%' }]}>
              <View style={[styles.avatarBox, { width: SIZES.avatar, height: SIZES.avatar, borderRadius: 18 * scale }]}>
                {snapshot?.avatarUri ? (
                  <Image source={{ uri: snapshot.avatarUri }} style={styles.fill} />
                ) : (
                  <Image source={ICON_PHOTO} style={[styles.fill, { tintColor: '#fff' }]} />
                )}
              </View>

              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.noteText, { fontSize: 18 * scale, lineHeight: 24 * scale }]} numberOfLines={3}>
                  Each award is not just metal, but a memory of a good catch.
                </Text>
                <Text style={[styles.scoreLine, { fontSize: 14 * scale, marginTop: 8 }]}>
                  Score: {score}
                </Text>
              </View>
            </View>
          </ImageBackground>
        </Animated.View>
        <Animated.View style={{ opacity: bottomOpacity, transform: [{ translateY: bottomY }] }}>
          <ImageBackground
            source={PANEL}
            resizeMode="stretch"                                
            style={[styles.panel, { width: SIZES.panelW, height: bottomH, overflow: 'hidden' }]}
            imageStyle={{ borderRadius: 24 }}                  
          >
            <View style={[styles.bottomRow, { width: '92%' }]}>
              <View style={{ width: SIZES.trophy, alignItems: 'center' }}>
                {trophyImg ? (
                  <Image
                    source={trophyImg}
                    style={{ width: SIZES.trophy, height: SIZES.trophy, resizeMode: 'contain' }}
                  />
                ) : (
                  <Text style={[styles.trophyTitle, { fontSize: 16 * scale }]}>—</Text>
                )}
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.trophyTitle, { fontSize: 16 * scale }]} numberOfLines={1}>
                  {title}
                </Text>

                {lines.map((ln: string, i: number) => (
                  <Text
                    key={`ln-${i}`}
                    style={[
                      styles.trophyDesc,
                      { fontSize: 14 * scale, lineHeight: 19 * scale, marginTop: i === 0 ? 8 * scale : 4 * scale },
                    ]}
                    numberOfLines={3}
                  >
                    {ln}
                  </Text>
                ))}

                <Pressable
                  onPress={onShare}
                  style={{ width: SIZES.btnSmallW, height: SIZES.btnSmallH, marginTop: 10, alignSelf: 'flex-start' }}
                >
                  <ImageBackground source={BTN_GREEN} resizeMode="contain" style={styles.btn}>
                    <Text style={[styles.btnText, { fontSize: 13 * scale }]}>SHARE</Text>
                  </ImageBackground>
                </Pressable>
              </View>
            </View>
          </ImageBackground>
        </Animated.View>
      </View>
    </ImageBackground>
  );
}

function StrokeTitle({
  text, fontSize, strokeColor = '#27D469', textColor = '#020202ff', offset = 1,
}: { text: string; fontSize: number; strokeColor?: string; textColor?: string; offset?: number }) {
  const base = { position: 'absolute' as const, fontWeight: '900' as const, letterSpacing: 1, fontSize };
  return (
    <View>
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

const styles = StyleSheet.create({
  topBar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    justifyContent: 'space-between',
  },
  backBtn: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, alignItems: 'center', gap: 16, paddingTop: 12 },

  panel: { alignItems: 'center', justifyContent: 'center' },

  topRow: { flexDirection: 'row', alignItems: 'center' },
  avatarBox: {
    backgroundColor: '#4B2606',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fill: { width: '100%', height: '100%', resizeMode: 'cover' },
  noteText: { color: '#FFFFFF', fontWeight: '900' },
  scoreLine: { color: '#FFFFFF', fontWeight: '700', opacity: 0.95 },

  bottomRow: { flexDirection: 'row', alignItems: 'center' },
  trophyTitle: { color: '#FFFFFF', fontWeight: '900' },
  trophyDesc: { color: '#FFFFFF', fontWeight: '700', opacity: 0.98 },

  btn: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#FFFFFF', fontWeight: '900', letterSpacing: 0.5 },
});
