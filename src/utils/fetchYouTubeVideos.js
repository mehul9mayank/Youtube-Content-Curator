const API_KEY = process.env.REACT_APP_YOUTUBE_API_KEY;

export async function fetchYouTubeVideosByQuery(query, maxResults = 5) {
  try {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&maxResults=${maxResults}&type=video&key=${API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data.items;
  } catch (error) {
    console.error('Error fetching YouTube videos:', error);
    throw error;
  }
} 