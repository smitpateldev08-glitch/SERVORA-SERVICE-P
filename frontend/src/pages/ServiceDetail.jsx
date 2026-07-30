import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Clock,
  ArrowLeft,
  ShoppingBag,
  AlertCircle,
  Calendar,
  User,
} from "lucide-react";
import toast from "react-hot-toast";

// Context & API & Components
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import StarRating from "../components/StarRating";

export default function ServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState("standard");
  const [bookingDate, setBookingDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedProvider, setSelectedProvider] = useState("");
  const [providers, setProviders] = useState([]);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const fetchServiceDetails = async () => {
      try {
        setLoading(true);
        // Service details fetch
        const res = await API.get(`/services/${id}`);
        const serverData = res?.data?.data || res?.data;
        setService(serverData);

        // Providers fetch
        const provRes = await API.get(`/providers/service/${id}`);
        setProviders(provRes?.data?.data || []);
      } catch (err) {
        console.error("Fetch Error:", err);
        toast.error("Service details load nahi ho payi.");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchServiceDetails();
  }, [id]);

  const getPackage = (tier) => service?.packages?.[tier] || {};
  const getPrice = (tier) => getPackage(tier)?.price || service?.price || 0;
  const getName = (tier) =>
    getPackage(tier)?.name ||
    (tier === "standard" ? "Standard Package" : "Premium Package");
  const getDuration = (tier) => getPackage(tier)?.duration || "60 Mins";

  const handleBooking = () => {
    if (!user) {
      toast.error("Booking ke liye pehle signin karein!");
      navigate("/signin");
      return;
    }

    if (!bookingDate || !selectedTime) {
      toast.error("Please select a date and time slot!");
      return;
    }

    try {
      addToCart({
        serviceId: service._id,
        title: service.title,
        packageName: getName(selectedPackage),
        price: getPrice(selectedPackage),
        duration: getDuration(selectedPackage),
        bookingDate: bookingDate,
        bookingTimeSlot: selectedTime,
        providerId: selectedProvider,
        quantity: 1,
        image: Array.isArray(service.images) ? service.images[0] : service.image,
      });
      toast.success(`${service.title} cart mein add ho gaya!`);
      navigate("/checkout");
    } catch (err) {
      toast.error("Kuch gadbad ho gayi, firse try karein.");
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex flex-col justify-center items-center gap-4">
        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-semibold animate-pulse">
          Load ho raha hai...
        </p>
      </div>
    );

  if (!service)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <AlertCircle size={48} className="text-red-500" />
        <h2 className="text-2xl font-bold text-gray-800">Service nahi mili!</h2>
        <button
          onClick={() => navigate(-1)}
          className="text-purple-700 font-bold hover:underline"
        >
          Wapas jayein
        </button>
      </div>
    );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-purple-700 font-bold mb-6 transition"
      >
        <ArrowLeft size={18} /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="aspect-video w-full rounded-3xl overflow-hidden shadow-2xl">
            <img
              src={service.images?.[0] || service.image || "/default-service.jpg"}
              alt={service.title}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = "/default-service.jpg"; }}
            />
          </div>
          <div>
            <h1 className="text-3xl md:text-5xl font-black text-gray-900">
              {service.title}
            </h1>
            <div className="flex items-center gap-4 py-4 border-b">
              <StarRating rating={service.rating || 4.5} size={24} />
              <span className="text-gray-500 text-sm">
                ({service.totalReviews || 0} Reviews)
              </span>
            </div>
            <p className="text-gray-600 mt-4 leading-relaxed text-lg">
              {service.description}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-xl sticky top-24 space-y-6">
            <div className="text-4xl font-black text-gray-900">
              ₹{getPrice(selectedPackage).toLocaleString()}
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2 mb-2">
                  <Calendar size={16} /> Select Date
                </label>
                <input
                  type="date"
                  min={today}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full p-3 border-2 border-gray-100 rounded-xl outline-none font-bold"
                />
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 block mb-2">
                  Select Time Slot
                </label>
                <select
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full p-3 border-2 border-gray-100 rounded-xl outline-none font-bold"
                >
                  <option value="">Choose a time...</option>
                  <option value="09:00-11:00">Morning (9 AM - 11 AM)</option>
                  <option value="14:00-16:00">Afternoon (2 PM - 4 PM)</option>
                  <option value="17:00-19:00">Evening (5 PM - 7 PM)</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2 mb-2">
                  <User size={16} /> Select Provider
                </label>
                <select
                  value={selectedProvider}
                  onChange={(e) => setSelectedProvider(e.target.value)}
                  className="w-full p-3 border-2 border-gray-100 rounded-xl outline-none font-bold"
                >
                  <option value="">Any available professional</option>
                  {providers.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3">
              {["standard", "premium"].map((tier) => (
                <div
                  key={tier}
                  onClick={() => setSelectedPackage(tier)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    selectedPackage === tier 
                      ? "border-purple-600 bg-purple-50" 
                      : "border-gray-100 hover:border-gray-200"
                  }`}
                >
                  <div className="flex justify-between font-bold">
                    <span>{getName(tier)}</span>
                    <span className="text-purple-700">
                      ₹{getPrice(tier).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <Clock size={12} /> {getDuration(tier)}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleBooking}
              className="w-full bg-purple-700 text-white font-black py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-purple-800 transition-all active:scale-95"
            >
              <ShoppingBag size={20} /> CONFIRM & BOOK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}