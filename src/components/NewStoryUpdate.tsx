import { useState, useEffect } from "react";
import { useAppData } from "../hooks/useAppData";
import { storyApi } from "../api/endpoints/stories";
import type { StoryResponseListing } from "../types/api";
import StoryRowList from "./StoryRowList";
import { useTheme } from "../contexts/ThemeContext";

const NewStoryUpdate = () => {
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
          ? { genre_id: parseInt(genreId), is_new: true, page: 1, limit: 25 }
          : { is_new: true, page: 1, limit: 25 };

      const response = await storyApi.getStories(params);
      console.log("API Response:", response);
      console.log("Stories data:", response.data?.data);

      // Debug: Check the first story object
      if (response.data?.data && response.data.data.length > 0) {
        console.log("First story object:", response.data.data[0]);
        console.log("Boolean fields check:", {
          is_new: response.data.data[0].is_new,
          is_hot: response.data.data[0].is_hot,
          is_complete: response.data.data[0].is_complete,
          status: response.data.data[0].status,
        });
      }

      setStories(response.data?.data || []);
    } catch (error) {
      console.error("Error loading new stories:", error);
      setStories([]);
    } finally {
      setStoriesLoading(false);
    }
  };

  // Load initial new stories
  useEffect(() => {
    loadStories();
  }, []);

  const handleGenreChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const genreId = event.target.value;
    setSelectedGenre(genreId);
    loadStories(genreId === "all" ? undefined : genreId);
  };

  // Transform API stories to StoryRowList format
  // No transformation needed anymore - pass stories directly to StoryRowList

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <a
            href=""
            className={`"text-2xl font-bold" ${theme == "light" ? "text-gray-900" : "text-white"} "uppercase"`}
          >
            Truyện Mới Cập Nhật
          </a>
        </div>
        <select
          className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-md px-3 py-2"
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
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 ">
          <div className="space-y-4">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse flex items-center space-x-4"
              >
                <div className="bg-gray-300 dark:bg-gray-700 h-4 rounded w-2/5"></div>
                <div className="bg-gray-300 dark:bg-gray-700 h-4 rounded w-1/5"></div>
                <div className="bg-gray-300 dark:bg-gray-700 h-4 rounded w-1/6"></div>
                <div className="bg-gray-300 dark:bg-gray-700 h-4 rounded w-1/6"></div>
              </div>
            ))}
          </div>
        </div>
      ) : stories.length > 0 ? (
        <StoryRowList stories={stories} showHeader={false} />
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8 text-center">
          <p className="text-gray-500 dark:text-black">
            Không có truyện mới nào được tìm thấy.
          </p>
        </div>
      )}
    </div>
  );
};

export default NewStoryUpdate;
