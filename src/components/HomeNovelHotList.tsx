import { useState, useEffect } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useAppData } from "../hooks/useAppData";
import { storyApi } from "../api/endpoints/stories";
import type { StoryResponseListing } from "../types/api";
import NovelCard from "./NovelCard";

const HomeNovelHotComponent = () => {
  const { theme } = useTheme();
  const appData = useAppData();
  const genres = Array.isArray(appData?.genres) ? appData.genres : [];
  const isLoading = appData?.isLoading || false;

  const [stories, setStories] = useState<StoryResponseListing[]>([]);
  const [storiesLoading, setStoriesLoading] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<string>("all");

  // Load stories based on selected genre
  const loadStories = async (genreId?: string) => {
    setStoriesLoading(true);
    try {
      const params =
        genreId && genreId !== "all"
          ? { genre_id: parseInt(genreId), is_hot: true, page: 1, limit: 16 }
          : { is_hot: true, page: 1, limit: 16, has_cover: true };

      const response = await storyApi.getStories(params);
      // API returns nested structure: { data: { data: Story[] } }
      setStories(response.data?.data || []);
    } catch (error) {
      console.error("Error loading stories:", error);
      setStories([]);
    } finally {
      setStoriesLoading(false);
    }
  };

  // Load initial hot stories
  useEffect(() => {
    loadStories();
  }, []);

  // Handle genre selection change
  const handleGenreChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const genreId = event.target.value;
    setSelectedGenre(genreId);
    loadStories(genreId === "all" ? undefined : genreId);
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <a
            href=""
            className={`${theme == "light" ? "text-[#4e4e4e]" : "text-white"} uppercase text-2xl font-bold`}
          >
            Truyện hot
          </a>
          <i className="glyphicon glyphicon-fire text-lg text-gray-7"></i>
        </div>

        <select
          className="border bg-white dark:bg-[#111827]  rounded-md px-3 py-2"
          value={selectedGenre}
          onChange={handleGenreChange}
        >
          <option value="all">ALL</option>
          {isLoading ? (
            <option value="" disabled>
              Loading...
            </option>
          ) : genres.length > 0 ? (
            genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))
          ) : (
            <option value="" disabled>
              No genres available
            </option>
          )}
        </select>
      </div>

      {storiesLoading ? (
        <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
          {Array.from({ length: 16 }).map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="bg-gray-300 dark:bg-gray-700 h-48 rounded-md mb-2"></div>
              <div className="bg-gray-300 dark:bg-gray-700 h-4 rounded mb-1"></div>
              <div className="bg-gray-300 dark:bg-gray-700 h-3 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      ) : stories.length > 0 ? (
        <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
          {stories.map((story) => (
            <NovelCard
              key={story.id}
              novel={{
                id: story.id,
                title: story.title,
                description: story.description,
                coverImage: story.cover_image || "/no_found.png", // Fallback for empty cover images
                author: story.author,
                is_complete: story.is_complete,
              }}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-black">
            Không có truyện nào được tìm thấy.
          </p>
        </div>
      )}
    </>
  );
};

export default HomeNovelHotComponent;
