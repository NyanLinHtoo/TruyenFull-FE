import { Link } from 'react-router-dom';
import fullLabelImage from '../assets/full-label.png';

export interface Novel {
    id: number;
    title: string;
    description: string;
    coverImage: string;
    author: string;
    slug?: string;
    is_complete?: boolean;
}

const NovelCard = ({ novel }: { novel: Novel }) => {
  // Generate slug from title if not provided
  const slug = novel.slug || novel.title.toLowerCase().replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '-');
  
  return (
    <Link 
      to={`/novel/${slug}/${novel.id}`}
      className="relative shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer group block"
    >
      <div className="relative overflow-hidden">
        <img 
          src={novel.coverImage} 
          alt={`${novel.title} cover`} 
          className="w-full h-32 md:h-40 lg:h-50 object-cover transition-transform duration-300 group-hover:scale-110"
        />
        
        <div className="absolute bottom-0 w-full py-1.5 block mt-0.5 text-center" style={{ backgroundColor: 'rgba(0,0,0,.6)' }}>
          <h3 className="text-xs md:text-sm lg:text-base px-2 line-clamp-4 md:line-clamp-2" style={{ color: '#f4f4f4', textShadow: '1px 2px 2px #000' }}>
            {novel.title}
          </h3>
        </div>
      </div>
      
      {/* Full/Complete Novel Ribbon - positioned outside overflow container */}
      {novel.is_complete && (
        <div className="absolute bottom-2 -left-3 z-10">
          <img 
            src={fullLabelImage} 
            alt="Truyện hoàn thành" 
            className="w-12 h-12 object-contain drop-shadow-md"
          />
        </div>
      )}
    </Link>
  );
}

export default NovelCard;