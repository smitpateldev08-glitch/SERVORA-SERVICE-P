import React, { memo, useState, useEffect, useCallback } from 'react';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';

const Testimonials = memo(({ loading, reviews = [], limit = 6 }) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' }, [Autoplay({ delay: 3000 })]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState([]);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index) => emblaApi && emblaApi.scrollTo(index), [emblaApi]);

  const onSelect = useCallback((api) => {
    setSelectedIndex(api.selectedScrollSnap());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on('select', onSelect);
    onSelect(emblaApi);
  }, [emblaApi, onSelect]);

  const fallbackData = [
    { name: "Rahul Sharma", city: "Delhi", service: "Electrician", comment: "Bohot hi behtareen service thi, kaam time par complete ho gaya.", rating: 5, image: "" },
    { name: "Priya Verma", city: "Surat", service: "Deep Cleaning", comment: "Professional expert aur kaafi affordable prices. Recommended!", rating: 5, image: "" },
    { name: "Amit Patel", city: "Ahmedabad", service: "Plumbing", comment: "Service quality top-notch hai. Main dobara zaroor use karunga.", rating: 4, image: "" }
  ];

  if (loading) return <section className="py-20"><div className="max-w-7xl mx-auto px-4 text-center">Loading...</div></section>;

  const data = (reviews && reviews.length > 0) ? reviews : fallbackData;
  const displayedReviews = data.slice(0, limit);

  return (
    <section className="py-20 bg-white dark:bg-gray-950 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-16">
          What Our Customers Say
        </h2>

        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex -ml-8">
            {displayedReviews.map((rev, index) => (
              <div key={index} className="flex-[0_0_100%] md:flex-[0_0_33.33%] pl-8 min-w-0">
                <article className="p-8 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl h-full shadow-sm">
                  <div className="flex mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-5 h-5 ${i < (rev.rating || 5) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`} />
                    ))}
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mb-6 italic line-clamp-4">"{rev.comment || 'Great service!'}"</p>
                  
                  <div className="flex items-center">
                    {/* Updated Image logic with UI Avatars */}
                    <img 
                      src={rev.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(rev.name)}&background=random&size=128`}
                      alt={rev.name} 
                      className="w-12 h-12 rounded-full object-cover mr-4 border border-gray-200"
                    />
                    
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">{rev.name}</h4>
                      <p className="text-xs text-blue-600 font-medium uppercase tracking-wider">{rev.service}</p>
                      <p className="text-xs text-gray-500">{rev.city}</p>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>

        <button onClick={scrollPrev} className="absolute left-0 top-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 p-2 rounded-full shadow-lg hover:bg-gray-100 z-10">
          <ChevronLeft className="w-6 h-6 text-gray-800 dark:text-white" />
        </button>
        <button onClick={scrollNext} className="absolute right-0 top-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 p-2 rounded-full shadow-lg hover:bg-gray-100 z-10">
          <ChevronRight className="w-6 h-6 text-gray-800 dark:text-white" />
        </button>
      </div>
    </section>
  );
});

Testimonials.displayName = 'Testimonials';
export default Testimonials;