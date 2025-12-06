import React from "react";
import StoryRowItem from "./StoryRowItem";
import type { StoryResponseListing } from "../types/api";

interface StoryRowListProps {
  stories: StoryResponseListing[];
  showHeader?: boolean;
}

const StoryRowList: React.FC<StoryRowListProps> = ({
  stories,
  showHeader = false,
}) => {
  return (
    <div className=" ">
      {showHeader && (
        <div className="hidden md:flex items-center py-3 px-4  text-sm font-medium dark:text[#dadada] text-[#4E4E4E]">
          <div className="w-5/12 lg:w-5/12">Tên Truyện</div>
          <div className="w-3/12 lg:w-3/12">Thể Loại</div>
          <div className="w-2/12 lg:w-2/12">Chương Mới</div>
          <div className="w-2/12 lg:w-2/12">Cập Nhật</div>
        </div>
      )}

      {/* Mobile Header */}
      {showHeader && (
        <div className="flex md:hidden items-center py-3 px-4  text-sm font-medium dark:text[#dadada] text-[#4E4E4E]">
          <div className="w-8/12">Tên Truyện</div>
          <div className="w-4/12">Chương Mới</div>
        </div>
      )}

      <div className="divide-y divide-gray-200 dark:divide-gray-700 divide-dashed">
        {stories.map((story) => (
          <div key={story.id}>
            <StoryRowItem story={story} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoryRowList;
