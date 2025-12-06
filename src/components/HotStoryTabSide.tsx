import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { storyApi } from "../api/endpoints/stories";
import type { HotStoryResponse } from "../types/api/novel";
import { toSlug } from "../utils/slug-helper";

type TabType = "DAY" | "MONTH" | "ALL_TIME";

const periodMap: Record<TabType, "today" | "month" | "all-time"> = {
  DAY: "today",
  MONTH: "month", 
  ALL_TIME: "all-time",
};

interface HotStoryTabSideProps {
  categoryId?: number;
  genreId?: number;
}

const HotStoryTabSide = ({ categoryId, genreId }: HotStoryTabSideProps) => {
  const [activeTab, setActiveTab] = useState<TabType>("MONTH");
  const [topBooks, setTopBooks] = useState<HotStoryResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHotStories = useCallback(async (tab: TabType) => {
    setLoading(true);
    setError(null);
    try {
      console.log(
        "🔄 Fetching hot stories for tab:",
        tab,
        "with period:",
        periodMap[tab]
      );
      const params: { period: "today" | "month" | "all-time"; category_id?: number; genre_id?: number } = { 
        period: periodMap[tab] 
      };
      
      if (categoryId) {
        params.category_id = categoryId;
      }
      
      if (genreId) {
        params.genre_id = genreId;
      }
      
      const res = await storyApi.getHotStories(params);
      console.log("✅ getHotStories response:", res);
      console.log("📚 getHotStories data:", res.data);
      console.log("🔢 Data length:", res.data?.length);
      console.log("📖 First story:", res.data?.[0]);

      const stories = res.data;
      if (stories && stories.length > 0) {
        console.log("✅ Setting topBooks with", stories.length, "stories");
        setTopBooks(stories);
      } else {
        console.log("❌ No stories found, setting empty array");
        setTopBooks([]);
        setError("Không có dữ liệu");
      }
    } catch (err) {
      console.error("❌ Error fetching hot stories:", err);
      setTopBooks([]);
      setError("Lỗi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  }, [categoryId, genreId]);

  const topBookMenu: Record<TabType, string> = {
    DAY: "Ngày",
    MONTH: "Tháng", 
    ALL_TIME: "ALL TIME",
  };

  // const topBooks = mockTopBooks[activeTab];
  useEffect(() => {
    fetchHotStories(activeTab);
  }, [activeTab, fetchHotStories]);

  // Debug effect to track state changes
  useEffect(() => {
    console.log("🎨 Component state changed:", {
      loading,
      error,
      topBooksLength: topBooks.length,
      activeTab,
      topBooks: topBooks.slice(0, 2), // Log first 2 items only
    });
  }, [loading, error, topBooks, activeTab]);

  const getRankColor = (rank: number) => {
    if (rank <= 3)
      return "bg-gradient-to-r from-yellow-400 to-orange-500 text-white";
    if (rank <= 6)
      return "bg-gradient-to-r from-blue-400 to-blue-600 text-white";
    return "bg-gradient-to-r from-gray-400 to-gray-600 text-gray-200 dark:text-white";
  };

  return (
    <div className="w-full my-3">
      <div className="shadow-sm border border-gray-200 dark:border-gray-700">
        {/* Header with Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-600">
          <div className="px-4 py-3  rounded-t-lg">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Top Truyện Hot
            </h2>
            <div className="flex space-x-1">
              {(["DAY", "MONTH", "ALL_TIME"] as TabType[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 text-sm font-medium rounded transition-colors ${
                    activeTab === tab
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-gray-200 dark:bg-gray-600 text-black hover:bg-gray-400 dark:hover:bg-gray-500"
                  }`}
                >
                  {topBookMenu[tab]}
                </button>
              ))}
            </div>
          </div>
        </div>
        {/* Top Books List */}
        <div className="p-4">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 10 }, (_, i) => (
                <div key={`skeleton-${i + 1}`} className="flex items-start gap-3 animate-pulse">
                  <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-700" />
                  <div className="flex-1 min-w-0">
                    <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4 mb-1" />
                    <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center text-red-500 py-4">{error}</div>
          ) : topBooks.length === 0 ? (
            <div className="text-center text-gray-500 py-4">
              No stories available
            </div>
          ) : (
            <div className="space-y-3">
              {topBooks.map((book, idx) => {
                return (
                  <div
                    key={`${activeTab}-${book.id}`}
                    className="flex items-start gap-3 group"
                  >
                    {/* Rank Circle */}
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 border-white shadow-md ${getRankColor(idx + 1)} flex-shrink-0`}
                    >
                      {idx + 1}
                    </div>
                    {/* Book Info */}
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/novel/${toSlug(book.title)}/${book.id}`}
                        className="block hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        title={book.title}
                      >
                        <h3 className="font-medium text-gray-900 dark:text-white text-sm leading-tight line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                          {book.title}
                        </h3>
                      </Link>
                      <div className="mt-1 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span>{book.views?.toLocaleString()} views</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HotStoryTabSide;
