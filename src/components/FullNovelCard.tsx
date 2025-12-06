import { Link } from 'react-router-dom';
import { toSlug } from '../utils/slug-helper';
import { useTheme } from '../contexts/ThemeContext';

export interface Novel {
    id: number;
    title: string;
    description?: string;
    coverImage: string;
    author?: string;
    slug?: string;
    totalChapters?: number;
    status?: string;
    is_complete?: boolean;
}

const FullNovelCard = ({ novel }: { novel: Novel }) => {
  const { theme } = useTheme();
  // Generate slug from title if not provided
  const slug = toSlug(novel.title);
  
  return (
    <Link
      to={`/novel/${slug}/${novel.id}`}
      className="block hover:scale-105 transition-transform duration-200 group"
      style={{ maxWidth: '164px' }}
    >
      <img 
        src={novel.coverImage} 
        alt={`${novel.title} cover`} 
        className="w-full h-auto object-cover group-hover:shadow-lg transition-shadow duration-200"
        style={{ maxWidth: '164px', maxHeight: '245px', aspectRatio: '2/3' }}
      />
     
      <h3 className="p-2 text-xs dark:text[#dadada] text-[#4E4E4E] truncate px-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" >
        {novel.title}
      </h3>
      
      <div className="flex w-full justify-center gap-2 px-2 py-1">
        <span className={`${theme == "light" ? "bg-[#2A5893]" : "dark-chapter-completed" } text-white text-xs px-2 py-0.5 rounded-md shadow-sm`}>
          {novel.status === 'completed' ? 'Full' : 'Ongoing'} {novel.totalChapters} chapters
        </span>
      </div>
    </Link>
  );
}

export default FullNovelCard;