import React, { useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  useWindowDimensions,
  Image,
  Pressable,
  ScrollView,
  Animated,
  Easing,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

const BG = require('../assets/background.png');
const PANEL = require('../assets/onb_text_panel.png');
const ICON_BACK = require('../assets/icon_back.png');

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

function StrokeTitle({
  text,
  size,
  stroke = '#27D469',
  fill = '#020202ff',
  offset = 1.2,
}: {
  text: string;
  size: number;
  stroke?: string;
  fill?: string;
  offset?: number;
}) {
  const base = {
    position: 'absolute' as const,
    fontWeight: '900' as const,
    letterSpacing: 1,
    fontSize: size,
  };
  return (
    <View>
      <Text style={[base, { color: stroke, left: -offset }]}>{text}</Text>
      <Text style={[base, { color: stroke, left: offset }]}>{text}</Text>
      <Text style={[base, { color: stroke, top: -offset }]}>{text}</Text>
      <Text style={[base, { color: stroke, top: offset }]}>{text}</Text>
      <Text style={[base, { color: stroke, left: -offset, top: -offset }]}>{text}</Text>
      <Text style={[base, { color: stroke, left: offset, top: -offset }]}>{text}</Text>
      <Text style={[base, { color: stroke, left: -offset, top: offset }]}>{text}</Text>
      <Text style={[base, { color: stroke, left: offset, top: offset }]}>{text}</Text>
      <Text style={{ fontSize: size, color: fill, fontWeight: '900', letterSpacing: 1 }}>{text}</Text>
    </View>
  );
}

const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const scale = useMemo(() => Math.min(1, width / 430), [width]);

  const PANEL_W = Math.min(360 * scale, width * 0.92);
  const PANEL_H = 280 * scale;
  const PANEL_SPACING = 18;
  const TOP_EXTRA = 20;

  const oTitle = useRef(new Animated.Value(0)).current;
  const yTitle = useRef(new Animated.Value(-8)).current;
  const oTop = useRef(new Animated.Value(0)).current;
  const yTop = useRef(new Animated.Value(12)).current;
  const oBottom = useRef(new Animated.Value(0)).current;
  const yBottom = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.stagger(90, [
      Animated.parallel([
        Animated.timing(oTitle, { toValue: 1, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(yTitle, { toValue: 0, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(oTop, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(yTop, { toValue: 0, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(oBottom, { toValue: 1, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(yBottom, { toValue: 0, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();
  }, [oTitle, yTitle, oTop, yTop, oBottom, yBottom]);

  return (
    <ImageBackground source={BG} style={{ flex: 1 }} resizeMode="cover">
      <View style={[styles.topBar, { marginTop: 40 }]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={styles.backBtn}>
          <Image source={ICON_BACK} style={{ width: 28, height: 28, resizeMode: 'contain' }} />
        </Pressable>
        <Animated.View style={{ opacity: oTitle, transform: [{ translateY: yTitle }] }}>
          <StrokeTitle text="ABOUT" size={26 * scale} />
        </Animated.View>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: 28 }}>
        <Animated.View style={{ opacity: oTop, transform: [{ translateY: yTop }] }}>
          <ImageBackground
            source={PANEL}
            resizeMode="stretch"
            style={[styles.panel, { width: PANEL_W, minHeight: PANEL_H + TOP_EXTRA }]}
          >
            <View style={{ width: '86%' }}>
              <Text style={[styles.blockTitle, { fontSize: 18 * scale, marginBottom: 8 }]}>ABOUT APP:</Text>
              <Text style={[styles.p, { fontSize: 14.5 * scale, lineHeight: 20 * scale }]}>
                Big Wave Splash Board is a fun board game{'\n'}
                for two, where the sea decides{'\n'}
                who is on the wave of luck today.{'\n'}
                Add players, receive fishing tasks,{'\n'}
                compete{'\n'}
                in wit and reaction.{'\n'}
                Rewards, leaders, humorous{'\n'}
                wishes — everything to turn the{'\n'}
                game into{'\n'}
                a good mood.
              </Text>
            </View>
          </ImageBackground>
        </Animated.View>

        <View style={{ height: PANEL_SPACING }} />

        <Animated.View style={{ opacity: oBottom, transform: [{ translateY: yBottom }] }}>
          <ImageBackground
            source={PANEL}
            resizeMode="stretch"
            style={[styles.panel, { width: PANEL_W, minHeight: PANEL_H }]}
          >
            <View style={{ width: '86%' }}>
              <Text style={[styles.blockTitle, { fontSize: 18 * scale, marginBottom: 8 }]}>GAME RULES:</Text>
              <Text style={[styles.p, { fontSize: 14.5 * scale, lineHeight: 20 * scale }]}>
                Add your names and photos.{'\n'}
                The game gives out fishing{'\n'}
                tasks one by one.{'\n'}
                After completing, choose — ✅{'\n'}
                to score or ❌ not to score.{'\n'}
                After all rounds, Karl will{'\n'}
                calculate the results.{'\n'}
                Whoever loses — fulfills the{'\n'}
                wishes of the sea!
              </Text>
            </View>
          </ImageBackground>
        </Animated.View>

        <View style={{ height: Math.max(24, height * 0.05) }} />
      </ScrollView>
    </ImageBackground>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  topBar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    justifyContent: 'space-between',
  },
  backBtn: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  panel: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
  },
  blockTitle: {
    color: '#020202ff',
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  p: {
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
    opacity: 0.98,
  },
});
