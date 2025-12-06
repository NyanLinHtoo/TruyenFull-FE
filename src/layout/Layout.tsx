import { Outlet, useLocation } from "react-router-dom";
import HeaderMenu from "../components/HeaderMenu";
import FooterMenu from "../components/FooterMenu";
import BreadCrumb from "../components/BreadCrumb";
import { useBreadcrumb } from "../contexts/BreadcrumbContext";

const Layout = () => {
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const { breadcrumbs } = useBreadcrumb();

  return (
    <div className="min-h-screen w-full transition-colors duration-200">
      <HeaderMenu />

      <div className=" dark:text-[#dadada]  text-black mx-auto px-6 shadow-lg py-2 text-left">
        {isHomePage ? (
          <div className="container mx-auto px-6">
            Đọc truyện online, đọc truyện chữ, truyện full, truyện hay. Tổng hợp
            đầy đủ và cập nhật liên tục.
          </div>
        ) : (
          <div className="container mx-auto px-6">
            {breadcrumbs.length > 0 && <BreadCrumb items={breadcrumbs} />}
          </div>
        )}
      </div>

      <main className="container mx-auto px-6 py-6">
        <Outlet />
      </main>

      <FooterMenu />
    </div>
  );
};

export default Layout;
