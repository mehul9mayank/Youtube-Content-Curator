import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';
import { fetchYouTubeVideosByQuery } from '../utils/fetchYouTubeVideos';

export default function YouTubeFeed({ userEmail }) {
  const [topics, setTopics] = useState([]);
  const [videos, setVideos] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMoreVideos = useCallback(async () => {
    if (loading || topics.length === 0) return;

    setLoading(true);
    try {
      const newVideos = { ...videos };

      for (const topic of topics) {
        const items = await fetchYouTubeVideosByQuery(topic);
        console.log(`Fetched videos for ${topic}:`, items);
        newVideos[topic] = [...(newVideos[topic] || []), ...items];
      }

      setVideos(newVideos);
    } catch (err) {
      setError(err.message);
      toast.error("Failed to fetch more videos");
    } finally {
      setLoading(false);
    }
  }, [topics, videos, loading]);

  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        setLoading(true);
        const { data, error: fetchError } = await supabase
          .from('preferences')
          .select('priority_list')
          .eq('user_email', userEmail)
          .single();

        if (fetchError) throw fetchError;

        const userTopics = data.priority_list?.slice(0, 3) || [];
        setTopics(userTopics);
      } catch (err) {
        setError(err.message);
        toast.error("Failed to fetch user preferences");
      } finally {
        setLoading(false);
      }
    };

    if (userEmail) fetchPreferences();
  }, [userEmail]);

  useEffect(() => {
    if (topics.length > 0) {
      fetchMoreVideos(); // Initial load
    }
  }, [topics, fetchMoreVideos]);

  // Infinite scroll listener
  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY;
      const clientHeight = window.innerHeight;

      if (scrollTop + clientHeight >= scrollHeight - 300) {
        fetchMoreVideos();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [fetchMoreVideos]);

  if (loading && topics.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-indigo-500 border-opacity-50"></div>
          <h2 className="text-lg text-gray-700 font-medium">Loading your feed...</h2>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Error!</strong>
          <span className="block sm:inline"> {error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-6 text-center">Your Personalized YouTube Feed</h2>
      {topics.map((topic) => (
        <div key={topic} className="mb-10">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">🎯</span>
            <h3 className="text-2xl font-bold text-indigo-700 tracking-tight">{topic}</h3>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(videos[topic] || []).map((video) => (
              <a
                key={video.id.videoId}
                href={`https://www.youtube.com/watch?v=${video.id.videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition transform hover:-translate-y-1"
              >
                <img
                  src={video.snippet.thumbnails.medium.url}
                  alt={video.snippet.title}
                  className="w-full rounded-lg mb-2 h-48 object-cover"
                />
                <div className="text-sm font-medium text-gray-800 line-clamp-2">
                  {video.snippet.title}
                </div>
                <p className="text-xs text-gray-500 mt-1">{video.snippet.channelTitle}</p>
              </a>
            ))}
          </div>
        </div>
      ))}
      {loading && (
        <div className="flex justify-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500 border-opacity-50"></div>
        </div>
      )}
    </div>
  );
} 