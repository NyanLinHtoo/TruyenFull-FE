import { useAppData } from "../hooks/useAppData";
import { Link } from "react-router-dom";
import { toSlug } from "../utils/slug-helper";

const Footer = () => {
  const { categories, isLoading } = useAppData();
  return (
    <footer className="bg-white dark:bg-black border-t border-gray-200 dark:border-gray-700 mt-5">
      <div className="container mx-auto px-6 py-8">
        {/* Contact Section */}
        <div className="text-center mb-6">
          <p className="text-gray-600 dark:text-white font-bold mb-[18px] mt-[10px] text-[16px] leading-[1.42857143]">
            Liên hệ:
            <a
              href="mailto:something@something.com"
              className="hover:underline ml-1"
            >
              contact@truyenfull.vision
            </a>
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="text-sm dark:text-[#dadada] text-[#4E4E4E]">
            <p>
              Full Stories - Read stories online, read text stories, good
              stories. The website always updates new stories of special genres
              such as fantasy stories, swordplay stories, or love stories in the
              fastest way. Supports all devices such as mobile phones and
              tablets.
            </p>
          </div>
          <div className="text-sm dark:text-[#dadada] text-[#4E4E4E]">
            <div className="flex flex-wrap items-start justify-start md:justify-start gap-2">
              {!isLoading &&
                categories.slice(0, 13).map((category) => (
                  <Link
                    key={category.id}
                    to={`/category/${toSlug(category.name)}/${category.id}`}
                    className="bg-gray-300 dark:bg-black p-1 border border-gray-300 dark:border-gray-500  hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                  >
                    {category.name}
                  </Link>
                ))}
            </div>
          </div>
        </div>

        {/* License Section */}
        <div className="text-left pt-4 dark:text-gray-300 text-sm">
          <div>
            Website hoạt động dưới Giấy phép truy cập mở Creative Commons
            Attribution 4.0 International License
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
