import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  FlatList,
  Pressable,
  Share,
  useWindowDimensions,
  Animated,
  Easing,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { getAllSessions } from '../store/gameStore';

const BG = require('../assets/background.png');
const PANEL = require('../assets/onb_text_panel.png');
const BOARD = require('../assets/leaderboard_board.png');
const BTN = require('../assets/onb_btn_green.png');
const ICON_BACK = require('../assets/icon_back.png');
const ICON_PHOTO = require('../assets/icon_photo.png');
const ICON_TOP2 = require('../assets/onb_top2.png');

type Props = NativeStackScreenProps<RootStackParamList, 'Leaderboard'>;
type Row = { name: string; score: number; avatarUri?: string };

const LeaderboardScreen: React.FC<Props> = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const scale = useMemo(() => Math.min(1, width / 430), [width]);

  const BOARD_W = Math.min(360 * scale, width * 0.92);
  const PANEL_H = 126 * scale;
  const BOARD_H = Math.min(height * 0.64, 620 * scale);
  const AVATAR = 50 * scale;
  const BTN_W = 300 * scale;
  const BTN_H = 96 * scale;

  const LIST_TOP_OFFSET = 80;
  const SHARE_BOTTOM = 40;

  const TOP_IMAGE_SIZE = 90 * scale;
  const TOP_IMAGE_COLOR = '#511D00';

  const BOARD_OVERLAP = Math.round(PANEL_H * 0.5);

  const [rows, setRows] = useState<Row[]>([]);

  const oTitle = useRef(new Animated.Value(0)).current;
  const yTitle = useRef(new Animated.Value(-8)).current;
  const oTop = useRef(new Animated.Value(0)).current;
  const yTop = useRef(new Animated.Value(12)).current;
  const oBoard = useRef(new Animated.Value(0)).current;
  const yBoard = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.stagger(90, [
      Animated.parallel([
        Animated.timing(oTitle, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(yTitle, { toValue: 0, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(oTop, { toValue: 1, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(yTop, { toValue: 0, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(oBoard, { toValue: 1, duration: 340, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(yBoard, { toValue: 0, duration: 340, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();
  }, [oTitle, yTitle, oTop, yTop, oBoard, yBoard]);

  useEffect(() => {
    (async () => {
      const sessions = await getAllSessions();
      const map = new Map<string, Row>();
      sessions.forEach(s =>
        s.players.forEach(p => {
          const prev = map.get(p.name);
          const best = Math.max(prev?.score ?? 0, p.score ?? 0);
          map.set(p.name, { name: p.name, score: best, avatarUri: p.avatarUri || prev?.avatarUri });
        }),
      );
      setRows([...map.values()].sort((a, b) => b.score - a.score).slice(0, 30));
    })();
  }, []);

  const shareLeaders = async () => {
    if (!rows.length) return;
    const text = rows.slice(0, 10).map((r, i) => `#${i + 1} ${r.name} — ${r.score} points`).join('\n');
    try {
      await Share.share({ message: `Leaders:\n${text}` });
    } catch {}
  };

  return (
    <ImageBackground source={BG} style={{ flex: 1 }} resizeMode="cover">
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.navigate('Home')} hitSlop={10} style={styles.backBtn}>
          <Image source={ICON_BACK} style={{ width: 28, height: 28, resizeMode: 'contain' }} />
        </Pressable>
        <Animated.Text style={[styles.titleCustom, { fontSize: 26 * scale, opacity: oTitle, transform: [{ translateY: yTitle }] }]}>
          LEADERBOARD
        </Animated.Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={[styles.center, { position: 'relative' }]}>
        <Animated.View style={{ opacity: oTop, transform: [{ translateY: yTop }], zIndex: 10, elevation: 10 }}>
          <ImageBackground
            source={PANEL}
            resizeMode="stretch"
            style={{
              width: BOARD_W,
              height: PANEL_H,
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            <View style={{ width: '86%', flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  width: TOP_IMAGE_SIZE,
                  height: TOP_IMAGE_SIZE,
                  backgroundColor: TOP_IMAGE_COLOR,
                  borderRadius: 14,
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  marginRight: 10,
                }}
              >
                <Image source={ICON_TOP2} style={{ width: '100%', height: '100%', resizeMode: 'contain' }} />
              </View>
              <Text
                style={{ color: '#fff', fontWeight: '900', fontSize: 14 * scale, lineHeight: 18 * scale, flex: 1 }}
                numberOfLines={3}
              >
                Here's the catch! Looks like someone's been riding a real wave of success today!
              </Text>
            </View>
          </ImageBackground>
        </Animated.View>

        <Animated.View style={{ opacity: oBoard, transform: [{ translateY: yBoard }], zIndex: 1, elevation: 1 }}>
          <ImageBackground
            source={BOARD}
            resizeMode="stretch"
            style={{
              width: BOARD_W,
              height: BOARD_H,
              alignItems: 'center',
              justifyContent: 'flex-start',
              paddingTop: LIST_TOP_OFFSET,
              marginTop: -BOARD_OVERLAP,
            }}
          >
            {rows.length === 0 ? (
              <View style={{ flex: 1, width: '86%', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={styles.emptyText}>THE BOARD IS EMPTY, PLAY AT LEAST ONE GAME</Text>
              </View>
            ) : (
              <>
                <FlatList
                  style={{ width: '86%' }}
                  data={rows}
                  keyExtractor={i => `${i.name}`}
                  contentContainerStyle={{ paddingBottom: BTN_H + SHARE_BOTTOM + 12 }}
                  ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
                  renderItem={({ item }) => (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <View
                        style={{
                          width: AVATAR,
                          height: AVATAR,
                          borderRadius: 12,
                          overflow: 'hidden',
                          backgroundColor: '#4B2606',
                          marginRight: 6,
                        }}
                      >
                        {item.avatarUri ? (
                          <Image source={{ uri: item.avatarUri }} style={{ width: '100%', height: '100%' }} />
                        ) : (
                          <Image source={ICON_PHOTO} style={{ width: '100%', height: '100%', tintColor: '#fff' }} />
                        )}
                      </View>
                      <Text numberOfLines={1} style={{ color: '#fff', fontWeight: '900', fontSize: 14 * scale, flex: 1 }}>
                        {item.name.toUpperCase()}
                      </Text>
                      <Text style={{ color: '#fff', fontWeight: '900', fontSize: 16 * scale, marginLeft: 4 }}>
                        {item.score} points
                      </Text>
                    </View>
                  )}
                />
                <Pressable
                  onPress={shareLeaders}
                  style={{ position: 'absolute', left: (BOARD_W - BTN_W) / 2, bottom: SHARE_BOTTOM, width: BTN_W, height: BTN_H }}
                >
                  <ImageBackground source={BTN} resizeMode="contain" style={styles.btn}>
                    <Text style={styles.btnText}>SHARE LEADERS</Text>
                  </ImageBackground>
                </Pressable>
              </>
            )}
          </ImageBackground>
        </Animated.View>
      </View>
    </ImageBackground>
  );
};

export default LeaderboardScreen;

const styles = StyleSheet.create({
  topBar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    justifyContent: 'space-between',
    marginTop: 40,
  },
  backBtn: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  titleCustom: {
    color: '#020202ff',
    fontWeight: '900',
    letterSpacing: 1,
    textShadowColor: '#8BFFB8',
    textShadowRadius: 6,
    textShadowOffset: { width: 1, height: 1 },
  },
  center: { flex: 1, alignItems: 'center' },
  emptyText: { color: '#FFFFFF', fontWeight: '900', textAlign: 'center', letterSpacing: 0.5 },
  btn: { alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' },
  btnText: { color: '#fff', fontWeight: '900', fontSize: 16, letterSpacing: 0.5, textShadowColor: '#000', textShadowRadius: 4 },
});
