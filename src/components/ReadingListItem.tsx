import React from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";
import type { ReadingHistoryItem } from "../hooks/useReadingHistory";

interface ReadingListItemProps {
  story: ReadingHistoryItem;
}

const ReadingListItem: React.FC<ReadingListItemProps> = ({ story }) => {
  const { theme } = useTheme();

  // Format last read time
  const formatLastRead = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    );

    if (diffInHours < 1) return "Vừa xong";
    if (diffInHours < 24) return `${diffInHours} giờ trước`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} ngày trước`;
    return date.toLocaleDateString("vi-VN");
  };

  return (
    <div className="flex items-center py-3 border-b border-dashed transition-colors">
      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Title */}
        <div className="flex items-center space-x-2 mb-1">
          <i className="glyphicon glyphicon-chevron-right text-gray-400 text-xs"></i>
          <h3 className="text-sm font-medium dark:text-[#dadada] text-[#4E4E4E] hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            <Link to={story.url} title={story.title} className="truncate block">
              {story.title}
            </Link>
          </h3>
        </div>

        {/* Reading info */}
        <div className="flex items-center justify-between text-xs">
          <Link
            to={story.currentChapterUrl}
            className={`font-medium ${theme === "light" ? "text-[#31708f]" : "text-[#A9CF54]"} hover:text-blue-600 dark:hover:text-blue-400`}
          >
            Đọc tiếp C{story.currentChapter}
            {story.chapterTitle && `: ${story.chapterTitle}`}
          </Link>

          <span className="text-gray-500 dark:text-gray-400 ml-2">
            {formatLastRead(story.lastReadAt)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ReadingListItem;
