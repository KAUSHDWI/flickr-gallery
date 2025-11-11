// hooks/useFlickrPhotos.ts
import { useState, useEffect, useCallback } from 'react';
import { fetchRecentPhotosFromFlickr } from '../services/flickrApi';
import { savePhotosToCache, getPhotosFromCache } from '../services/cacheService';
import NetInfo from '@react-native-community/netinfo';

interface Photo {
  id: string;
  title: string;
  url: string;
}

export const useFlickrPhotos = () => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState<boolean>(false); // Start as false
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [cachedDataDisplayed, setCachedDataDisplayed] = useState<boolean>(false);
  const [hasFetchedOnce, setHasFetchedOnce] = useState<boolean>(false); // New state to track if any fetch has happened

  const fetchAndCachePhotos = useCallback(async () => {
    setLoading(true);
    setError(null);
    setCachedDataDisplayed(false);

    let cachedPhotos: Photo[] | null = await getPhotosFromCache();
    if (cachedPhotos && cachedPhotos.length > 0) {
      setPhotos(cachedPhotos);
      setCachedDataDisplayed(true);
      console.log('Displayed photos from cache.');
    } else {
      setPhotos([]); // Clear photos if no cache
    }
    
    setHasFetchedOnce(true); // Mark that we've tried to fetch/load at least once

    try {
      const netInfoState = await NetInfo.fetch();
      if (!netInfoState.isConnected) {
        setIsOffline(true);
        if (!cachedPhotos || cachedPhotos.length === 0) {
          setError("You are offline and no cached photos are available.");
        }
        setLoading(false);
        return;
      } else {
        setIsOffline(false);
      }

      const networkPhotos: Photo[] = await fetchRecentPhotosFromFlickr();

      if (networkPhotos && networkPhotos.length > 0) {
        const networkPhotosJson = JSON.stringify(networkPhotos);
        const cachedPhotosJson = JSON.stringify(cachedPhotos);

        if (networkPhotosJson !== cachedPhotosJson) {
          setPhotos(networkPhotos);
          await savePhotosToCache(networkPhotos);
          console.log('Updated photos from network and saved to cache.');
          setCachedDataDisplayed(false);
        } else {
          console.log('Network data is identical to cached data. Keeping current display.');
          setCachedDataDisplayed(true);
        }
      } else if (!cachedPhotos || cachedPhotos.length === 0) {
        setError("No photos found from Flickr and no cached data available.");
        setPhotos([]); // Ensure empty if no network and no cache
      }
    } catch (err: any) {
      console.error("Error during fetchAndCachePhotos:", err);
      setError(err.message || "Failed to load photos due to an unknown error.");
      setIsOffline(true);
      if (!cachedPhotos || cachedPhotos.length === 0) {
        setError("Could not load photos. You appear to be offline or there was a network error, and no cached data is available.");
        setPhotos([]); // Ensure empty if no network and no cache
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // NO useEffect to call fetchAndCachePhotos on mount anymore!

  // Still listen to network changes to update isOffline state
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOffline(!state.isConnected);
      // We don't automatically trigger refresh here anymore.
      // User must explicitly click refresh.
    });

    return () => unsubscribe();
  }, []); // No dependency on fetchAndCachePhotos, as we only need network state

  return { photos, loading, error, isOffline, cachedDataDisplayed, refresh: fetchAndCachePhotos, hasFetchedOnce };
};