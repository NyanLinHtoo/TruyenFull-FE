import HeaderAdsCard from "../components/HeaderAdsCard";
import HomeNovelHotComponent from "../components/HomeNovelHotList";
import NewStoryUpdate from "../components/HomeNewStoryUpdate";
import ReadingList from "../components/ReadingListSide";
import StoryGenreSide from "../components/StoryGenreSide";
import useDocumentTitle from "../hooks/useDocumentTitle";
import HomeCompleteNovelList from "../components/HomeCompleteNovelList";
import { useEffect } from "react";
import { apiClient } from "../api";

const HomePage = () => {
  useDocumentTitle("Home");
  useEffect(() => {
    // apiClient.clearAuthToken();
    const match = document.cookie.match(new RegExp('(^| )token=([^;]+)'));
    if (match) {
      apiClient.setAuthToken(decodeURIComponent(match[2]));
    }
  }, []);

  return (
    <div className="space-y-8">
      {/* Advertisement Banner */}
      <HeaderAdsCard/>
      
   
      {/* Hot Stories Section */}
      <HomeNovelHotComponent />

      {/* Additional Sections can be added here */}
     <div className="grid grid-cols-12 gap-2">
      <div className="col-span-12 md:col-span-8">
        <NewStoryUpdate />
      </div>

      <div className="col-span-4 hidden md:block">
         {/* Sidebar Area */}
         <div className="mb-3">
           <ReadingList />
         </div>
         <div className="">
           <StoryGenreSide/>
          </div>
       </div>
      </div>
      <div className="ads-2">
        <img 
          src="/ads_2.png" 
          alt="Advertisement" 
          className="w-full h-auto max-h-32 md:max-h-48 object-cover" 
        />
      </div>
      {/* Completed Stories Section */}
     <HomeCompleteNovelList />
    </div>
  );
};

export default HomePage;
