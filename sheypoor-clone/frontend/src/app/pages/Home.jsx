import { useEffect, useState } from 'react';
import { adsAPI } from '../../lib/api';
import AdCard from '../../components/AdCard';
import Header from '../../components/Header';

export default function Home() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories] = useState([
    { name: 'وسایل نقلیه', icon: '🚗', slug: 'vehicles' },
    { name: 'املاک', icon: '🏠', slug: 'real-estate' },
    { name: 'کالای دیجیتال', icon: '📱', slug: 'electronics' },
    { name: 'خانه و آشپزخانه', icon: '🏡', slug: 'home' },
    { name: 'خدمات', icon: '🔧', slug: 'services' },
    { name: 'استخدام و کاریابی', icon: '💼', slug: 'jobs' },
    { name: 'سرگرمی و اوقات فراغت', icon: '🎮', slug: 'entertainment' },
    { name: 'لوازم شخصی', icon: '👕', slug: 'personal' },
  ]);

  useEffect(() => {
    loadAds();
  }, []);

  const loadAds = async () => {
    try {
      setLoading(true);
      const response = await adsAPI.getAll({ limit: 20 });
      setAds(response.data.data);
    } catch (error) {
      console.error('Failed to load ads:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sheypoor-gray">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Categories */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-gray-900 mb-6">دسته‌بندی‌ها</h2>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-4">
            {categories.map((category) => (
              <a
                key={category.slug}
                href={`/category/${category.slug}`}
                className="flex flex-col items-center p-4 bg-white rounded-xl hover:shadow-md transition-shadow cursor-pointer"
              >
                <span className="text-3xl mb-2">{category.icon}</span>
                <span className="text-xs text-center text-gray-700">{category.name}</span>
              </a>
            ))}
          </div>
        </section>

        {/* Latest Ads */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">آگهی‌های اخیر</h2>
            <a href="/ads" className="text-sheypoor-blue text-sm font-medium hover:underline">
              مشاهده همه
            </a>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-gray-200" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                    <div className="flex justify-between">
                      <div className="h-3 bg-gray-200 rounded w-1/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : ads.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {ads.map((ad) => (
                <AdCard key={ad._id} ad={ad} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">آگهی‌ای یافت نشد</p>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-sm text-gray-600">
            <p>© ۱۴۰۳ نیازمندی‌ها - تمامی حقوق محفوظ است.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
