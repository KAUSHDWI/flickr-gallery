// app/index.tsx
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, SafeAreaView, RefreshControl, FlatList, Dimensions, Pressable } from 'react-native';
import { useFlickrPhotos } from '../hooks/useFlickrPhotos';
import { Image } from 'expo-image';
import { Stack } from 'expo-router';
import { setGlobalRefreshFunction } from './_layout'; // Import the global setter
import { Ionicons } from '@expo/vector-icons';


const { width } = Dimensions.get('window');
const numColumns = 3;
const imageSize = width / numColumns;

const HomeScreen = () => {
  const { photos, loading, error, isOffline, cachedDataDisplayed, refresh, hasFetchedOnce } = useFlickrPhotos();

  // Pass the refresh function to _layout.tsx so the header button can use it
  useEffect(() => {
    setGlobalRefreshFunction(refresh);
    return () => setGlobalRefreshFunction(() => {}); // Clear on unmount
  }, [refresh]);

  const renderPhotoItem = ({ item }: { item: { id: string; url: string; title: string } }) => (
    <View style={styles.imageContainer}>
      <Image
        source={{ uri: item.url }}
        style={styles.image}
        placeholder={{ uri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=' }}
        contentFit="cover"
        transition={200}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Flickr Photos',
        }}
      />

      {/* Initial state: No photos, not loading, not fetched yet */}
      {!hasFetchedOnce && !loading && photos.length === 0 && (
        <View style={styles.fullScreenMessage}>
          <Ionicons name="camera-outline" size={80} color="#007aff" />
          <Text style={styles.welcomeText}>Welcome to Flickr Gallery!</Text>
          <Text style={styles.messageText}>Tap the refresh icon (</Text>
          <Ionicons name="sync-circle-outline" size={18} color="#bbbbbb" />
          <Text style={styles.messageText}>) in the header to load recent photos.</Text>
          <Pressable style={styles.refreshButton} onPress={refresh}>
            <Ionicons name="reload-outline" size={24} color="#fff" />
            <Text style={styles.refreshButtonText}>Load Photos</Text>
          </Pressable>
        </View>
      )}

      {/* Loading state after refresh is triggered */}
      {loading && photos.length === 0 && !cachedDataDisplayed && hasFetchedOnce && (
        <View style={styles.fullScreenMessage}>
          <ActivityIndicator size="large" color="#007aff" />
          <Text style={styles.messageText}>Fetching fresh photos from Flickr...</Text>
        </View>
      )}

      {error && (
        <View style={styles.fullScreenMessage}>
          <Ionicons name="warning-outline" size={60} color="#ef4444" />
          <Text style={styles.errorText}>Oops! Something went wrong.</Text>
          <Text style={styles.messageText}>{error}</Text>
          <Text style={styles.messageText}>Please try again.</Text>
          <Pressable style={styles.refreshButton} onPress={refresh}>
            <Ionicons name="reload-outline" size={24} color="#fff" />
            <Text style={styles.refreshButtonText}>Retry</Text>
          </Pressable>
        </View>
      )}

      {isOffline && cachedDataDisplayed && (
        <View style={styles.banner}>
          <Ionicons name="cloud-offline-outline" size={18} color="#a0a0a0" />
          <Text style={styles.bannerText}>Currently offline. Showing cached content.</Text>
        </View>
      )}

      {photos.length > 0 && (
        <FlatList
          data={photos}
          keyExtractor={(item) => item.id}
          renderItem={renderPhotoItem}
          numColumns={numColumns}
          contentContainerStyle={styles.gridContainer}
          refreshControl={
            <RefreshControl
              refreshing={loading} // Refreshing spinner active when loading
              onRefresh={refresh}
              tintColor="#007aff"
              title="Fetching new photos..."
              titleColor="#007aff"
            />
          }
        />
      )}

      {!loading && !error && photos.length === 0 && hasFetchedOnce && (
        <View style={styles.fullScreenMessage}>
          <Ionicons name="sad-outline" size={60} color="#bbbbbb" />
          <Text style={styles.messageText}>No photos found.</Text>
          <Text style={styles.messageText}>Tap refresh to try again.</Text>
          <Pressable style={styles.refreshButton} onPress={refresh}>
            <Ionicons name="reload-outline" size={24} color="#fff" />
            <Text style={styles.refreshButtonText}>Refresh</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  fullScreenMessage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#121212',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007aff',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  messageText: {
    marginTop: 5,
    fontSize: 16,
    color: '#bbbbbb',
    textAlign: 'center',
    lineHeight: 24,
    flexDirection: 'row', // For inline icon
    alignItems: 'center',
  },
  errorText: {
    marginTop: 10,
    marginBottom: 5,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ef4444',
    textAlign: 'center',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2a2a2c',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#3a3a3c',
    gap: 8,
  },
  bannerText: {
    color: '#a0a0a0',
    fontSize: 13,
    fontWeight: '500',
  },
  gridContainer: {
    paddingVertical: 5,
  },
  imageContainer: {
    width: imageSize,
    height: imageSize,
    padding: 2,
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
    backgroundColor: '#333333',
  },
  refreshButton: {
    marginTop: 30,
    backgroundColor: '#007aff',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default HomeScreen;