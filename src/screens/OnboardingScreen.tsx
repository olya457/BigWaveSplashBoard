import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  Animated,
  Easing,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const BG = require('../assets/background.png');
const TOP1 = require('../assets/onb_top1.png');
const TOP2 = require('../assets/onb_top2.png');
const TOP3 = require('../assets/onb_top3.png');
const TEXT_BG = require('../assets/onb_text_panel.png');
const BTN_BG  = require('../assets/onb_btn_green.png');

const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const [step, setStep] = useState(0);

  const data = [
    {
      top: TOP1,
      text: `Hello, friend! I am your fishing guide Karl.
Here we don’t just catch fish — we play, compete and laugh!
Add your friends, and let’s see who will catch the biggest wave of luck today.`,
      cta: 'CONTINUE',
    },
    {
      top: TOP2,
      text: `I will give each player a fishing task — one by one, honestly, like on a boat.
After completing it, click “Count” or “Do not count” — and you will see who catches the best!`,
      cta: 'OKAY, NICE',
    },
    {
      top: TOP3,
      text: `You will receive rewards for me and for your activity.
By the way, you don’t collect anything — it’s all about fun and your drive!
Ready to go fishing? Click “Start”!`,
      cta: 'START',
    },
  ];

  const scale = useMemo(() => Math.min(1, width / 430), [width]);
  const topBase = step === 2 ? 400 : 440;
  const TOP_W = topBase * scale;
  const TOP_H = topBase * scale;
  const TEXT_W = 370 * scale;
  const TEXT_H = 200 * scale;
  const BTN_W  = 290 * scale;
  const BTN_H  = 130 * scale;
  const tightJoinOffset = step < 2 ? -8 * scale : 0;

  const topO = useRef(new Animated.Value(0)).current;
  const topY = useRef(new Animated.Value(20)).current;
  const textO = useRef(new Animated.Value(0)).current;
  const textY = useRef(new Animated.Value(20)).current;
  const btnO = useRef(new Animated.Value(0)).current;
  const btnY = useRef(new Animated.Value(20)).current;

  const animateIn = () => {
    topO.setValue(0); topY.setValue(20);
    textO.setValue(0); textY.setValue(20);
    btnO.setValue(0); btnY.setValue(20);
    Animated.stagger(120, [
      Animated.parallel([
        Animated.timing(topO, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(topY, { toValue: 0, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(textO, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(textY, { toValue: 0, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(btnO, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(btnY, { toValue: 0, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();
  };

  const animateOut = (cb: () => void) => {
    Animated.stagger(80, [
      Animated.parallel([
        Animated.timing(btnO, { toValue: 0, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(btnY, { toValue: 20, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(textO, { toValue: 0, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(textY, { toValue: 20, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(topO, { toValue: 0, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(topY, { toValue: 20, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start(() => cb());
  };

  useEffect(() => {
    animateIn();
  }, [step]);

  const onPress = () => {
    if (step < data.length - 1) {
      animateOut(() => setStep(prev => prev + 1));
    } else {
      animateOut(() => navigation.replace('Home'));
    }
  };

  const item = data[step];

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <View style={[styles.container, { gap: step < 2 ? 0 : 18 }]}>
        <Animated.View style={{ opacity: topO, transform: [{ translateY: topY }] }}>
          <Image source={item.top} style={{ width: TOP_W, height: TOP_H, marginBottom: tightJoinOffset }} resizeMode="contain" />
        </Animated.View>

        <Animated.View style={{ opacity: textO, transform: [{ translateY: textY }] }}>
          <ImageBackground source={TEXT_BG} style={{ width: TEXT_W, height: TEXT_H, alignItems: 'center', justifyContent: 'center' }} resizeMode="contain">
            <Text style={styles.msg} numberOfLines={6}>{item.text}</Text>
          </ImageBackground>
        </Animated.View>

        <Pressable onPress={onPress} style={{ width: BTN_W, height: BTN_H }}>
          {({ pressed }) => (
            <Animated.View style={{ opacity: btnO, transform: [{ translateY: btnY }], width: BTN_W, height: BTN_H }}>
              <ImageBackground source={BTN_BG} style={[styles.btn, { width: BTN_W, height: BTN_H, opacity: pressed ? 0.9 : 1 }]} resizeMode="contain">
                <Text style={styles.btnText}>{item.cta}</Text>
              </ImageBackground>
            </Animated.View>
          )}
        </Pressable>
      </View>
    </ImageBackground>
  );
};

export default OnboardingScreen;

const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 36,
  },
  msg: {
    width: '82%',
    textAlign: 'center',
    color: '#fff',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowRadius: 6,
  },
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 18,
    letterSpacing: 0.5,
    textShadowColor: '#000',
    textShadowRadius: 4,
  },
});
