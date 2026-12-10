import { Stack } from "expo-router";
import React from "react";

export default function TabLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "none",
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Home",
        }}
      />
      <Stack.Screen
        name="explore"
        options={{
          title: "Explore",
        }}
      />
      <Stack.Screen
        name="journal"
        options={{
          title: "Journal",
        }}
      />
      <Stack.Screen
        name="add-entry"
        options={{
          title: "Add Entry",
        }}
      />
      <Stack.Screen
        name="all-entries"
        options={{
          title: "All Entries",
        }}
      />
      <Stack.Screen
        name="all-entries-journal"
        options={{
          title: "All Entries",
        }}
      />
      <Stack.Screen
        name="view-entry"
        options={{
          title: "View Entry",
        }}
      />
      <Stack.Screen
        name="gift-token"
        options={{
          title: "Gift Token",
        }}
      />
      <Stack.Screen
        name="gift-token-wallet"
        options={{
          title: "Gift Token Wallet",
        }}
      />
      <Stack.Screen
        name="send-gift-amount"
        options={{
          title: "Send Gift Amount",
        }}
      />
      <Stack.Screen
        name="receive-gift-token"
        options={{
          title: "Receive Gift Token",
        }}
      />
      <Stack.Screen
        name="receive-wallet"
        options={{
          title: "Receive Wallet",
        }}
      />
      <Stack.Screen
        name="select-wallet"
        options={{
          title: "Select Wallet",
        }}
      />
      <Stack.Screen
        name="success-sent"
        options={{
          title: "Success Sent",
        }}
      />
      <Stack.Screen
        name="success-received"
        options={{
          title: "Success Received",
        }}
      />
      <Stack.Screen
        name="calendar"
        options={{
          title: "Calendar",
        }}
      />
      <Stack.Screen
        name="notifications"
        options={{
          title: "Notifications",
        }}
      />
      <Stack.Screen
        name="thread"
        options={{
          title: "Thread",
        }}
      />
      <Stack.Screen
        name="add-thread"
        options={{
          title: "Add Thread",
        }}
      />
      <Stack.Screen
        name="view-comments"
        options={{
          title: "View Comments",
        }}
      />
      <Stack.Screen
        name="chat"
        options={{
          title: "Chat",
        }}
      />
      <Stack.Screen
        name="settings"
        options={{
          title: "Settings",
        }}
      />
      <Stack.Screen
        name="my-profile"
        options={{
          title: "My Profile",
        }}
      />
      <Stack.Screen
        name="period-length-settings"
        options={{
          title: "Period Length",
        }}
      />
      <Stack.Screen
        name="cycle-length-settings"
        options={{
          title: "Cycle Length",
        }}
      />
      <Stack.Screen
        name="luteal-phase-settings"
        options={{
          title: "Luteal Phase Length",
        }}
      />
      <Stack.Screen
        name="reminders"
        options={{
          title: "Reminders",
        }}
      />
      <Stack.Screen
        name="invite-partner"
        options={{
          title: "Invite Partner",
        }}
      />
      <Stack.Screen
        name="invite-friend"
        options={{
          title: "Invite a Friend",
        }}
      />
      <Stack.Screen
        name="sharing-invite"
        options={{
          title: "Sharing Options",
        }}
      />
      <Stack.Screen
        name="generate-invite"
        options={{
          title: "Generate Code",
        }}
      />
      <Stack.Screen
        name="partner-pairing-success"
        options={{
          title: "Partner Pairing Successful",
        }}
      />
      <Stack.Screen
        name="made-for-you"
        options={{
          title: "Made For You",
        }}
      />
      <Stack.Screen
        name="whats-your-partner-name"
        options={{
          title: "What's Your Partner Name",
        }}
      />
      <Stack.Screen
        name="enter-code"
        options={{
          title: "Enter Code to Connect",
        }}
      />
    </Stack>
  );
}
