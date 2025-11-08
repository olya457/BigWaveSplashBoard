import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  TextInput,
  Pressable,
  useWindowDimensions,
  Alert,
  Keyboard,
  Animated,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { createSession } from '../store/gameStore';
import { nanoid } from 'nanoid/non-secure';
import { launchImageLibrary, ImageLibraryOptions, Asset } from 'react-native-image-picker';

type Props = NativeStackScreenProps<RootStackParamList, 'StartGame'>;

const BG = require('../assets/background.png');
const PANEL = require('../assets/onb_text_panel.png');
const BTN = require('../assets/onb_btn_green.png');
const ONB_TOP2 = require('../assets/onb_top2.png');
const ICON_BACK = require('../assets/icon_back.png');
const ICON_PHOTO = require('../assets/icon_photo.png');
const ICON_TRASH = require('../assets/icon_basket.png');

const GREEN = '#2DC15A';
const BROWN = '#511D00';

const StartGameScreen: React.FC<Props> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const scale = useMemo(() => Math.min(1, width / 430), [width]);

  const [name, setName] = useState('');
  const [avatarUri, setAvatarUri] = useState<string | undefined>(undefined);
  const [players, setPlayers] = useState<{ id: string; name: string; avatarUri?: string }[]>([]);

  const CONTENT_W = Math.min(380, width * 0.9);
  const PANEL_W = 400 * scale;
  const PANEL_H = 220 * scale;
  const TILE = 95 * scale;
  const CARD_W = 185 * scale;
  const CARD_H = 80 * scale;
  const ICON_SQ = 56;

  const aHeader = useRef(new Animated.Value(0)).current;
  const aPanel = useRef(new Animated.Value(0)).current;
  const aInput = useRef(new Animated.Value(0)).current;
  const aList = useRef(new Animated.Value(0)).current;
  const aFooter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(90, [
      Animated.timing(aHeader, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(aPanel, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(aInput, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(aList, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(aFooter, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [aHeader, aPanel, aInput, aList, aFooter]);

  const pickImage = async () => {
    const opts: ImageLibraryOptions = { mediaType: 'photo', selectionLimit: 1 };
    const res = await launchImageLibrary(opts);
    const a: Asset | undefined = res.assets?.[0];
    if (a?.uri) setAvatarUri(a.uri);
  };

  const addPlayer = () => {
    const trimmed = name.trim();
    const n = trimmed.length ? trimmed : `Player ${players.length + 1}`;
    setPlayers(p => [...p, { id: nanoid(), name: n, avatarUri }]);
    setName('');
    setAvatarUri(undefined);
    Keyboard.dismiss();
  };

  const removePlayer = (id: string) => setPlayers(p => p.filter(x => x.id !== id));

  const start = async () => {
    if (players.length < 2) {
      Alert.alert('You need at least 2 players.');
      return;
    }
    await createSession(players);
    navigation.navigate('LoaderTask', { message: 'Are you ready, fishermen?' });
    setTimeout(() => navigation.replace('GamePlay', { players }), 1200);
  };

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <Animated.View
        style={[
          styles.headerWrap,
          { opacity: aHeader, transform: [{ translateY: aHeader.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] },
        ]}
      >
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Image source={ICON_BACK} style={{ width: 26, height: 26 }} />
        </Pressable>
        <Text style={styles.headerTitle}>START GAME</Text>
        <View style={{ width: 40 }} />
      </Animated.View>

      <Animated.FlatList
        data={players}
        keyExtractor={i => i.id}
        contentContainerStyle={{ paddingTop: 10, paddingBottom: 24, alignItems: 'center', gap: 12 }}
        ListHeaderComponent={
          <View style={{ alignItems: 'center', width: CONTENT_W }}>
            <Animated.View
              style={{
                opacity: aPanel,
                transform: [{ translateY: aPanel.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
                alignSelf: 'center',
              }}
            >
              <ImageBackground source={PANEL} style={[styles.bigPanel, { width: PANEL_W, height: PANEL_H }]} resizeMode="contain">
                <View style={styles.bigPanelRow}>
                  <View style={[styles.tile, { width: TILE, height: TILE, marginLeft: 10 }]}>
                    <Image source={ONB_TOP2} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
                  </View>
                  <Text style={styles.bigPanelText} numberOfLines={3}>
                    Friend, add your partner{'\n'}— without a crew,{'\n'}even the waves are sad!
                  </Text>
                </View>
              </ImageBackground>
            </Animated.View>

            <Animated.View
              style={[
                styles.row,
                {
                  width: CONTENT_W,
                  marginTop: 12,
                  opacity: aInput,
                  transform: [{ translateY: aInput.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
                },
              ]}
            >
              <View style={[styles.playerBox, { width: CARD_W, height: CARD_H }]}>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Player 1"
                  placeholderTextColor="#E8D9C6"
                  style={styles.input}
                  returnKeyType="done"
                  onSubmitEditing={addPlayer}
                />
              </View>
              <View style={styles.col}>
                <Pressable onPress={pickImage} style={[styles.whiteBtn, { width: ICON_SQ, height: ICON_SQ }]}>
                  <Image source={ICON_PHOTO} style={{ width: 24, height: 24 }} />
                </Pressable>
                <Pressable onPress={addPlayer} style={[styles.okBtn, { width: ICON_SQ, height: ICON_SQ }]}>
                  <Text style={styles.okText}>OK</Text>
                </Pressable>
              </View>
            </Animated.View>
          </View>
        }
        renderItem={({ item, index }) => (
          <Animated.View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              opacity: aList,
              transform: [{ translateY: aList.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
            }}
          >
            <View style={[styles.playerBox, { width: CARD_W, height: CARD_H, justifyContent: 'center' }]}>
              <Text style={styles.playerName} numberOfLines={1}>
                {item.name || `Player ${index + 1}`}
              </Text>
            </View>
            <View style={styles.col}>
              <View style={[styles.avatarMini, { width: 46, height: 46 }]}>
                {item.avatarUri ? (
                  <Image source={{ uri: item.avatarUri }} style={{ width: '100%', height: '100%' }} />
                ) : (
                  <Image source={ICON_PHOTO} style={{ width: 18, height: 18, tintColor: '#fff' }} />
                )}
              </View>
              <Pressable onPress={() => removePlayer(item.id)} style={[styles.whiteBtn, { width: 46, height: 46 }]}>
                <Image source={ICON_TRASH} style={{ width: 18, height: 18 }} />
              </Pressable>
            </View>
          </Animated.View>
        )}
        ListFooterComponent={
          <Animated.View
            style={{
              marginTop: 8,
              opacity: aFooter,
              transform: [{ translateY: aFooter.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
              alignItems: 'center',
            }}
          >
            <Pressable onPress={start} style={{ width: 310 * scale, height: 110 * scale }}>
              <ImageBackground source={BTN} style={styles.bigBtn} resizeMode="contain">
                <Text style={styles.bigBtnText}>START GAME</Text>
              </ImageBackground>
            </Pressable>
          </Animated.View>
        }
      />
    </ImageBackground>
  );
};

export default StartGameScreen;

const styles = StyleSheet.create({
  bg: { flex: 1 },
  headerWrap: { marginTop: 28, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    color: '#020202ff',
    fontWeight: '900',
    fontSize: 22,
    textShadowColor: GREEN,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    letterSpacing: 1,
  },
  bigPanel: { alignItems: 'center', justifyContent: 'center' },
  bigPanelRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  bigPanelText: { color: '#fff', fontWeight: '900', fontSize: 16, flex: 1, textAlign: 'center', lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  col: { gap: 10, alignItems: 'center' },
  tile: { backgroundColor: BROWN, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  playerBox: { backgroundColor: BROWN, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10 },
  input: { color: '#fff', fontWeight: '800', fontSize: 16 },
  playerName: { color: '#FFEED7', fontWeight: '800', fontSize: 16 },
  whiteBtn: { backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 2, borderColor: GREEN, alignItems: 'center', justifyContent: 'center' },
  okBtn: { backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 2, borderColor: GREEN, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  okText: { color: GREEN, fontWeight: '900', fontSize: 16, letterSpacing: 0.5 },
  avatarMini: { borderRadius: 10, backgroundColor: BROWN, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  bigBtn: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bigBtnText: { color: '#fff', fontWeight: '900', fontSize: 18, textShadowColor: '#000', textShadowRadius: 4 },
});
