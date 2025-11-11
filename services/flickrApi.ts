// services/flickrApi.ts
const FLICKR_API_KEY = '6f102c62f41998d151e5a1b48713cf13'; // Your Flickr API key
const FLICKR_BASE_URL = 'https://api.flickr.com/services/rest/';

interface FlickrPhoto {
  id: string;
  title: string;
  url_s: string; // Small square image URL
}

interface FlickrApiResponse {
  photos: {
    page: number;
    pages: number;
    perpage: number;
    total: number;
    photo: FlickrPhoto[];
  };
  stat: string; // 'ok' or 'fail'
  message?: string; // If stat is 'fail'
}

export const fetchRecentPhotosFromFlickr = async (): Promise<
  { id: string; title: string; url: string }[]
> => {
  console.log("Attempting to fetch photos from Flickr API...");
  try {
    const response = await fetch(
      `${FLICKR_BASE_URL}?method=flickr.photos.getRecent&per_page=20&page=1&api_key=${FLICKR_API_KEY}&format=json&nojsoncallback=1&extras=url_s`
    );
    const data: FlickrApiResponse = await response.json();

    if (data.stat === 'ok') {
      const photos = data.photos.photo.map(p => ({
        id: p.id,
        title: p.title,
        url: p.url_s,
      }));
      console.log(`Fetched ${photos.length} photos from Flickr.`);
      return photos;
    } else {
      console.error("Flickr API returned an error:", data.message);
      throw new Error(data.message || "Failed to fetch photos from Flickr.");
    }
  } catch (error: any) {
    console.error("Network error or failed to parse Flickr response:", error);
    // Re-throw to be caught by the hook's error handling
    throw new Error(`Could not connect to Flickr. Error: ${error.message || 'Unknown network error'}`);
  }
};