import React, { useRef, useState } from "react";
import {
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Types ────────────────────────────────────────────────────────────────────
type Tab = "terms" | "privacy";

type Props = {
  visible: boolean;
  onAgree: () => void;
  onDismiss: () => void;
  /** Which tab to open first */
  initialTab?: Tab;
};

// ─── Content ──────────────────────────────────────────────────────────────────
// Bump this whenever the text below changes materially; it is stored with each consent record.
export const POLICY_VERSION = "2026-12";
// Must be a mailbox that actually receives mail (privacy requests are sent here).
const CONTACT_EMAIL = "hello@satsflo.app";

const TERMS_SECTIONS = [
  {
    heading: "1.  YOUR HEALTH DATA",
    body: "SatsFlo collects the cycle dates, symptoms, moods, medications and notes you choose to log. This is sensitive health information. We process it only to run the features you use, and only with your explicit consent, which you give when you create your account and can withdraw at any time by deleting your account. We do not sell your data or share it with advertisers.",
  },
  {
    heading: "2.  HOW WE USE YOUR DATA",
    body: "Your data is used to provide your cycle predictions, insights, reminders and the features you turn on, such as partner sharing. We do not use your health data for advertising.",
  },
  {
    heading: "3.  YOUR RIGHTS",
    body: `Under the Kenya Data Protection Act 2019 you can access, correct, export and delete your data. You can delete your account and health data yourself in Settings, and it is erased immediately. To request a copy of your data or to exercise any other right, email ${CONTACT_EMAIL}. You may also complain to the Office of the Data Protection Commissioner (odpc.go.ke).`,
  },
  {
    heading: "4.  AGE REQUIREMENT",
    body: "You must be 18 or older to use SatsFlo. Under Kenyan law a person under 18 is a child and needs a parent or guardian to consent to the processing of their data, which this app does not yet support.",
  },
  {
    heading: "5.  HEALTH DISCLAIMER",
    body: "SatsFlo is not a medical device and does not diagnose, treat or cure any condition. Predictions are estimates for information only and are not medical advice. Always consult a qualified healthcare professional for medical decisions, and do not rely on the app for contraception.",
  },
  {
    heading: "6.  NOTIFICATIONS",
    body: "If you allow push notifications on your device, we send cycle predictions and reminders. You can turn them off at any time in your device settings.",
  },
  {
    heading: "7.  CHANGES TO THESE TERMS",
    body: "We may update these terms. For material changes we will ask for your consent again in the app.",
  },
];

const PRIVACY_SECTIONS = [
  {
    heading: "1.  WHO WE ARE",
    body: `SatsFlo is the controller of your personal data. Contact: ${CONTACT_EMAIL}.`,
  },
  {
    heading: "2.  WHAT WE COLLECT",
    body: "Your name and email address (or Google account details if you sign in with Google), a password (stored only as a one-way hash), the health information you log (cycle dates, symptoms, moods, medications, notes, photos you add to journal entries), your avatar if you upload one, messages you send in chat, your device push-notification token, and wallet or reward details if you use those features.",
  },
  {
    heading: "3.  HOW WE PROTECT IT",
    body: "Data travels over encrypted connections (TLS). Sensitive free-text and health fields (notes, triggers, health conditions and medications) are additionally encrypted in our database. Access to our systems is restricted to authorised team members. No system is perfectly secure; if a breach affects you we will notify you and the Data Protection Commissioner as the law requires.",
  },
  {
    heading: "4.  WHO PROCESSES IT AND WHERE",
    body: "We use service providers to run SatsFlo: Railway (hosting and database, United States), Cloudinary (image storage), Google Firebase (push notifications and Google sign-in), Resend (email) and Blink (Bitcoin Lightning payments). Your data is therefore processed outside Kenya, including in the United States, which may not have data protection equal to Kenya's. By giving consent at sign-up you agree to this transfer.",
  },
  {
    heading: "5.  WHO CAN SEE IT",
    body: "Only you, unless you turn on partner sharing, in which case your partner sees only the items you choose to share. Community posts and chat messages you send are visible to the people you send them to. We never sell your data.",
  },
  {
    heading: "6.  HOW LONG WE KEEP IT",
    body: "We keep your data while your account is active. When you delete your account, your personal and health data is erased immediately and your account is anonymised. Payment and reward records that we must keep for legal and accounting reasons are retained without your name or email.",
  },
  {
    heading: "7.  YOUR RIGHTS AND COMPLAINTS",
    body: `You have the right to access, correct, export, restrict, object to processing of, and erase your data, and to withdraw consent at any time. Email ${CONTACT_EMAIL}. If you are unhappy with our response you can complain to the Office of the Data Protection Commissioner, Kenya (odpc.go.ke).`,
  },
  {
    heading: "8.  POLICY UPDATES",
    body: "We will update this policy when our practices change and ask for your consent again for material changes. The version of this policy you agreed to is recorded with your account.",
  },
];

export function TermsModal({
  visible,
  onAgree,
  onDismiss,
  initialTab = "terms",
}: Props) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);
  const translateY = useRef(new Animated.Value(600)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        damping: 20,
        stiffness: 200,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: 600,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, translateY]);

  React.useEffect(() => {
    if (visible) setActiveTab(initialTab);
  }, [visible, initialTab]);

  const sections = activeTab === "terms" ? TERMS_SECTIONS : PRIVACY_SECTIONS;
  const title = activeTab === "terms" ? "Terms & Conditions" : "Privacy Policy";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      {/* Backdrop */}
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onDismiss}
      />

      {/* Sheet */}
      <Animated.View
        style={[
          styles.sheet,
          {
            paddingBottom: insets.bottom + 16,
            transform: [{ translateY }],
          },
        ]}
      >
        {/* Drag handle */}
        <View style={styles.handle} />

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.starIcon}>★</Text>
          <Text style={styles.titleText}>{title}</Text>
          <Text style={styles.starIcon}>★</Text>
        </View>
        <Text style={styles.dateText}>Last updated: 20th March, 2026</Text>

        {/* Pink divider */}
        <View style={styles.divider} />

        {/* Tab switcher */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "terms" && styles.tabActive]}
            onPress={() => setActiveTab("terms")}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.tabLabel,
                activeTab === "terms" && styles.tabLabelActive,
              ]}
            >
              Terms & Conditions
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === "privacy" && styles.tabActive]}
            onPress={() => setActiveTab("privacy")}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.tabLabel,
                activeTab === "privacy" && styles.tabLabelActive,
              ]}
            >
              Privacy Policy
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {sections.map((s, i) => (
            <View key={i} style={styles.section}>
              <Text style={styles.sectionHeading}>{s.heading}</Text>
              <Text style={styles.sectionBody}>{s.body}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.agreeBtn}
            onPress={onAgree}
            activeOpacity={0.85}
          >
            <Text style={styles.agreeBtnText}>I Agree to Both</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onDismiss}
            activeOpacity={0.7}
            style={styles.dismissBtn}
          >
            <Text style={styles.dismissText}>Dismiss</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const PINK = "#FF4081";
const PINK_SHEET = "#FFE5EE";
const SECTION_HEADING = "#FF4081";

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: PINK_SHEET,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: "88%",
    paddingHorizontal: 20,
    paddingTop: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 16,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#FF4081",
    alignSelf: "center",
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  starIcon: {
    fontSize: 16,
    color: "#bbd3f6",
  },
  titleText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A1A",
    letterSpacing: -0.3,
  },
  dateText: {
    textAlign: "center",
    fontSize: 12,
    color: "#888",
    marginBottom: 12,
  },
  divider: {
    height: 1.5,
    backgroundColor: "#FF4081",
    borderRadius: 2,
    marginBottom: 14,
    opacity: 0.35,
  },
  // Tabs
  tabRow: {
    flexDirection: "row",
    backgroundColor: "transparent",
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: "#fff",
  },
  tabActive: {
    backgroundColor: PINK_SHEET,
    shadowColor: PINK,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: "#C0809A",
  },
  tabLabelActive: {
    color: "#1A1A1A",
    fontWeight: "700",
  },
  // Content
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 8,
    gap: 14,
  },
  section: {
    gap: 4,
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: "700",
    color: SECTION_HEADING,
    letterSpacing: 0.4,
  },
  sectionBody: {
    fontSize: 13,
    lineHeight: 20,
    color: "#444",
  },
  // Actions
  actions: {
    marginTop: 16,
    alignItems: "center",
    gap: 10,
  },
  agreeBtn: {
    width: "100%",
    backgroundColor: PINK,
    borderRadius: 50,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: PINK,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  agreeBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.2,
  },
  dismissBtn: {
    paddingVertical: 6,
  },
  dismissText: {
    fontSize: 13,
    color: "#999",
    fontWeight: "500",
  },
});
