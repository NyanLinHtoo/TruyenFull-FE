import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import useDocumentTitle from "../hooks/useDocumentTitle";

const NotFound = () => {
  useDocumentTitle("Page Not Found");

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        {/* 404 Icon */}
        <div className="mb-8">
          <Icon
            icon="mdi:file-search-outline"
            className="h-32 w-32 text-gray-300 dark:text-gray-600 mx-auto mb-4"
          />
          <h1 className="text-6xl font-bold text-gray-400 dark:text-gray-500 mb-2">
            404
          </h1>
        </div>

        {/* Error Message */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Trang không tồn tại
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-2">
            Xin lỗi, chúng tôi không thể tìm thấy trang bạn đang tìm kiếm.
          </p>
          <p className="text-gray-500 dark:text-gray-400">
            Trang có thể đã bị xóa, di chuyển hoặc URL không chính xác.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <Icon icon="mdi:home" className="h-5 w-5 mr-2" />
            Về trang chủ
          </Link>

          <Link
            to="/stories"
            className="inline-flex items-center px-6 py-3 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors font-medium"
          >
            <Icon icon="mdi:book-outline" className="h-5 w-5 mr-2" />
            Xem danh sách truyện
          </Link>
        </div>

        {/* Suggestions */}
        <div className="mt-12 p-6 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Bạn có thể thử:
          </h3>
          <ul className="text-left text-gray-600 dark:text-gray-300 space-y-2">
            <li className="flex items-center">
              <Icon icon="mdi:check" className="h-4 w-4 text-green-500 mr-2" />
              Kiểm tra lại URL
            </li>
            <li className="flex items-center">
              <Icon icon="mdi:check" className="h-4 w-4 text-green-500 mr-2" />
              Sử dụng menu điều hướng
            </li>
            <li className="flex items-center">
              <Icon icon="mdi:check" className="h-4 w-4 text-green-500 mr-2" />
              Tìm kiếm truyện yêu thích
            </li>
            <li className="flex items-center">
              <Icon icon="mdi:check" className="h-4 w-4 text-green-500 mr-2" />
              Khám phá các thể loại truyện
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
