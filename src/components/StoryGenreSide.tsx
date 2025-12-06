import { useAppData } from "../hooks/useAppData";
import { toSlug } from "../utils/slug-helper";

const StoryGenreSide = () => {
  const appData = useAppData();

  // Ensure we have safe defaults
  const genres = Array.isArray(appData?.genres) ? appData.genres : [];
  const isLoading = appData?.isLoading || false;

  return (
    <div className="w-full">
      <div className="shadow-sm  border-[#D9E1E4] text-[%4E4E4E]">
        {/* Header */}
        <div className="px-4 py-3">
          <h2 className="text-[20px] h-10 leading-[40px] font-semibold ">
            THỂ LOẠI TRUYỆN
          </h2>
          <div className="w-full h-[2px] flex mt-1">
            <div className="w-1/2 bg-[#4E4E4E]"></div>
            <div className="w-1/2 bg-[#CCC]"></div>
          </div>
        </div>

        {/* Genre Links */}
        <div className="p-2 ">
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            </div>
          ) : !genres || !Array.isArray(genres) ? (
            <div className="text-center py-8 dark:text[#dadada] text-[#4E4E4E]">
              No genres available
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 ml-12 p-2 rounded">
              {genres.map((genre) => (
                <a
                  key={genre.id}
                  href={`/genre/${toSlug(genre.name)}/${genre.id}`}
                  className="dark:text[#dadada] text-[#4E4E4E] dark:hover:text-blue-300 hover:underline text-sm"
                  title={genre.description}
                >
                  {genre.name}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StoryGenreSide;
