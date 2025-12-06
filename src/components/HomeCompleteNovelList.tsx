import { useState, useEffect } from "react";
import { storyApi } from "../api/endpoints/stories";
import type { StoryResponseListing } from "../types/api";
import FullNovelCard from "./FullNovelCard";

const HomeCompleteNovelList = () => {
  const [stories, setStories] = useState<StoryResponseListing[]>([]);
  const [loading, setLoading] = useState(false);

  // Load completed stories
  const loadCompletedStories = async () => {
    setLoading(true);
    try {
      const response = await storyApi.getStories({
        is_complete: true,
        page: 1,
        limit: 18,
        min_chapter: 10,
        has_cover: true,
      });
      setStories(response.data?.data || []);
    } catch (error) {
      console.error("Error loading completed stories:", error);
      setStories([]);
    } finally {
      setLoading(false);
    }
  };

  // Load stories on component mount
  useEffect(() => {
    loadCompletedStories();
  }, []);

  return (
    <>
      <div className="flex items-center mb-6">
        <h2 className="text-gray-700 dark:text-white text-2xl font-bold uppercase">
          Truyện đã hoàn thành
        </h2>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 18 }).map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="bg-gray-300 dark:bg-gray-700 aspect-[3/4] rounded mb-2"></div>
              <div className="bg-gray-300 dark:bg-gray-700 h-4 rounded"></div>
            </div>
          ))}
        </div>
      ) : stories.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {stories.map((story) => (
            <div key={story.id} className="">
              <FullNovelCard
                novel={{
                  id: story.id,
                  title: story.title,
                  description: story.description,
                  coverImage: story.cover_image || "/no_found.png",
                  author: story.author,
                  totalChapters: story.total_chapters,
                  status: story.status,
                  is_complete: story.is_complete,
                }}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="dark:text[#dadada] text-[#4E4E4E]">
            Không có truyện đã hoàn thành nào được tìm thấy.
          </p>
        </div>
      )}
    </>
  );
};

export default HomeCompleteNovelList;
