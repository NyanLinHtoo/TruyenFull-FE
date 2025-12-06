import React from "react";
import { Link } from "react-router-dom";
import type { StoryResponseListing } from "../types/api";
import { formatTimeAgo } from "../utils/api";
import { toSlug } from "../utils/slug-helper";
import { useTheme } from "../contexts/ThemeContext";

interface StoryRowItemProps {
  story: StoryResponseListing;
}

const StoryRowItem: React.FC<StoryRowItemProps> = ({ story }) => {
  const { theme } = useTheme(); // Assuming useTheme is imported from ThemeContext
  // Generate slug from title if not provided using utility
  const slug = story.slug || toSlug(story.title);

  // Get latest chapter number with fallback
  const latestChapter = story.latest_chapter?.number || "unknown";

  // Get genres array safely
  const genres = story.genres
    ? story.genres.map((g) => g?.name).filter(Boolean)
    : story.category?.name
      ? [story.category.name]
      : ["Không rõ"];

  // Check boolean fields with fallbacks
  const isComplete = story.is_complete || story.status === "completed";
  const isHot = story.is_hot || false;
  const isNew = story.is_new || false;

  return (
    <div className="flex items-center py-3">
      {/* Title Column - Mobile: 8/12, Desktop: 5/12 */}
      <div className="w-8/12 md:w-5/12 lg:w-5/12">
        <div className="flex items-center space-x-2">
          <span className="dark:text[#dadada] text-[#4E4E4E] text-xs">
            <i className="glyphicon glyphicon-chevron-right"></i>
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-1 mt-1 truncate mr-2">
              <h3 className="text-sm font-medium dark:text[#dadada] text-[#4E4E4E] hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                <Link
                  to={`/novel/${slug}/${story.id}`}
                  title={story.title}
                  className="block truncate"
                >
                  {story.title}
                </Link>
              </h3>

              {isComplete && (
                <span className="inline-block px-1 py-0.5 text-xs border border-[#86AD86] text-[#86AD86] align-bottom ml-1">
                  Full
                </span>
              )}
              {isHot && (
                <span className="inline-block px-1 py-0.5 text-xs border border-[#FD8383] text-[#FD8383] align-bottom ml-1 ">
                  Hot
                </span>
              )}
              {isNew && (
                <span className="inline-block px-1 py-0.5 text-xs border border-[#8EB3FD] text-[#8EB3FD] align-bottom ml-1 ">
                  New
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Genres Column - Hidden on mobile */}
      <div className="hidden md:block md:w-3/12 lg:w-3/12">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {genres.map((genreName, index) =>
            genreName ? (
              <span key={genreName}>
                <Link
                  to={`/genre/${toSlug(genreName)}/1`}
                  title={genreName}
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {genreName}
                </Link>
                {index < genres.length - 1 && ", "}
              </span>
            ) : null
          )}
        </div>
      </div>

      {/* Chapter Column - Mobile: 4/12, Desktop: 2/12 */}
      <div className="w-4/12 md:w-2/12 lg:w-2/12">
        <Link
          to={`/detail/${slug}/${story.id}/chapter/${story.latest_chapter?.id || 0}`}
          title={`${story.title} - Chương ${latestChapter}`}
          className={`${theme == "light" ? "text-[#31708f]" : "text-[#A9CF54]"} "text-sm hover:underline"`}
        >
          <span className="hidden sm:inline">Chương </span>
          <span className="sm:hidden">Ch. </span>
          {latestChapter}
        </Link>
      </div>

      {/* Time Column - Hidden on mobile */}
      <div className="hidden md:block md:w-2/12 lg:w-2/12">
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {formatTimeAgo(story.updated_at)}
        </span>
      </div>
    </div>
  );
};

export default StoryRowItem;
