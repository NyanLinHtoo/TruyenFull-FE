import React from "react";
import { Link } from "react-router-dom";
import { toSlug } from "../utils/slug-helper";
import { useTheme } from "../contexts/ThemeContext";
interface LastChapter {
  id: number;
  story_id: number;
  title: string;
  number: number;
}
interface NovelCardProps {
  id: string;
  title: string;
  coverUrl: string;
  author: string;
  latestChapter?: LastChapter;
  isHot?: boolean;
  isFull?: boolean;
  isNew?: boolean;
}

const CategoryListNovelCard: React.FC<NovelCardProps> = ({
  id,
  title,
  coverUrl,
  author,
  latestChapter,
  isHot,
  isFull,
}) => {
  const slug = toSlug(title);
  const { theme } = useTheme();
  return (
    <div
      className="flex flex-row gap-3 items-start justify-start p-3 sm:p-4 border-b-2 border-dashed border-gray-300 text-[#4E4E4E] dark:text-[#dadada] transition-colors"
      itemScope
      itemType="https://schema.org/Book"
    >
      <div className="w-20 h-28 sm:w-28 sm:h-20 flex-shrink-0">
        <img
          src={coverUrl}
          className="w-full h-full object-cover rounded shadow-sm"
          alt={title}
        />
      </div>
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 overflow-hidden">
            <Link
              to={`/novel/${slug}/${id}`}
              title={title}
              itemProp="url"
              className="block text-base sm:text-md truncate hover:underline font-semibold"
            >
              <i className="glyphicon glyphicon-book mr-1"></i>
              {title}
            </Link>
            {isFull && (
              <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium border border-green-800 text-green-800 bg-green-50 rounded whitespace-nowrap">
                Full
              </span>
            )}
            {isHot && (
              <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium border border-red-200 text-red-800 bg-red-50 rounded whitespace-nowrap">
                Hot
              </span>
            )}
          </div>
          <div className="truncate text-sm text-gray-500 dark:text-gray-300 mt-1">
            <i className="glyphicon glyphicon-pencil mr-1"></i>
            {author}
          </div>
        </div>
        <div
          className={`mt-2 text-right ${theme === "light" ? "text-[#31708f]" : "text-[#A9CF54]"} hover:underline`}
        >
          {latestChapter && (
            <Link
              to={`/detail/${slug}/${id}/chapter/${latestChapter.id}`}
              title={`${title} - Chapter ${latestChapter.title}`}
              className="flex justify-end items-center space-x-1"
            >
              <div className="text-sm">Chương</div>
              <div className="font-semibold text-sm">
                {latestChapter.number || 0}
              </div>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryListNovelCard;
