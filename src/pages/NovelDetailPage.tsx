import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import useDocumentTitle from "../hooks/useDocumentTitle";
import HeaderTitle from "../components/HeaderTitle";
import HeaderAdsCard from "../components/HeaderAdsCard";
import HotStoryTabSide from "../components/HotStoryTabSide";
import { useBreadcrumb } from "../contexts/BreadcrumbContext";
import { toSlug } from "../utils/slug-helper";
import { storyApi } from "../api/endpoints/stories";
import type {
  StoryResponseListing,
  CommentResponseListing,
  Chapter,
} from "../types/api";
import UserComment from "../components/UserComment";
import { apiClient } from "../api";

const NovelDetailPage = () => {
  const { slug, id } = useParams<{ slug: string; id: string }>();
  const { setBreadcrumbs } = useBreadcrumb();

  // State for API data
  const [novel, setNovel] = useState<StoryResponseListing | null>(null);
  const [sortOrder, setSortOrder] = useState<string>();
  const [isPosting, setIsPosting] = useState(false);
  const [comments, setComments] = useState<CommentResponseListing[]>([]);
  const [userComment, setUserComment] = useState<string | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [sameAuthorStories, setSameAuthorStories] = useState<
    StoryResponseListing[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [chaptersLoading, setChaptersLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [sameAuthorLoading, setSameAuthorLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalChapters, setTotalChapters] = useState(0);
  const [commentCurrentPage, setCommentCurrentPage] = useState(1);
  const [totalComments, setTotalComments] = useState(0);
  const limit = 50;

  // Fetch comments function
  const fetchComments = async (page: number, order: any = null) => {
    if (!id) return;

    try {
      setCommentsLoading(true);
      const orderDirection = order === "oldest" ? "asc" : "desc";
      console.log(
        "Fetching comments for story ID:",
        id,
        "Page:",
        page,
        "Sort Order",
        sortOrder,
        "Order:",
        orderDirection
      );
      const commentsResponse = await storyApi.getStoryComments(id, {
        page,
        limit: 10,
        order: orderDirection,
      });
      console.log("Comments:", commentsResponse.data);
      setCommentCurrentPage(page);
      if (commentsResponse?.data?.data) {
        if (page === 1) {
          setComments(commentsResponse.data.data);
        } else {
          setComments((prev) => [
            ...(prev || []),
            ...commentsResponse.data.data,
          ]);
        }
      } else {
        // setError('Failed to load comments');
        if (page == 1) {
          setComments([]);
        }
      }
      setTotalComments(commentsResponse.data?.total_count || 0);
    } catch (err) {
      setError("Error loading story details");
      console.error("Error fetching story detail:", err);
    } finally {
      setCommentsLoading(false);
    }
  };

  // Set dynamic title
  useDocumentTitle(novel?.title || "Novel Detail");

  // Set breadcrumbs when novel data is loaded
  useEffect(() => {
    if (novel) {
      setBreadcrumbs([
        { label: "Home", href: "/" },
        { label: novel.title, isActive: true },
      ]);
    }
  }, [setBreadcrumbs, novel]);

  // Fetch story details
  useEffect(() => {
    const fetchStoryDetail = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const response = await storyApi.getStoryDetail(id);
        if (response.success && response.data) {
          setNovel(response.data);
        } else {
          setError("Failed to load story details");
        }
      } catch (err) {
        setError("Error loading story details");
        console.error("Error fetching story detail:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStoryDetail();
    fetchComments(1, sortOrder);
  }, [id]);

  // Fetch chapters with pagination
  useEffect(() => {
    const fetchChapters = async () => {
      if (!id) return;

      try {
        setChaptersLoading(true);
        const response = await storyApi.getStoryChapters(
          id,
          currentPage,
          limit
        );
        if (response.success && response.data) {
          setChapters(response.data.data);
          setTotalPages(response.data.total_pages);
          setTotalChapters(response.data.total_count);
        } else {
          setError("Failed to load chapters");
        }
      } catch (err) {
        setError("Error loading chapters");
        console.error("Error fetching chapters:", err);
      } finally {
        setChaptersLoading(false);
      }
    };

    fetchChapters();
  }, [id, currentPage]);

  // Fetch stories by same author
  useEffect(() => {
    const fetchSameAuthorStories = async () => {
      if (!novel?.author || !novel.author.trim()) return;

      try {
        setSameAuthorLoading(true);
        // Use search API to find stories by the same author - temporarily disabled
        // const response = await storyApi.getStories({ author: novel.author.trim() });
        setSameAuthorStories([]); // Temporarily set empty array

        /*
        if (response.success && response.data?.data) {
          // Filter out current novel from the results and convert to StoryResponseListing format
          const filteredStories = response.data.data
            .filter(story => story.id !== novel.id)
            .map(story => ({
              ...story,
              category: undefined,
              total_chapters: 0,
              is_new: false,
              is_complete: story.status === 'completed',
              is_hot: false
            } as StoryResponseListing));
          setSameAuthorStories(filteredStories);
        } else {
          setSameAuthorStories([]);
        }
        */
      } catch (err) {
        console.error("Error fetching same author stories:", err);
        setSameAuthorStories([]);
      } finally {
        setSameAuthorLoading(false);
      }
    };

    fetchSameAuthorStories();
  }, [novel?.author, novel?.id]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const postComment = async () => {
    if (!id || !userComment || !userComment.trim() || isPosting) return;
    try {
      setIsPosting(true);
      // const user = localStorage.getItem('user');
      const user = apiClient.useAuth();
      let userId = "0"; // Default to guest user
      if (user) {
        userId = user?.id;
      }
      // const chapter_id = chapters.length > 0 ? chapters[0].id : 1; // Default to first chapter if no chapters exist
      const body = {
        story_id: Number(id),
        content: userComment.trim(),
        user_id: Number(userId),
        // chapter_id: chapter_id,
      };
      const response = await storyApi.postStoryComment(body);
      if (response) {
        setUserComment(""); // Clear textarea after post
        fetchComments(1, sortOrder);
        // setComments(prev => [...(prev || []), response.data]);
      } else {
        // setError('Failed to post comment');
      }
    } catch (err) {
      setError("Error posting comment");
      console.error("Error posting comment:", err);
    } finally {
      setIsPosting(false);
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "ongoing":
        return "Đang ra";
      case "completed":
        return "Hoàn thành";
      case "hiatus":
        return "Tạm dừng";
      default:
        return "Không rõ";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ongoing":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "completed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "hiatus":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  // Change sort order and reset to first page
  const changeSortOrder = (order: string) => {
    if (sortOrder === order) return; // No change needed
    setSortOrder(order);
    console.log("Changing sort order to:", order);
    setCommentCurrentPage(1);
    fetchComments(1, order); // Fetch comments with new sort order
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-64 bg-gray-300 dark:bg-gray-700 rounded-lg mb-6"></div>
          <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded mb-4"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
        </div>
      </div>
    );
  }

  if (error || !novel) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
          <h1 className="text-xl font-bold text-red-800 dark:text-red-200 mb-2">
            Lỗi
          </h1>
          <p className="text-red-600 dark:text-red-300">
            {error || "Không tìm thấy thông tin truyện."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <HeaderAdsCard />

      <div className="grid grid-cols-12 gap-2">
        <div className="col-span-12 md:col-span-8 content">
          <HeaderTitle title="THÔNG TIN TRUYỆN" />
          <div className="  overflow-hidden">
            <div
              className="py-2
            "
            >
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Cover Image */}
                <div className="flex-shrink-0">
                  <img
                    src={novel.cover_image || "/no_found.png"}
                    alt={novel.title}
                    className="w-48 h-64 object-cover shadow-md mx-auto lg:mx-0"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/no_found.png";
                    }}
                  />
                </div>

                {/* Novel Info */}
                <div className="flex-1 space-y-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                      {novel.title}
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-400">
                      Tác giả:{" "}
                      <span className="font-medium">
                        {novel.author || "Không rõ"}
                      </span>
                    </p>
                  </div>

                  {/* Status and Stats */}
                  <div className="flex flex-wrap items-center gap-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(novel.status)}`}
                    >
                      {getStatusText(novel.status)}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">
                      {novel.views.toLocaleString()} lượt xem
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">
                      {novel.likes.toLocaleString()} yêu thích
                    </span>
                  </div>

                  {/* Genres */}
                  {novel.genres && novel.genres.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {novel.genres.map((genre) => (
                        <Link
                          key={genre.id}
                          to={`/genre/${toSlug(genre.name)}/${genre.id}`}
                          className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
                        >
                          {genre.name}
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Description */}
                  <div className="prose dark:prose-invert max-w-none">
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                      {novel.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex font-bold ml-2">Giới thiệu việc làm hấp dẫn</div>
          <div className="flex space-x-2 overflow-x-auto">
            <div className="flex-none w-[274px]">
              <a
                href="https://timviec.com.vn/?utm_source=truyenfull.vision&amp;utm_campaign=1305_incode&amp;utm_medium=carousel"
                target="_blank"
                rel="nofollow noopener noreferrer"
              >
                <div className="bg-white rounded shadow-md hover:shadow-lg transition p-2">
                  <img
                    src="https://iads.staticscdn.net/ads/2021/09/30/images/400x300-YO6oPZnS1Xv8MrUkX8tP36mxNjPuUILnryloib4j.jpg"
                    alt="Tìm việc"
                    className="w-full h-auto rounded"
                  />
                  <div className="text-center font-semibold text-sm mt-2 text-gray-800">
                    Tìm việc làm mọi lúc mọi nơi
                  </div>
                </div>
              </a>
            </div>

            <div className="flex-none w-[274px]">
              <a
                href="https://cv.timviec.com.vn/?utm_source=truyenfull.vision&amp;utm_campaign=1305_incode&amp;utm_medium=carousel"
                target="_blank"
                rel="nofollow noopener noreferrer"
              >
                <div className="bg-white rounded shadow-md hover:shadow-lg transition p-2">
                  <img
                    src="https://iads.staticscdn.net/ads/2021/09/30/images/400x300-ELDs6LcmMAUIIlJE7mfCE8e1CfYOnkEVfoIRkSCl.jpg"
                    alt="CV"
                    className="w-full h-auto rounded"
                  />
                  <div className="text-center font-semibold text-sm mt-2 text-gray-800">
                    Tạo CV xin việc chỉ trong 2 phút !
                  </div>
                </div>
              </a>
            </div>

            <div className="flex-none w-[274px]">
              <a
                href="https://timviec.com.vn/viec-lam-tai-ha-noi-1581130?utm_source=truyenfull.vision&amp;utm_campaign=1305_incode&amp;utm_medium=carousel"
                target="_blank"
                rel="nofollow noopener noreferrer"
              >
                <div className="bg-white rounded shadow-md hover:shadow-lg transition p-2">
                  <img
                    src="https://iads.staticscdn.net/ads/2021/09/30/images/400x300-gcAzpzTXBcwTD7Ol6q9BRgx3SjKfHMjsrqNTIpt3.jpg"
                    alt="Việc làm Hà Nội"
                    className="w-full h-auto rounded"
                  />
                  <div className="text-center font-semibold text-sm mt-2 text-gray-800">
                    Tìm việc làm nhanh tại Hà Nội
                  </div>
                </div>
              </a>
            </div>
          </div>

          {/* Chapters Section */}
          <div className="chapter">
            <HeaderTitle
              title={`Danh sách chương (${totalChapters.toLocaleString()} chương)`}
            />

            {chaptersLoading ? (
              <div className="space-y-2 p-4">
                {Array.from({ length: 10 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-8 bg-gray-300 dark:bg-gray-700 rounded animate-pulse"
                  ></div>
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full px-2 sm:px-4">
                  {chapters.map((chapter) => (
                    <div
                      key={chapter.id}
                      className="md:border-b border-gray-200 dark:border-gray-700 pb-2 min-w-0"
                    >
                      <Link
                        to={`/detail/${slug}/${id}/chapter/${chapter.id}`}
                        title={chapter.title}
                        className="flex items-center text-black dark:text-white  hover:text-blue-800 dark:hover:text-blue-300 transition-colors min-w-0"
                      >
                        <i className="glyphicon glyphicon-certificate mr-2"></i>
                        <span className="hidden sm:inline truncate min-w-0">
                          {chapter.title}
                        </span>
                        <span className="inline sm:hidden">
                          Ch. {chapter.number}
                        </span>
                      </Link>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 hidden sm:inline">
                        {chapter.views.toLocaleString()} lượt xem •{" "}
                        {new Date(chapter.created_at).toLocaleDateString(
                          "vi-VN"
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-2 p-4">
                    {currentPage > 1 && (
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        className="px-3 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                      >
                        Trước
                      </button>
                    )}

                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const page = i + Math.max(1, currentPage - 2);
                      if (page > totalPages) return null;

                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`px-3 py-2 rounded transition-colors ${
                            page === currentPage
                              ? "bg-blue-600 text-white"
                              : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                          }`}
                        >
                          {page}
                        </button>
                      );
                    })}

                    {currentPage < totalPages && (
                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        className="px-3 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                      >
                        Sau
                      </button>
                    )}

                    <span className="text-sm text-gray-600 dark:text-gray-400 ml-4">
                      Trang {currentPage} / {totalPages}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Comments Section */}
          <div className="mt-8">
            <UserComment
              userComment={userComment}
              setUserComment={setUserComment}
              postComment={postComment}
              isPosting={isPosting}
              comments={comments}
              totalComments={totalComments}
              fetchComments={fetchComments}
              commentCurrentPage={commentCurrentPage}
              sortOrder={sortOrder}
              changeSortOrder={changeSortOrder}
              isLoading={commentsLoading}
            />
          </div>
        </div>

        <div className="col-span-4 sidebar hidden md:block">
          <div className="bg-gray-200 dark:bg-gray-800 shadow-sm p-6">
            <h3 className="mb-4 text-gray-900 dark:text-white">
              TRUYỆN CÙNG TÁC GIẢ
            </h3>
            <div className="flex flex-col gap-4">
              {sameAuthorLoading ? (
                // Loading skeleton
                Array.from({ length: 4 }, (_, index) => (
                  <div key={`loading-${index}`} className="animate-pulse">
                    <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4"></div>
                  </div>
                ))
              ) : sameAuthorStories.length > 0 ? (
                // Render same author stories
                sameAuthorStories.slice(0, 5).map((story) => (
                  <Link
                    key={story.id}
                    to={`/novel/${toSlug(story.title)}/${story.id}`}
                    className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    <i className="glyphicon glyphicon-chevron-right"></i>
                    <span className="line-clamp-2">{story.title}</span>
                  </Link>
                ))
              ) : (
                // No stories found
                <div className="text-gray-500 dark:text-gray-400 italic">
                  Không tìm thấy truyện khác của tác giả này
                </div>
              )}
            </div>
          </div>
          <HotStoryTabSide />
        </div>
      </div>
    </div>
  );
};

export default NovelDetailPage;
