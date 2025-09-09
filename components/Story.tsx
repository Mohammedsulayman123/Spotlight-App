import { styles } from "@/styles/feed.styles";
import { TouchableOpacity, Image, View, Text } from "react-native";




type Story = {
    id:string;
    username:string;
    avatar:string | null | undefined;
    hasStory:boolean;
}

export default function Story({ story }:{ story: Story}){
    return(
        <TouchableOpacity style={styles.storyWrapper}>
            <View style={[styles.storyRing, !story.hasStory && styles.noStory]}>
          <Image
            source={{uri: story.avatar === null ? undefined : story.avatar}}
            style={styles.storyAvatar}
            onError={(e) => console.log('Error loading story image:', e.nativeEvent.error)}
          />
            </View>
            <Text style={styles.storyUsername}>{story.username}</Text>
        </TouchableOpacity>
    );
}