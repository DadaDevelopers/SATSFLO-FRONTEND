import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Figma: "Gift Token SATS" (393 x 852 frame)
// background: linear-gradient(156.55deg, #CEDFF9 3.96%, #F7D5FF 87.93%)

export default function GiftTokenScreen() {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  // Design frame is 852 tall; shrink the illustration on shorter screens so
  // the text and button never get pushed off-screen.
  const illustrationScale = Math.min(1, Math.max(0.6, (windowHeight - 523) / 329));

  const handleBack = () => {
    router.back();
  };

  const handleSkip = () => {
    router.back();
  };

  const handleProceed = () => {
    router.push('/(tabs)/gift-token-wallet');
  };

  return (
    // A plain View owns the layout; the gradient is painted behind it as an
    // absolutely-filled layer. On Android the LinearGradient collapsed when it
    // was the layout container, squashing the header, text and button.
    <View style={{ flex: 1, backgroundColor: '#E2DAFC' }}>
      <LinearGradient
        colors={['#CEDFF9', '#F7D5FF']}
        locations={[0.04, 0.88]}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        {/* Header — Frame 133: 353 wide, 28px below status bar */}
        <View
          style={{
            marginTop: 28,
            paddingHorizontal: 20,
            height: 24,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Pressable onPress={handleBack} hitSlop={12} style={{ width: 48 }}>
            <Feather name="arrow-left" size={24} color="#666666" />
          </Pressable>

          <Text
            style={{
              fontFamily: 'Inter',
              fontWeight: '500',
              fontSize: 20,
              lineHeight: 24,
              letterSpacing: -0.3,
              color: '#212121',
              textAlign: 'center',
            }}
          >
            Gift token
          </Text>

          <Pressable onPress={handleSkip} hitSlop={12} style={{ width: 48, alignItems: 'flex-end' }}>
            <Text
              style={{
                fontFamily: 'Inter',
                fontWeight: '500',
                fontSize: 12,
                lineHeight: 15,
                letterSpacing: -0.3,
                color: '#FF4081',
              }}
            >
              Skip
            </Text>
          </Pressable>
        </View>

        {/* Illustration — 262.58 x 329, 58px below header */}
        <View style={{ flex: 58, minHeight: 16 }} />
        <View style={{ alignItems: 'center' }}>
          <Image
            source={require('@/assets/images/bitcoingirl.png')}
            style={{ width: 263 * illustrationScale, height: 329 * illustrationScale }}
            resizeMode="contain"
          />
        </View>

        {/* Text block — Frame 105: 44px below illustration */}
        <View style={{ flex: 44, minHeight: 16 }} />
        <View style={{ paddingHorizontal: 20, alignItems: 'center', gap: 24 }}>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text
              style={{
                fontFamily: 'Poppins-SemiBold',
                fontSize: 24,
                lineHeight: 32,
                color: '#212121',
                textAlign: 'center',
                alignSelf: 'stretch',
              }}
            >
              Sats are tiny pieces of{'\n'}Bitcoin 💛
            </Text>
            <Text
              style={{
                fontFamily: 'Inter',
                fontSize: 14,
                lineHeight: 20,
                color: '#666666',
                textAlign: 'center',
                maxWidth: 333,
              }}
            >
              They make it easy to send, save, and share value, it is just like gifting small bits
              of Bitcoin!
            </Text>
          </View>
          <Text
            style={{
              fontFamily: 'Inter',
              fontStyle: 'italic',
              fontSize: 12,
              lineHeight: 18,
              color: '#7D7D7D',
              textAlign: 'center',
            }}
          >
            1 Bitcoin = 100,000,000 sats
          </Text>
        </View>

        {/* Proceed button — Frame 105: 200 x 50, 62px below text block */}
        <View style={{ flex: 62, minHeight: 24 }} />
        {/* Frame 116: button, 8px gap, 34px home-indicator area → 48px from
            button bottom to screen bottom (inset covers the indicator). */}
        <View style={{ alignItems: 'center', paddingBottom: 14 }}>
          <TouchableOpacity
            onPress={handleProceed}
            activeOpacity={0.8}
            accessibilityRole="button"
            style={{
              width: 200,
              minHeight: 50,
              paddingHorizontal: 16,
              paddingVertical: 16,
              borderRadius: 1000,
              backgroundColor: '#FF4081',
              borderWidth: 0.5,
              borderColor: '#FF669A',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                fontFamily: 'Inter',
                fontWeight: '500',
                fontSize: 15,
                lineHeight: 18,
                color: '#FFFFFF',
                textAlign: 'center',
                includeFontPadding: false,
              }}
            >
              Proceed
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
