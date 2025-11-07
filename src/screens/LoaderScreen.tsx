import React, { useEffect, useMemo, useRef } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ImageBackground,
  Animated,
  Easing,
  useWindowDimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

const BG = require('../assets/background.png');
const FISH = require('../assets/fish.png');

type Props = NativeStackScreenProps<RootStackParamList, 'Loader'>;

const Bubble: React.FC<{ screenW: number; screenH: number }> = ({ screenW, screenH }) => {
  const cfg = useMemo(() => {
    const size = Math.round(Math.random() * 20) + 12;         
    const left = Math.round(Math.random() * (screenW - size)); 
    const duration = Math.round(Math.random() * 4000) + 3500; 
    const delay = Math.round(Math.random() * 3000);           
    const drift = (Math.random() * 2 - 1) * 22;              
    const baseOpacity = 0.35 + Math.random() * 0.35;         
    return { size, left, duration, delay, drift, baseOpacity };
  }, [screenW]);

  const translateY = useRef(new Animated.Value(screenH + 80)).current;
  const driftX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(cfg.baseOpacity * 0.6)).current;

  useEffect(() => {
    let mounted = true;

    const riseOnce = () => {
      if (!mounted) return;
      translateY.setValue(screenH + cfg.size + 80);
      Animated.sequence([
        Animated.delay(cfg.delay),
        Animated.timing(translateY, {
          toValue: -80, 
          duration: cfg.duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ]).start(() => riseOnce());
    };

    driftX.setValue(0);
    Animated.loop(
      Animated.sequence([
        Animated.timing(driftX, {
          toValue: cfg.drift,
          duration: Math.max(1200, cfg.duration / 4),
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(driftX, {
          toValue: -cfg.drift,
          duration: Math.max(1200, cfg.duration / 4),
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    ).start();

    opacity.setValue(cfg.baseOpacity * 0.6);
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: cfg.baseOpacity,
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: cfg.baseOpacity * 0.6,
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    ).start();

    riseOnce();

    return () => {
      mounted = false;
      translateY.stopAnimation();
      driftX.stopAnimation();
      opacity.stopAnimation();
    };
  }, [cfg, screenH, translateY, driftX, opacity]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.bubble,
        {
          width: cfg.size,
          height: cfg.size,
          left: cfg.left,
          opacity,
          transform: [{ translateY }, { translateX: driftX }],
        },
      ]}
    />
  );
};

const LoaderScreen: React.FC<Props> = ({ navigation }) => {
  const { width, height } = useWindowDimensions();

  const baseFishW = Math.min(180, Math.max(120, Math.round(width * 0.35)));
  const baseFishH = Math.round(baseFishW * 0.7);
  const fishW = baseFishW * 1.5;
  const fishH = baseFishH * 1.5;

  const translateX = useRef(new Animated.Value(-fishW)).current;

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: width + fishW,
      duration: 5000,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) navigation.replace('Onboarding');
    });
  }, [navigation, translateX, width, fishW]);

  const bubbleCount = 16; 

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <View style={styles.bubblesLayer} pointerEvents="none">
        {Array.from({ length: bubbleCount }).map((_, i) => (
          <Bubble key={`bubble-${i}`} screenW={width} screenH={height} />
        ))}
      </View>

      <Text style={styles.title}>Loading…</Text>
      <Animated.Image
        source={FISH}
        resizeMode="contain"
        style={[
          styles.fish,
          {
            width: fishW,
            height: fishH,
            top: height * 0.42 - fishH / 2,
            transform: [{ translateX }],
          },
        ]}
      />
    </ImageBackground>
  );
};

export default LoaderScreen;

const styles = StyleSheet.create({
  bg: { flex: 1 },
  title: {
    position: 'absolute',
    top: 48,
    alignSelf: 'center',
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    textShadowColor: '#000',
    textShadowRadius: 4,
  },
  fish: {
    position: 'absolute',
  },
  bubblesLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  bubble: {
    position: 'absolute',
    top: 0, 
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,                  
    borderColor: 'rgba(255,255,255,0.7)',
    shadowColor: '#fff',            
    shadowOpacity: 0.6,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
});
