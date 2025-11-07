import React, { useEffect, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, ImageBackground, Image, useWindowDimensions, Animated, Easing } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const BG = require('../assets/background.png');
const LOGO = require('../assets/logo.png');
const WOOD = require('../assets/onb_text_panel.png');
const BTN = require('../assets/onb_btn_green.png');

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const scale = useMemo(() => Math.min(1, width / 430), [width]);

  const LOGO_W = 186 * scale;
  const LOGO_H = 186 * scale;

  const WOOD_W = 560 * scale;
  const WOOD_H = 180 * scale;
  const WOOD_INNER_W = 360 * scale;
  const WOOD_INNER_H = 110 * scale;

  const BTN_W = 310 * scale;
  const BTN_H = 110 * scale;

  const o = useRef(new Animated.Value(0)).current;
  const y = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.timing(o, { toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    Animated.timing(y, { toValue: 0, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [o, y]);

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <Animated.View style={[styles.container, { paddingTop: 26, opacity: o, transform: [{ translateY: y }] }]}>
        <View style={{ width: LOGO_W, height: LOGO_H, borderRadius: 20, overflow: 'hidden', marginTop: 20 }}>
          <Image source={LOGO} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
        </View>

        <ImageBackground source={WOOD} style={{ width: WOOD_W, height: WOOD_H, alignItems: 'center', justifyContent: 'center', marginTop: 8 }} resizeMode="contain">
          <Pressable onPress={() => navigation.navigate('StartGame')} style={{ width: WOOD_INNER_W, height: WOOD_INNER_H }}>
            {({ pressed }) => (
              <ImageBackground source={BTN} style={[styles.btn, { width: WOOD_INNER_W, height: WOOD_INNER_H, opacity: pressed ? 0.9 : 1 }]} resizeMode="contain">
                <Text style={styles.btnText}>START GAME</Text>
              </ImageBackground>
            )}
          </Pressable>
        </ImageBackground>

        <Pressable onPress={() => navigation.navigate('Award')} style={{ width: BTN_W, height: BTN_H, alignSelf: 'center', marginTop: 10 }}>
          {({ pressed }) => (
            <ImageBackground source={BTN} style={[styles.btn, { width: BTN_W, height: BTN_H, opacity: pressed ? 0.9 : 1 }]} resizeMode="contain">
              <Text style={styles.btnText}>AWARD</Text>
            </ImageBackground>
          )}
        </Pressable>

        <Pressable onPress={() => navigation.navigate('Leaderboard')} style={{ width: BTN_W, height: BTN_H, alignSelf: 'center', marginTop: 10 }}>
          {({ pressed }) => (
            <ImageBackground source={BTN} style={[styles.btn, { width: BTN_W, height: BTN_H, opacity: pressed ? 0.9 : 1 }]} resizeMode="contain">
              <Text style={styles.btnText}>LEADERBOARD</Text>
            </ImageBackground>
          )}
        </Pressable>

        <Pressable onPress={() => navigation.navigate('Settings')} style={{ width: BTN_W, height: BTN_H, alignSelf: 'center', marginTop: 10 }}>
          {({ pressed }) => (
            <ImageBackground source={BTN} style={[styles.btn, { width: BTN_W, height: BTN_H, opacity: pressed ? 0.9 : 1 }]} resizeMode="contain">
              <Text style={styles.btnText}>ABOUT</Text>
            </ImageBackground>
          )}
        </Pressable>
      </Animated.View>
    </ImageBackground>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: {
    flex: 1,
    alignItems: 'center',
    paddingBottom: 20,
    gap: 0,
  },
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 18,
    letterSpacing: 0.5,
    textShadowColor: '#000',
    textShadowRadius: 4,
  },
});
