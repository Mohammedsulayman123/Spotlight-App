import { View, Text, FlatList } from "react-native";
import React from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Loader } from "@/components/Loader";
import { COLORS } from "@/Constants/theme";
import { useUser } from "@clerk/clerk-expo";
import NotificationItem from "@/components/NotificationItem";

// You'll likely want a component to render each notification item
// import NotificationItem from "@/components/NotificationItem"; 

export default function NotificationsScreen() {
  const { isSignedIn } = useUser();
  const notifications = useQuery(api.notifications.getNotifications, isSignedIn ? {} : "skip");

  if (notifications === undefined) {
    return <Loader />;
  }

  if (notifications.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <Text style={{ color: COLORS.white, fontSize: 18 }}>No notifications yet.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      {/* You'll need to create a component to render each notification item */}
      {/* For now, we'll just display the count or a basic text representation */}
      <FlatList
        data={notifications}
        keyExtractor={(item) => item._id.toString()}
        renderItem={({ item }) => (
          <NotificationItem notification={item} />
        )}
      />
    </View>
  );
}