import React from "react";
import HeaderTitle from "../components/HeaderTitle";
import type { CommentResponseListing } from "../types/api";
import { apiClient } from "../api";

interface UserCommentProps {
  userComment?: string | null;
  setUserComment: (comment: string) => void;
  postComment?: () => void;
  isPosting?: boolean;
  comments?: CommentResponseListing[];
  totalComments: number;
  fetchComments: (page: number, sortOrder: any) => void;
  commentCurrentPage: number;
  sortOrder?: string;
  changeSortOrder?: (order: "newest" | "oldest") => void;
  isLoading?: boolean;
}

const UserComment: React.FC<UserCommentProps> = ({
  userComment,
  setUserComment,
  postComment,
  isPosting,
  comments,
  totalComments,
  fetchComments,
  commentCurrentPage,
  sortOrder,
  changeSortOrder,
  isLoading,
}) => {
  const token = apiClient.getAuthToken();

  // Function to format the comment date
  const formatCommentDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "Vừa xong";
    if (diffInSeconds < 3600)
      return `${Math.floor(diffInSeconds / 60)} phút trước`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
    if (diffInSeconds < 2592000)
      return `${Math.floor(diffInSeconds / 86400)} ngày trước`;
    if (diffInSeconds < 31536000)
      return `${Math.floor(diffInSeconds / 2592000)} tháng trước`;
    return `${Math.floor(diffInSeconds / 31536000)} năm trước`;
  };
  return (
    <>
      {/* Label and custom underline */}
      <div className="flex flex-col mb-4">
        <HeaderTitle title="Bình luận truyện" />
      </div>

      {/* Comments count and sort select */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-gray-700 dark:text-gray-300 font-medium">
          {totalComments} bình luận
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-700 dark:text-gray-300">
            Sắp xếp theo
          </span>
          <select
            className="border bg-white dark:bg-[#111827]  rounded px-2 py-1 text-sm text-gray-700 dark:text-gray-200"
            value={sortOrder}
            onChange={(e) =>
              changeSortOrder?.(e.target.value as "newest" | "oldest")
            }
          >
            <option value="newest">Mới nhất</option>
            <option value="oldest">Cũ nhất</option>
          </select>
        </div>
      </div>

      {/* Comment input box */}
      {token && (
        <div className="flex items-start gap-3 p-3 mb-6 ">
          <img
            src="/default_profile.png"
            alt="profile"
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="flex-1 flex flex-col  rounded ">
            <textarea
              rows={3}
              className="w-full border border-gray-300 dark:border-gray-700 rounded p-2 resize-none bg-white dark:bg-black text-gray-900 dark:text-gray-100"
              placeholder="Viết bình luận..."
              value={userComment || ""}
              onChange={(e) => setUserComment(e.target.value)}
            />
            <div className="flex justify-end mt-2">
              <button
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                onClick={postComment}
                disabled={!userComment || !userComment.trim() || isPosting}
              >
                {isPosting ? "Đang gửi..." : "Đăng"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              Đang tải bình luận...
            </p>
          </div>
        ) : comments && comments.length > 0 ? (
          comments.map((c) => (
            <div key={c.id} className="flex items-start gap-3">
              <img
                src="/default_profile.png"
                alt="profile"
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="flex-1">
                <div className="bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2 mb-2">
                  <div className="font-semibold text-sm text-gray-900 dark:text-gray-100 mb-1">
                    User {c.user_id}
                  </div>
                  <div className="text-gray-900 dark:text-gray-100">
                    {c.content}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                  <button className="hover:underline">Thích</button>
                  <button className="hover:underline">Trả lời</button>
                  <span>{formatCommentDate(c.created_at)}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
          </div>
        )}
      </div>

      {/* Load more button */}
      {commentCurrentPage * 10 < totalComments && (
        <div className="flex justify-center mt-6">
          <button
            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors font-semibold"
            onClick={() => fetchComments(commentCurrentPage + 1, sortOrder)}
          >
            Tải thêm 10 bình luận
          </button>
        </div>
      )}
    </>
  );
};

export default UserComment;
