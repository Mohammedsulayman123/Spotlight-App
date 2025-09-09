import {  Text,  TouchableOpacity,  View,Image, ScrollView,Linking, FlatList, RefreshControl } from "react-native";
import {styles} from "../../styles/feed.styles";
import { STORIES } from "@/Constants/Mock-data";
import Story from "@/components/Story";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { COLORS } from "@/Constants/theme";
import { Loader } from "@/components/Loader";
import Post from "@/components/Post";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useUser } from "@clerk/clerk-expo";
import { Doc } from "@/convex/_generated/dataModel";


export default function Index() {
  const { isSignedIn, user } = useUser();
  const posts = useQuery(api.posts.getFeedPosts, isSignedIn ? {} : "skip");
  const followingUsers = useQuery(api.users.getFollowingUsers, isSignedIn ? {} : "skip");

  const [refreshing, setRefeshing] = useState(false);

  if(posts === undefined || followingUsers === undefined) return <Loader />

  if(posts.length === 0 && followingUsers.length === 0) return <NoPostsFound />

  //this does nothing but it is used to refresh the screen
  const onRefresh = () => {
    setRefeshing(true);
    setTimeout(() => {
      setRefeshing(false);
    }, 1000);
  };

  const openLink = () => {
    Linking.openURL('https://github.com/AbhishekGanvir/Blendy');
  };

  // Combine "Your story" with following users' stories
  const allStories = [
    { id: user?.id || 'your-story', username: "Your story", avatar: user?.imageUrl, hasStory: false }, // Assuming Your story is always first and doesn't have a real story yet
    ...(followingUsers ? followingUsers.map(user => ({
        id: user._id,
        username: user.username,
        avatar: user.image,
        hasStory: true, // Assuming followed users might have stories
    })) : [])
];

  return (
    <View
      style={styles.container}
    >    
      {/* header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Spotlight</Text>
        <TouchableOpacity onPress={openLink}>
        <Image source={require('../../assets/images/icons8-github-72.png')} style={{ width: 32, height: 32}} />
          </TouchableOpacity> 
      </View>
      
      <FlatList data={posts} renderItem={({item}) =><Post post={{...item, isLiked: item.isliked}} /> } //post={{item}}
      keyExtractor={(item) => item._id}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom:60}}
      ListHeaderComponent={<StoriesSection stories={allStories} />}
      refreshControl={
        <RefreshControl 
        
        refreshing={refreshing}
        onRefresh={onRefresh}
        tintColor={COLORS.primary}
        />
      }
      />

    </View>
  );
}       
interface StoryData {
  id: string;
  username: string;
  avatar: string | undefined | null;
  hasStory: boolean;
}
const StoriesSection = ({ stories }: { stories: StoryData[] }) => {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}
    style={styles.container} >
      
    {stories.map((story) =>{
      
      return <Story key={story.id} story={story} />
    })}
    </ScrollView>
  )
}

const NoPostsFound = () => {
  return (
    <View style={{
      flex:1,
      backgroundColor:COLORS.background,
      justifyContent:"center",
      alignItems:"center",
    }}>
      <Ionicons name="alert-circle-outline" size={88} bottom={15} color={COLORS.primary} />
      <Text style={{fontSize:27,bottom:15,  color:COLORS.white}}>No posts yet</Text>
    </View>
  );
}




{/*  <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom:60}} //enable vertical scrolling 
        > 
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={styles.container} >
          
        {STORIES.map((story) =>(
          <Story key={story.id} story={story} />
        ))
        
        }

        {posts.map((post) =>(
          <Post key={post._id} post={{...post, isLiked: post.isliked}}/>
        ))
        
        }

        </ScrollView>  */}

       //flatlist for performance optimization it only renders screen visible components at once while screenscroll shows each and every component even if itis not available which can crash the