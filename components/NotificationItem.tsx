import { View, Text, TouchableOpacity } from 'react-native';
import React from 'react';
import { Doc } from '@/convex/_generated/dataModel';
import { styles } from '@/styles/notifications.styles';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { formatDistanceToNow } from 'date-fns';

interface NotificationItemProps {
  notification: Doc<'notfications'> & {
    sender: { _id: string; username: string; image: string | undefined } | null;
    post?: Doc<'posts'> | null;
    comment?: string | null | undefined;
  };
}

const NotificationItem: React.FC<NotificationItemProps> = ({ notification }) => {
  const router = useRouter();

  const handlePress = () => {
    if (notification.sender) {
      router.push(`/user/${notification.sender._id}` as any);
    }
  };

  const renderNotificationText = () => {
    switch (notification.type) {
      case 'like':
        return <Text style={styles.notificationText}>liked your post</Text>;
      case 'comment':
        return <Text style={styles.notificationText}>commented: "{notification.comment}"</Text>;
      case 'follow':
        return <Text style={styles.notificationText}>started following you</Text>;
      default:
        return <Text style={styles.notificationText}>unknown activity</Text>;
    }
  };

  return (
    <TouchableOpacity style={styles.notificationItem} onPress={handlePress}>
      <View style={styles.leftContainer}>
        {notification.sender?.image && (
          <Image
            source={notification.sender.image}
            style={styles.avatar}
            contentFit="cover"
            cachePolicy={"memory-disk"}
          />
        )}
        <View style={styles.textContainer}>
          <Text style={styles.username}>{notification.sender?.username}</Text>
          {renderNotificationText()}
          {/* @ts-ignore */}
          <Text style={styles.timeText}>{formatDistanceToNow(new Date(notification._creationTime))} ago</Text>
        </View>
      </View>
      {notification.post?.imageUrl && (notification.type === 'like' || notification.type === 'comment') && (
        <Image
          source={notification.post.imageUrl}
          style={styles.postThumbnail}
          contentFit="cover"
          cachePolicy={"memory-disk"}
        />
      )}
    </TouchableOpacity>
  );
};

export default NotificationItem; 