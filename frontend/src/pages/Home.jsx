import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

// Components
import Hero from "../components/Hero";
import Category from "../components/Category";
import HowItWorks from "../components/HowItWorks";
import WhyChooseUs from "../components/WhyChooseUs";
import ServiceCard from "../components/ServiceCard";
import FeaturedServices from "../components/FeaturedServices";
import TopProfessionals from "../components/TopProfessionals";
import Testimonials from "../components/Testimonials";
import Newsletter from "../components/Newsletter";
import ScrollToTop from "../components/ScrollToTop";
import EmptyState from "../components/EmptyState";
import FAQ from "../components/FAQ";
import OurTeam from "./OurTeam";

// Skeletons
import ServiceSkeleton from "../components/Skeletons/ServiceSkeleton";
import ProfessionalSkeleton from "../components/Skeletons/ProfessionalSkeleton";
import TestimonialSkeleton from "../components/Skeletons/TestimonialSkeleton";

// API
import { 
  fetchCategories, 
  fetchAllServices, 
  fetchTestimonials, 
  fetchTopProfessionals,
  fetchFeaturedServices // Make sure yeh function aapke api.js mein exported hai
} from "../services/api";

export default function Home() {
  const [services, setServices] = useState([]);
  const [featuredServices, setFeaturedServices] = useState([]); // New state
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [professionals, setProfessionals] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("");

  const fetchData = useCallback(async (signal, isInitial = false) => {
    if (isInitial) setLoading(true);
    else setIsRefreshing(true);

    try {
      // API Calls
      const promises = [
        fetchAllServices({
          category: category === "All" ? "" : category,
          page,
          search: searchTerm,
          city: selectedCity,
        }, signal),
        fetchFeaturedServices(signal) // Featured services call
      ];

      if (isInitial) {
        promises.push(fetchCategories(), fetchTestimonials(), fetchTopProfessionals());
      }

      const results = await Promise.all(promises);

      setServices(Array.isArray(results[0]?.data?.data) ? results[0].data.data : []);
      setFeaturedServices(Array.isArray(results[1]?.data?.data) ? results[1].data.data : []);
      
      if (isInitial) {
        setCategories(Array.isArray(results[2]?.data) ? results[2].data : []);
        setReviews(Array.isArray(results[3]?.data) ? results[3].data : []);
        setProfessionals(Array.isArray(results[4]?.data) ? results[4].data : []);
      }
    } catch (err) {
      if (err.name !== "CanceledError") toast.error("Error loading data");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [category, page, searchTerm, selectedCity]);

  const handleSearch = () => {
    fetchData();
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    const controller = new AbortController();
    fetchData(controller.signal, true);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => fetchData(controller.signal, false), 500);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [category, page, searchTerm, selectedCity, fetchData]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Hero
        searchQuery={searchTerm}
        setSearchQuery={(t) => { setSearchTerm(t); setPage(1); }}
        selectedCity={selectedCity}
        setSelectedCity={setSelectedCity}
        setCategory={setCategory}
        onSearch={handleSearch}
      />

      {!loading && (
        <Category 
          categories={categories} 
          category={category} 
          activeCategory={category} 
          setCategory={(cat) => { setCategory(cat); setPage(1); }} 
        />
      )}

      {/* Featured Services Section */}
      {!loading && featuredServices.length > 0 && (
        <FeaturedServices services={featuredServices} />
      )}

      <HowItWorks />

      {/* Main Services List */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">Available Services</h2>
        {loading || isRefreshing ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => <ServiceSkeleton key={i} />)}
          </div>
        ) : services.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((s) => <ServiceCard key={s._id} service={s} />)}
          </div>
        ) : (
          <EmptyState onClear={() => {setSearchTerm(""); setCategory("All"); setSelectedCity(""); setPage(1);}} />
        )}
      </section>

      {/* ... Baki sections (OurTeam, Professionals, Testimonials, etc.) ... */}
      
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <OurTeam />
      </motion.div>

      {/* Professionals Section */}
      <section className="bg-white dark:bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-8 dark:text-white">Top Professionals</h2>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => <ProfessionalSkeleton key={i} />)}
            </div>
          ) : (
            <TopProfessionals professionals={professionals} />
          )}
        </div>
      </section>

      <Testimonials reviews={reviews} />
      <WhyChooseUs />
      <FAQ />
      <Newsletter />
      <ScrollToTop />
    </div>
  );
}