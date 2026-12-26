import { Checkbox } from "@/components/signup/checkbox";
import { POLICY_VERSION, TermsModal } from "@/components/terms-modal";
import { api, clearAuthStorage } from "@/lib/api";
import { signOutOfGoogle } from "@/lib/google-auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Shown after sign-in to any account that has not given explicit consent to process its
 * health data yet (every Google sign-up, and accounts created before consent was recorded).
 * Kenya DPA 2019: sensitive data needs explicit, specific, informed, withdrawable consent.
 */
export default function ConsentScreen() {
  const insets = useSafeAreaInsets();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [accepted, setAccepted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [policyTab, setPolicyTab] = useState<"terms" | "privacy" | null>(null);

  const handleContinue = async () => {
    if (!accepted || saving) return;
    setSaving(true);
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        router.replace("/(auth)/login" as any);
        return;
      }
      const { response } = await api.post(
        "/users/consents",
        {
          policy_version: POLICY_VERSION,
          consents: [
            { type: "terms", granted: true },
            { type: "privacy", granted: true },
            { type: "health_data", granted: true },
            { type: "age_confirmation", granted: true },
          ],
        },
        token,
      );
      if (!response.ok) {
        Alert.alert("Could not save your choice", "Please check your connection and try again.");
        return;
      }
      router.replace((next || "/(tabs)") as any);
    } catch {
      Alert.alert("Could not save your choice", "Please check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDecline = async () => {
    await signOutOfGoogle();
    await clearAuthStorage();
    router.replace("/how-to-use" as any);
  };

  return (
    <View className="flex-1 bg-[#FF4081]" style={{ paddingTop: insets.top + 24 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}>
        <Text className="text-2xl font-inter font-semibold text-white mb-4">Your health data</Text>
        <Text className="text-sm font-inter text-white leading-6 mb-3">
          SatsFlo helps you track your cycle. To do that we need to store sensitive health
          information that you choose to log: cycle dates, symptoms, mood, medications, notes and
          photos.
        </Text>
        <Text className="text-sm font-inter text-white leading-6 mb-3">
          Your data is stored on servers outside Kenya (including the United States), with
          encryption and contracts with our providers. We never sell it or use it for advertising.
        </Text>
        <Text className="text-sm font-inter text-white leading-6 mb-6">
          You can delete your account and all your health data at any time in Settings. If you do
          not agree, you cannot use SatsFlo.
        </Text>

        <Checkbox
          checked={accepted}
          onToggle={() => setAccepted(!accepted)}
          label="I am 18 or older. I agree to the Terms and Privacy Policy, and I consent to SatsFlo processing my health information, including on servers outside Kenya."
        />

        <View className="flex-row gap-6 mt-4">
          <TouchableOpacity onPress={() => setPolicyTab("terms")}>
            <Text className="text-white underline text-sm font-inter">Read the Terms</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setPolicyTab("privacy")}>
            <Text className="text-white underline text-sm font-inter">Read the Privacy Policy</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={{ paddingHorizontal: 24, paddingBottom: (insets.bottom || 0) + 20, gap: 12 }}>
        <TouchableOpacity
          onPress={handleContinue}
          disabled={!accepted || saving}
          activeOpacity={0.8}
          className="h-[50px] rounded-full items-center justify-center bg-white"
          style={{ opacity: accepted && !saving ? 1 : 0.5 }}
        >
          {saving ? (
            <ActivityIndicator color="#FF4081" />
          ) : (
            <Text className="font-inter font-medium text-[15px] text-[#FF4081]">I agree, continue</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity onPress={handleDecline} activeOpacity={0.8} className="h-[44px] items-center justify-center">
          <Text className="font-inter text-sm text-white">I do not agree, sign out</Text>
        </TouchableOpacity>
      </View>

      <TermsModal
        visible={policyTab !== null}
        initialTab={policyTab ?? "terms"}
        onAgree={() => setPolicyTab(null)}
        onDismiss={() => setPolicyTab(null)}
      />
    </View>
  );
}
