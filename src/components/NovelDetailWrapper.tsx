import { useLocation } from "react-router-dom";
import NovelDetailPage from "../pages/NovelDetailPage";

const NovelDetailWrapper = () => {
  const location = useLocation();
  return <NovelDetailPage key={location.pathname} />;
};

export default NovelDetailWrapper;
