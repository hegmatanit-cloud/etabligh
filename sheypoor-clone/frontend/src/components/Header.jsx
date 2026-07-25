import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-bold text-sheypoor-blue">نیازمندی‌ها</span>
          </Link>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-2xl mx-8">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="جستجو در همه آگهی‌ها..."
                className="input-field pl-12"
              />
              <svg
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <Link
              to="/ads/new"
              className="btn-primary hidden sm:block"
            >
              ثبت آگهی رایگان
            </Link>
            
            <Link
              to="/login"
              className="text-gray-700 hover:text-sheypoor-blue font-medium"
            >
              ورود
            </Link>
          </div>
        </div>

        {/* Categories Navigation */}
        <nav className="hidden md:flex items-center gap-6 py-3 border-t border-gray-100">
          <Link to="/category/vehicles" className="text-gray-700 hover:text-sheypoor-blue text-sm font-medium">
            وسایل نقلیه
          </Link>
          <Link to="/category/real-estate" className="text-gray-700 hover:text-sheypoor-blue text-sm font-medium">
            املاک
          </Link>
          <Link to="/category/electronics" className="text-gray-700 hover:text-sheypoor-blue text-sm font-medium">
            کالای دیجیتال
          </Link>
          <Link to="/category/home" className="text-gray-700 hover:text-sheypoor-blue text-sm font-medium">
            خانه و آشپزخانه
          </Link>
          <Link to="/category/services" className="text-gray-700 hover:text-sheypoor-blue text-sm font-medium">
            خدمات
          </Link>
          <Link to="/category/jobs" className="text-gray-700 hover:text-sheypoor-blue text-sm font-medium">
            استخدام و کاریابی
          </Link>
        </nav>
      </div>
    </header>
  );
}
