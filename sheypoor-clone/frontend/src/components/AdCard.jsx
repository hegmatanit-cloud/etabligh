import { Link } from 'react-router-dom';

export default function AdCard({ ad }) {
  const formatPrice = (price, priceType) => {
    if (priceType === 'free') return 'رایگان';
    if (priceType === 'negotiable') return 'توافقی';
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  const timeAgo = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) return 'همین الان';
    if (hours < 24) return `${hours} ساعت پیش`;
    const days = Math.floor(hours / 24);
    return `${days} روز پیش`;
  };

  return (
    <Link to={`/ads/${ad._id}`} className="ad-card group">
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        {ad.primaryImage ? (
          <img
            src={ad.primaryImage}
            alt={ad.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        
        {ad.isUrgent && (
          <span className="absolute top-2 right-2 bg-sheypoor-red text-white text-xs px-2 py-1 rounded">
            فوری
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-medium text-gray-900 mb-2 line-clamp-2 group-hover:text-sheypoor-blue transition-colors">
          {ad.title}
        </h3>

        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-900">
            {formatPrice(ad.price, ad.priceType)}
            {ad.priceType === 'fixed' && <span className="text-xs mr-1">تومان</span>}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
          <span>{timeAgo(ad.createdAt)}</span>
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {ad.location?.city || ad.location?.province}
          </span>
        </div>
      </div>
    </Link>
  );
}
