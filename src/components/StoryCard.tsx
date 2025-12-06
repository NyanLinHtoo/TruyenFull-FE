import React from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import type { Story } from "../types/api";

interface StoryCardProps {
  story: Story;
  onClick?: () => void;
}

const StoryCard: React.FC<StoryCardProps> = ({ story, onClick }) => {
  // Generate slug from title if not provided
  const slug =
    story.slug ||
    story.title
      .toLowerCase()
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .replace(/\s+/g, "-");

  const handleClick = (e: React.MouseEvent) => {
    if (onClick) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <Link
      to={`/novel/${slug}/${story.id}`}
      onClick={handleClick}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden cursor-pointer group block"
    >
      {/* Cover Image */}
      <div className="relative h-48 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-gray-700 dark:to-gray-600">
        {story.cover_image ? (
          <img
            src={story.cover_image}
            alt={story.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <Icon
              icon="mdi:book-open-page-variant"
              className="h-16 w-16 text-gray-400"
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {story.title}
        </h3>

        <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
          By {story.author || "Unknown Author"}
        </p>

        {story.description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3 mb-3">
            {story.description}
          </p>
        )}

        {/* Meta Info */}
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center space-x-3">
            {story.views && (
              <span className="flex items-center">
                <Icon icon="mdi:eye" className="h-3 w-3 mr-1" />
                {story.views.toLocaleString()}
              </span>
            )}

            {story.chapters && story.chapters.length > 0 && (
              <span className="flex items-center">
                <Icon icon="mdi:book-outline" className="h-3 w-3 mr-1" />
                {story.chapters.length} chapters
              </span>
            )}
          </div>

          <span>{story.status}</span>
        </div>

        {/* Genres */}
        {story.genres && story.genres.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {story.genres.slice(0, 3).map((genre) => (
              <Link
                key={genre.id}
                to={`/genre/${genre.name.toLowerCase().replace(/\s+/g, "-")}/${genre.id}`}
                onClick={(e) => e.stopPropagation()}
                className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs rounded-full hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
              >
                {genre.name}
              </Link>
            ))}
            {story.genres.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-full">
                +{story.genres.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
};

export default StoryCard;
