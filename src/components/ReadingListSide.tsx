import ReadingListItem from "./ReadingListItem";
import { useReadingHistory } from "../hooks/useReadingHistory";

const ReadingList = () => {
  const { readingHistory, removeFromHistory, clearHistory } =
    useReadingHistory();

  return (
    <div className="w-full">
      <div className="shadow-sm p-3">
        {/* Header */}
        <div className="px-4 py-3  border-b border-gray-200 dark:border-gray-600">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              TRUYỆN ĐANG ĐỌC
            </h2>
            {readingHistory.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-xs text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                title="Xóa tất cả lịch sử đọc"
              >
                Xóa tất cả
              </button>
            )}
          </div>
        </div>

        {/* Reading List Items */}
        <div className="divide-y divide-gray-200 dark:divide-gray-600">
          {readingHistory.length === 0 ? (
            <div className="px-4 py-6 text-center text-gray-500 dark:text-gray-400">
              <p className="text-sm">Chưa có truyện nào trong lịch sử đọc</p>
              <p className="text-xs mt-1">Đọc truyện để xem lịch sử tại đây</p>
            </div>
          ) : (
            readingHistory.map((story) => (
              <div key={story.id} className="relative group">
                <ReadingListItem story={story} />
                <button
                  onClick={() => removeFromHistory(story.storyId)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                  title="Xóa khỏi lịch sử đọc"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ReadingList;
