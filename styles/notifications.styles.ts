import { StyleSheet } from 'react-native';
import { COLORS } from '@/Constants/theme';

export const styles = StyleSheet.create({
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.surface,
    justifyContent: 'space-between',
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  username: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  notificationText: {
    color: COLORS.white,
    fontSize: 14,
    flexWrap: 'wrap',
  },
  postThumbnail: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  timeText: {
    color: COLORS.grey,
    fontSize: 12,
    marginTop: 2,
  },
}); 