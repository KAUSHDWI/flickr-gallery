// services/cacheService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_KEY = 'flickr_recent_photos_cache';

interface Photo {
  id: string;
  title: string;
  url: string;
}

export const savePhotosToCache = async (photos: Photo[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(photos));
    console.log('Photos saved to cache.');
  } catch (error) {
    console.error('Error saving photos to cache:', error);
  }
};

export const getPhotosFromCache = async (): Promise<Photo[] | null> => {
  try {
    const cachedPhotos = await AsyncStorage.getItem(CACHE_KEY);
    return cachedPhotos ? JSON.parse(cachedPhotos) : null;
  } catch (error) {
    console.error('Error getting photos from cache:', error);
    return null;
  }
};