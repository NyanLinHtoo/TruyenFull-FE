import { Link } from "react-router-dom";

interface BreadCrumbItem {
  label: string;
  href?: string;
  isActive?: boolean;
}

interface BreadCrumbProps {
  items: BreadCrumbItem[];
}

const BreadCrumb = ({ items }: BreadCrumbProps) => {
  return (
    <nav className="flex items-center space-x-2 text-sm dark:text[#dadada] text-gray-600">
      {items.map((item, index) => (
        <div key={index} className="flex items-center space-x-2">
          {index > 0 && <span className="text-gray-400">/</span>}
          {item.href && !item.isActive ? (
            <Link
              to={item.href}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              {index === 0 && <i className="glyphicon glyphicon-home mr-1"></i>}
              {item.label}
            </Link>
          ) : (
            <span
              className={
                item.isActive
                  ? "dark:text[#dadada] text-gray-600 font-medium"
                  : ""
              }
            >
              {index === 0 && <i className="glyphicon glyphicon-home mr-1"></i>}
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
};

export default BreadCrumb;
