import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FlagIcon, ChatBubbleLeftIcon } from "@heroicons/react/24/solid";
import HeaderAdsCard from "../components/HeaderAdsCard";
import { useBreadcrumb } from "../contexts/BreadcrumbContext";
import { storyApi } from "../api/endpoints/stories";
import type {
  ChapterDetailResponse,
  StoryResponseListing,
  Chapter,
  CommentResponseListing,
} from "../types/api";
import { toSlug } from "../utils/slug-helper";
import UserComment from "../components/UserComment";
import { useReadingHistory } from "../hooks/useReadingHistory";
import { apiClient } from "../api";

const NovelChapterDetailPage = () => {
  const { slug, id, chapterId } = useParams<{
    slug: string;
    id: string;
    chapterId: string;
  }>();
  const { setBreadcrumbs } = useBreadcrumb();

  // Add this state at the top of your component
  const [showCommentSection, setShowCommentSection] = useState(false);
  const [userComment, setUserComment] = useState<string | null>(null);
  const [comments, setComments] = useState<CommentResponseListing[]>([]);
  const [isPosting, setIsPosting] = useState(false);
  const [sortOrder, setSortOrder] = useState<string>("newest");
  const [commentCurrentPage, setCommentCurrentPage] = useState(1);
  const [totalComments, setTotalComments] = useState(0);
  const [showChapterSelect, setShowChapterSelect] = useState(false);
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(
    null
  );

  const { addToHistory } = useReadingHistory();

  // State for API data
  const [chapter, setChapter] = useState<ChapterDetailResponse>();
  const [chapterList, setChapterList] = useState<Chapter[]>([]);
  const [story, setStory] = useState<StoryResponseListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  // Fetch comments function
  const fetchComments = async (page: number, order: any = null) => {
    if (!chapterId) return;

    try {
      console.log(
        "Starting to fetch comments for chapter:",
        chapterId,
        "page:",
        page
      );
      setCommentsLoading(true);
      const orderDirection = order === 'oldest' ? 'asc' : 'desc';
      console.log(`sortOrder: ${order}` + `, orderDirection: ${orderDirection}`);
      const commentsResponse = await storyApi.getChapterComments(chapterId, { page, limit: 10, order: orderDirection });
      setCommentCurrentPage(page);
      if (commentsResponse?.data?.data) {
        console.log("Setting comments:", commentsResponse.data.data);
        if (page === 1) {
          setComments(commentsResponse.data.data);
        } else {
          setComments((prev) => [...(prev || []), ...commentsResponse.data.data]);
        }
      } else {
        console.log('No comments data or failed response');
        if (page == 1) {
          setComments([])
        }
        // setError('Failed to load comments');
      }
      setTotalComments(commentsResponse.data?.total_pages || 0);
    } catch (err) {
      // setError('Error loading story details');
      console.error("Error fetching comments:", err);
    } finally {
      setCommentsLoading(false);
    }
  };

  // Fetch chapter details and story info
  useEffect(() => {
    const fetchData = async () => {
      if (!id || !chapterId) return;

      try {
        setLoading(true);

        // Fetch both chapter detail and story detail
        const [chapterResponse, storyResponse] = await Promise.all([
          storyApi.getChapterDetail(id, chapterId),
          storyApi.getStoryDetail(id),
        ]);

        if (chapterResponse.success && chapterResponse.data) {
          setChapter(chapterResponse.data);
        } else {
          setError("Failed to load chapter details");
        }

        if (storyResponse.success && storyResponse.data) {
          setStory(storyResponse.data);
        }
      } catch (err) {
        // setError('Error loading chapter details');
        console.error("Error fetching chapter detail:", err);
      } finally {
        setLoading(false);
        fetchChapters();
      }
    };

    fetchData();
    setShowCommentSection(false);
    setSelectedChapterId(Number(chapterId));
    // Don't fetch comments immediately, let user click the comment button first
  }, [chapterId]);

  const fetchChapters = async () => {
    if (!id) return;

    let data: any = [];
    try {
      let response = await storyApi.getStoryChapters(id, 1, 10);
      if (response.success && response.data) {
        if (response.data.data && response.data.total_count > 10) {
          response = await storyApi.getStoryChapters(
            id,
            1,
            response.data.total_count
          );
          if (response.success && response.data) {
            data = response.data.data || [];
          }
        }
      } else {
        setError("Failed to load chapters");
      }
      setChapterList(data);
    } catch (err) {
      setError("Error loading chapters");
      console.error("Error fetching chapters:", err);
    } finally {
      setLoading(false);
    }
  };

  // Change sort order and reset to first page
  const changeSortOrder = (order: string) => {
    if (sortOrder === order) return; // No change needed
    setSortOrder(order);
    setCommentCurrentPage(1);
    fetchComments(1, order); // Fetch comments with new sort order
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

      const body = {
        story_id: Number(id),
        content: userComment.trim(),
        user_id: Number(userId),
        chapter_id: Number(chapterId),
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

  // Set breadcrumbs when data is loaded
  useEffect(() => {
    if (story && chapter) {
      const storySlug = slug || toSlug(story.title);
      setBreadcrumbs([
        { label: "Home", href: "/" },
        {
          label: story.title,
          href: `/novel/${storySlug}/${id}`,
        },
        {
          label: `Chương ${chapter.number}`,
          isActive: true,
        },
      ]);
    }
  }, [setBreadcrumbs, story, chapter, slug, id]);

  // Add to reading history when chapter is loaded
  useEffect(() => {
    if (story && chapter && id && chapterId) {
      const storySlug = slug || toSlug(story.title);
      addToHistory({
        id: `${id}-${chapterId}`,
        storyId: id,
        title: story.title,
        slug: storySlug,
        currentChapter: chapter.number,
        currentChapterId: chapterId,
        chapterTitle: chapter.title,
        url: `/novel/${storySlug}/${id}`,
        currentChapterUrl: `/detail/${storySlug}/${id}/chapter/${chapterId}`,
      });
    }
  }, [story, chapter, id, chapterId, slug, addToHistory]);

  const handleChapterChange = useCallback(
    (chId: number) => {
      if (!story || !id) return;
      const storySlug = slug || toSlug(story.title);
      // Navigate to the selected chapter using react-router
      navigate(`/detail/${storySlug}/${id}/chapter/${chId}`);
      setShowChapterSelect(false);
    },
    [story, id, slug, navigate]
  );

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <HeaderAdsCard />
        <div className="flex flex-col w-full justify-center items-center mt-3 mb-5">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded mb-4 w-96"></div>
            <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded mb-4 w-64"></div>
            <div className="h-12 bg-gray-300 dark:bg-gray-700 rounded mb-4 w-80"></div>
            <div className="h-40 bg-gray-300 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !chapter || !story) {
    return (
      <div className="container mx-auto px-4 py-8">
        <HeaderAdsCard />
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
          <h1 className="text-xl font-bold text-red-800 dark:text-red-200 mb-2">
            Lỗi
          </h1>
          <p className="text-red-600 dark:text-red-300">
            {error || "Không tìm thấy thông tin chương."}
          </p>
        </div>
      </div>
    );
  }

  const storySlug = slug || toSlug(story.title);
  return (
    <div className="container mx-auto px-4 py-8">
      <HeaderAdsCard />
      <div className="flex flex-col w-full justify-center items-center mt-3 mb-5">
        <h2 className="uppercase font-bold text-2xl">{story.title}</h2>
        <h3 className="mb-3">{chapter.title}</h3>
        <hr className="chapter-start border-t-0" />

        <div className="chapter-nav w-full mb-6 mt-2" id="chapter-nav-top">
          {/* Navigation buttons */}
          <div className="flex justify-center items-center gap-2">
            {chapter.previous_chapter ? (
              <Link
                to={`/detail/${storySlug}/${id}/chapter/${chapter.previous_chapter.id}`}
                className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors duration-200 touch-manipulation"
                title={chapter.previous_chapter.title}
                id="prev_chap"
              >
                <span className="glyphicon glyphicon-chevron-left mr-2"></span>
                <span className="hidden sm:inline">Chương {"\u00A0"}</span>trước
              </Link>
            ) : (
              <button
                disabled
                className="inline-flex items-center px-4 py-2 bg-gray-400 text-white rounded-md font-medium cursor-not-allowed"
                title="Không có chương trước"
              >
                <span className="glyphicon glyphicon-chevron-left mr-2"></span>
                <span className="hidden sm:inline">Chương {"\u00A0"}</span>trước
              </button>
            )}

            {!showChapterSelect ? (
              <button
                type="button"
                className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors duration-200 touch-manipulation"
                title="Danh sách chương"
                onClick={() => setShowChapterSelect(true)}
              >
                <span className="glyphicon glyphicon-list-alt"></span>
              </button>
            ) : (
              <select
                className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors duration-200 touch-manipulation"
                value={`${selectedChapterId}`}
                onChange={(e) => {
                  const chId = Number(e.target.value);
                  handleChapterChange(chId);
                }}
                onBlur={() => setShowChapterSelect(false)}
              >
                {chapterList.map((data, i) => (
                  <option key={data.id} value={data.id}>
                    Chương {data?.number || i + 1}
                  </option>
                ))}
              </select>
            )}

            {chapter.next_chapter ? (
              <Link
                to={`/detail/${storySlug}/${id}/chapter/${chapter.next_chapter.id}`}
                className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors duration-200 touch-manipulation"
                title={chapter.next_chapter.title}
                id="next_chap"
              >
                <span className="hidden sm:inline">Chương {"\u00A0"}</span>tiếp
                <span className="glyphicon glyphicon-chevron-right ml-2"></span>
              </Link>
            ) : (
              <button
                disabled
                className="inline-flex items-center px-4 py-2 bg-gray-400 text-white rounded-md font-medium cursor-not-allowed"
                title="Không có chương tiếp theo"
              >
                <span className="hidden sm:inline">Chương {"\u00A0"}</span>tiếp
                <span className="glyphicon glyphicon-chevron-right ml-2"></span>
              </button>
            )}
          </div>
        </div>

        <hr className="chapter-end border-t-0" />
      </div>
      <div className="content-chapter">
        <div
          dangerouslySetInnerHTML={{ __html: chapter.content }}
          className="prose prose-lg max-w-none text-gray-800 dark:text-gray-200"
        />
      </div>
      <div className="chapter-nav w-full mb-6 mt-2" id="chapter-nav-bottom">
        {/* Navigation buttons */}

        <div className="flex flex-col justify-center items-center gap-2">
          <hr className="chapter-end border-t-0 w-22" />
          <div className="flex justify-center items-center gap-2">
            {chapter.previous_chapter ? (
              <Link
                to={`/detail/${storySlug}/${id}/chapter/${chapter.previous_chapter.id}`}
                className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors duration-200 touch-manipulation"
                title={chapter.previous_chapter.title}
                id="prev_chap"
              >
                <span className="glyphicon glyphicon-chevron-left mr-2"></span>
                <span className="hidden sm:inline">Chương {"\u00A0"}</span>trước
              </Link>
            ) : (
              <button
                disabled
                className="inline-flex items-center px-4 py-2 bg-gray-400 text-white rounded-md font-medium cursor-not-allowed"
                title="Không có chương trước"
              >
                <span className="glyphicon glyphicon-chevron-left mr-2"></span>
                <span className="hidden sm:inline">Chương {"\u00A0"}</span>trước
              </button>
            )}

            {/* <Link
              to={`/novel/${storySlug}/${id}`}
              className="inline-flex items-center px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors duration-200 touch-manipulation"
              title="Danh sách chương"
            >
              <span className="glyphicon glyphicon-list-alt"></span>
            </Link> */}

            {!showChapterSelect ? (
              <button
                type="button"
                className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors duration-200 touch-manipulation"
                title="Danh sách chương"
                onClick={() => setShowChapterSelect(true)}
              >
                <span className="glyphicon glyphicon-list-alt"></span>
              </button>
            ) : (
              <select
                className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors duration-200 touch-manipulation"
                value={`${selectedChapterId}`}
                onChange={(e) => {
                  const chId = Number(e.target.value);
                  handleChapterChange(chId);
                }}
                onBlur={() => setShowChapterSelect(false)}
              >
                {chapterList.map((data, i) => (
                  <option key={data.id} value={data.id}>
                    Chương {data?.number || i + 1}
                  </option>
                ))}
              </select>
            )}

            {chapter.next_chapter ? (
              <Link
                to={`/detail/${storySlug}/${id}/chapter/${chapter.next_chapter.id}`}
                className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium transition-colors duration-200 touch-manipulation"
                title={chapter.next_chapter.title}
                id="next_chap"
              >
                <span className="hidden sm:inline">Chương {"\u00A0"}</span>tiếp
                <span className="glyphicon glyphicon-chevron-right ml-2"></span>
              </Link>
            ) : (
              <button
                disabled
                className="inline-flex items-center px-4 py-2 bg-gray-400 text-white rounded-md font-medium cursor-not-allowed"
                title="Không có chương tiếp theo"
              >
                <span className="hidden sm:inline">Chương {"\u00A0"}</span>tiếp
                <span className="glyphicon glyphicon-chevron-right ml-2"></span>
              </button>
            )}
          </div>
        </div>
      </div>
      <div
        className="chapter-nav w-full mb-6 mt-2 flex justify-center gap-3"
        id="chapter-comment"
      >
        <button
          type="button"
          className="inline-flex items-center gap-2 px-3 py-1 text-sm bg-yellow-400 hover:bg-yellow-500 text-white font-semibold rounded transition-colors"
          id="chapter_error"
          onClick={() => prompt("Vui lòng mô tả lỗi")}
        >
          <FlagIcon className="w-4 h-4" />
          Báo lỗi chương
        </button>

        <button
          type="button"
          className="inline-flex items-center gap-2 px-3 py-1 text-sm bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded transition-colors"
          id="chapter_comment"
          onClick={() => {
            const isOpening = !showCommentSection;
            setShowCommentSection(isOpening);
            // Fetch comments when opening the section for the first time
            if (isOpening) {
              console.log('Fetching comments for chapter:', chapterId);
              fetchComments(1, sortOrder);
            }
          }}
        >
          <ChatBubbleLeftIcon className="w-4 h-4" />
          Bình luận
        </button>
      </div>

      {showCommentSection && (
        <div className="w-full max-w-2xl mx-auto">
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
      )}
    </div>
  );
};

export default NovelChapterDetailPage;
