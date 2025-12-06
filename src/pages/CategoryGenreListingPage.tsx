import { useState, useEffect, useCallback } from "react";
import { useParams, useLocation } from "react-router-dom";
import useDocumentTitle from "../hooks/useDocumentTitle";
import HeaderAdsCard from "../components/HeaderAdsCard";
import HeaderTitle from "../components/HeaderTitle";
import CategoryListNovelCard from "../components/CategoryListNovelCard";
import StoryGenreSide from "../components/StoryGenreSide";
import HotStoryTabSide from "../components/HotStoryTabSide";
import { useBreadcrumb } from "../contexts/BreadcrumbContext";
import { storyApi } from "../api/endpoints/stories";
import type { StoryResponseListing } from "../types/api";

interface FilterParams {
  type: "category" | "genre" | "chapter_count" | "search";
  slug: string;
  id: string;
  min?: string;
  max?: string;
}

const CategoryGenreListingPage = () => {
  const { slug, id, min, max } = useParams<{
    slug: string;
    id: string;
    min: string;
    max: string;
  }>();
  const location = useLocation();
  const { setBreadcrumbs } = useBreadcrumb();
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullNovel, setIsFullNovel] = useState(false);
  const [stories, setStories] = useState<StoryResponseListing[]>([]);
  const [storiesLoading, setStoriesLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);

  // Determine the filter type based on current URL path
  const getFilterType = (): FilterParams["type"] => {
    if (location.pathname.startsWith("/search")) return "search";
    if (location.pathname.startsWith("/top-truyen")) return "chapter_count";
    if (location.pathname.startsWith("/category")) return "category";
    return "genre";
  };

  const filterType = getFilterType();

  // Set dynamic title with better formatting
  const getTitleAndDisplayName = () => {
    if (filterType === "search") {
      const searchParams = new URLSearchParams(location.search);
      const searchQuery = searchParams.get("q") || "";
      return {
        titlePrefix: "Tìm kiếm",
        displayName: searchQuery
          ? `Tìm truyện với từ khoá: ${searchQuery}`
          : "Tìm kiếm",
      };
    }

    if (filterType === "chapter_count") {
      return {
        titlePrefix: "Top Truyện",
        displayName: `${min} - ${max} chương`,
      };
    }

    const titlePrefix = filterType === "category" ? "Danh Mục" : "Thể Loại";
    const displayName =
      slug
        ?.split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ") || "";

    return { titlePrefix, displayName };
  };

  const { titlePrefix, displayName } = getTitleAndDisplayName();

  // Always call hooks before any early returns
  useDocumentTitle(`${titlePrefix}: ${displayName}`);

  // Set breadcrumbs
  useEffect(() => {
    if (filterType === "search") {
      const searchParams = new URLSearchParams(location.search);
      const searchQuery = searchParams.get("q") || "";
      setBreadcrumbs([
        { label: "Home", href: "/" },
        {
          label: searchQuery
            ? `Tìm truyện với từ khoá: ${searchQuery}`
            : "Tìm kiếm",
          isActive: true,
        },
      ]);
    } else {
      setBreadcrumbs([
        { label: "Home", href: "/" },
        {
          label:
            filterType === "chapter_count"
              ? `${min} - ${max} chương`
              : displayName || "Loading...",
          isActive: true,
        },
      ]);
    }
  }, [setBreadcrumbs, filterType, min, max, displayName, location.search]);

  // Load stories based on filter type and parameters
  const loadStories = useCallback(
    async (page: number = 1, isCompleted?: boolean) => {
      setStoriesLoading(true);
      try {
        const params: Record<string, string | number | boolean> = {
          page,
          limit: 20,
        };

        // Add specific parameters based on filter type
        if (filterType === "chapter_count") {
          if (min && max) {
            params.min_chapter = parseInt(min);
            params.max_chapter = parseInt(max);
          }
        } else if (filterType === "category" && id) {
          params.category_id = parseInt(id);
        } else if (filterType === "genre" && id) {
          params.genre_id = parseInt(id);
        } else if (filterType === "search") {
          const searchParams = new URLSearchParams(location.search);
          const searchQuery = searchParams.get("q");
          if (searchQuery) {
            params.search = searchQuery;
          }
        }

        // Add completion filter if specified
        if (isCompleted !== undefined) {
          params.is_complete = isCompleted;
        }

        console.log("Loading stories with params:", params);
        const response = await storyApi.getStories(params);

        setStories(response.data?.data || []);
        setTotalPages(response.data?.total_pages || 1);
      } catch (error) {
        console.error("Error loading stories:", error);
        setStories([]);
      } finally {
        setStoriesLoading(false);
      }
    },
    [filterType, id, min, max, location.search]
  );

  // Load stories when component mounts or parameters change
  useEffect(() => {
    loadStories(currentPage, isFullNovel ? true : undefined);
  }, [loadStories, currentPage, isFullNovel]);

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Handle completion filter toggle
  const handleFullNovelToggle = () => {
    setIsFullNovel(!isFullNovel);
    setCurrentPage(1); // Reset to first page when changing filter
  };

  // Validate URL parameters for non-chapter_count and non-search routes
  if (
    filterType !== "chapter_count" &&
    filterType !== "search" &&
    (!slug || !id)
  ) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
          <h1 className="text-xl font-bold text-red-800 dark:text-red-200 mb-2">
            Lỗi URL
          </h1>
          <p className="text-red-600 dark:text-red-300">
            Không tìm thấy thông tin trang.
          </p>
        </div>
      </div>
    );
  }

  // Validate chapter_count route parameters
  if (filterType === "chapter_count" && (!min || !max)) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-50 dark:bg-red-900/20 border-dashed border-2 border-red-200 dark:border-red-800 rounded-lg p-6">
          <h1 className="text-xl font-bold text-red-800 dark:text-red-200 mb-2">
            Lỗi URL
          </h1>
          <p className="text-red-600 dark:text-red-300">
            Thiếu thông tin số chương tối thiểu hoặc tối đa.
          </p>
        </div>
      </div>
    );
  }

  // Validate search route parameters
  if (filterType === "search") {
    const searchParams = new URLSearchParams(location.search);
    const searchQuery = searchParams.get("q");
    if (!searchQuery || !searchQuery.trim()) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
            <h1 className="text-xl font-bold text-yellow-800 dark:text-yellow-200 mb-2">
              Thiếu từ khóa tìm kiếm
            </h1>
            <p className="text-yellow-600 dark:text-yellow-300">
              Vui lòng nhập từ khóa để tìm kiếm truyện.
            </p>
          </div>
        </div>
      );
    }
  }

  // Dummy data for novels in this category/genre - filtered by status
  // Removed: Now using API data through stories state

  return (
    <div className="space-y-6 text-gray-700 dark:text-white">
      <HeaderAdsCard />

      <div className="flex justify-between items-center mb-4 w-full">
        <HeaderTitle title={displayName} />

        <div className="flex space-x-4 text-sm w-32">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              handleFullNovelToggle();
              // Could use react-router's navigate here instead if needed
              const url = new URL(window.location.href);
              if (!isFullNovel) {
                url.searchParams.set("full", "true");
              } else {
                url.searchParams.delete("full");
              }
              window.history.pushState({}, "", url);
            }}
            className={`px-3 py-1 rounded ${
              isFullNovel
                ? " text-gray-400 dark:text-gray-200 "
                : " dark:bg-gray-700 text-gray-700 dark:text-gray-300"
            }`}
          >
            {isFullNovel ? "Tất cả" : "Hoàn thành"}
          </a>
        </div>
      </div>
      <div className="grid grid-cols-12 gap-2">
        <div className="col-span-12 md:col-span-8">
          {storiesLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 10 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex space-x-4">
                    <div className="bg-gray-300 dark:bg-gray-700 h-24 w-16 rounded"></div>
                    <div className="flex-1 space-y-2">
                      <div className="bg-gray-300 dark:bg-gray-700 h-4 rounded w-3/4"></div>
                      <div className="bg-gray-300 dark:bg-gray-700 h-3 rounded w-1/2"></div>
                      <div className="bg-gray-300 dark:bg-gray-700 h-3 rounded w-1/4"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : stories.length > 0 ? (
            <>
              {stories.map((story) => (
                <CategoryListNovelCard
                  key={story.id}
                  id={story.id.toString()}
                  title={story.title}
                  coverUrl={story.cover_image || "/novel1.jpg"}
                  author={story.author}
                  latestChapter={story.latest_chapter}
                  isHot={story.is_hot}
                  isFull={story.is_complete || story.status === "completed"}
                />
              ))}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center mt-8 space-x-2 rounded">
                  {currentPage > 1 && (
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      className="px-3 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
                    >
                      Previous
                    </button>
                  )}

                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + Math.max(1, currentPage - 2);
                    if (page > totalPages) return null;

                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`px-3 py-2 rounded ${
                          page === currentPage
                            ? "bg-[#4E4E4E] text-white"
                            : "text-[#4E4E4E] dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}

                  {currentPage < totalPages && (
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      className="px-3 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
                    >
                      Next
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8 text-center">
              <p className="text-gray-500 dark:text-black">
                Không tìm thấy truyện nào trong{" "}
                {filterType === "category" ? "danh mục" : "thể loại"} này.
              </p>
            </div>
          )}
        </div>
        <div className="col-span-4 hidden md:block">
          <HotStoryTabSide 
            categoryId={filterType === "category" ? Number.parseInt(id || "0") : undefined}
            genreId={filterType === "genre" ? Number.parseInt(id || "0") : undefined} 
          />
          <StoryGenreSide />
        </div>
      </div>
    </div>
  );
};

export default CategoryGenreListingPage;
