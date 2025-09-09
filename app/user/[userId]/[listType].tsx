import { View, Text, StyleSheet } from 'react-native';
import React from 'react';
import { useLocalSearchParams } from 'expo-router';

export default function UserListPage() {
    const { userId, listType } = useLocalSearchParams();

    // userId will be the ID of the user whose followers/following we are viewing
    // listType will be either 'followers' or 'following'

    return (
        <View style={styles.container}>
            <Text>User List Screen</Text>
            <Text>User ID: {userId}</Text>
            <Text>List Type: {listType}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
    },
}); 