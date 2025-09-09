import { View, Text, TouchableOpacity } from "react-native";
import React, { useEffect } from "react";
import { styles } from "@/styles/auth.styles";
import { Image } from "react-native";
import { useSSO, useUser } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { COLORS } from "@/Constants/theme";
import Ionicons from "@expo/vector-icons/build/Ionicons";

export default function login() {

  const {startSSOFlow} = useSSO()
  const { isSignedIn } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isSignedIn) {
      router.replace("/(tabs)");
    }
  }, [isSignedIn, router]);

const handleGoogleSignIn = async () => {
    if (isSignedIn) {
        console.log("User already signed in, preventing Google sign-in.");
        return;
    }
    try{
   const {createdSessionId,setActive}=await startSSOFlow({strategy:"oauth_google"})

    if (setActive && createdSessionId){
      setActive({session:createdSessionId})
     router.replace("/(tabs)")
    }
    } catch (error) {
    console.error("OAuth error:",error);
    }
  };

  const handleFacebookSignIn = async () => {
    if (isSignedIn) {
        console.log("User already signed in, preventing Facebook sign-in.");
        return;
    }
    try {
        const { createdSessionId, setActive } = await startSSOFlow({ strategy: "oauth_facebook" });

        if (setActive && createdSessionId) {
            setActive({ session: createdSessionId });
            router.replace("/(tabs)");
        }
    } catch (error) {
        console.error("Facebook OAuth error:", error);
    }
};
    
  return (
    <View style={styles.container} >
      
      
      {/* BRAND SECTION */}
      <View style={styles.brandSection}>
        <View style={styles.logoContainer}>
          <Ionicons name="leaf" size={32} color={COLORS.primary}/>
        </View>
        <Text style={styles.appName}>spotlight</Text>
        <Text style={styles.tagline}>don't miss anything</Text>
      </View>

     
      <View style={styles.illustrationContainer}>
        <Image source={require("../../assets/images/Online wishes-bro.png")}
        style={styles.illustration}
        resizeMode='cover' />
      </View>

      
      <View style={styles.loginSection}>
    {/* Google Button */}
    <TouchableOpacity
        style={styles.googleButton}
        onPress={handleGoogleSignIn}
        activeOpacity={0.9}
    >
        <View style={styles.googleIconContainer}>
        <Image source={require('../../assets/images/google.png')} style={{ width: 31, height: 31 }} />
        </View>
        <Text style={styles.googleButtonText}> Continue With Google</Text>
    </TouchableOpacity>
    {/* OR Text with lines */}
    

    {/* Facebook Button */}
    

    <Text style={styles.termsText}>
        By continuing, you agree to our Terms and Privacy Policy.
    </Text>
</View>

    </View>
  );
}