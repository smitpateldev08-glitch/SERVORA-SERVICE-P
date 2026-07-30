  import React, { useEffect, useState } from "react";
  import { motion } from "framer-motion";
  import API from "../services/api"; // Aapka existing API service
  import { CheckCircle2, Linkedin, Target, Rocket, Loader2 } from "lucide-react";

  export default function About() {
    const [data, setData] = useState({
      description: "",
      features: [],
      mission: "",
      vision: "",
      team: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
      const fetchData = async () => {
        try {
          setLoading(true);
          const res = await API.get("/about");
          
          // Data response handle karne ka behtar tarika
          const result = res.data?.data || res.data;
          setData(result);
          setError(null);
        } catch (err) {
          console.error("About API Error:", err);
          setError("Content load karne mein error aaya. Please try again.");
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }, []);

    // Loading State
    if (loading) return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-purple-600 mb-4" size={48} />
        <p className="text-gray-500 font-medium dark:text-gray-400">Loading Content...</p>
      </div>
    );

    // Error State
    if (error) return (
      <div className="text-center py-20 text-red-600 font-bold px-4">
        <p>{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition"
        >
          Retry
        </button>
      </div>
    );

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-20">
        {/* Hero Section */}
        <section className="text-center space-y-4">
          <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tight">
            Transforming <span className="text-purple-700">Local Services</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-300 max-w-xl mx-auto text-lg">
            {data.description || "Connecting you with reliable professionals for all your home needs."}
          </p>
        </section>

        {/* Features Grid */}
        {data.features?.length > 0 && (
          <section className="bg-white dark:bg-gray-900 rounded-3xl p-6 md:p-12 border border-gray-100 dark:border-gray-800 shadow-sm">
            <h3 className="text-2xl font-black text-gray-950 dark:text-white mb-8 text-center">Why Choose Us?</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.features.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-3 font-bold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border dark:border-gray-700">
                  <CheckCircle2 className="text-purple-600" size={20} /> {feature}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Mission & Vision */}
        <section className="grid md:grid-cols-2 gap-6">
          <div className="bg-purple-900 text-white p-8 rounded-3xl">
            <Target className="mb-4 text-purple-300" size={28} />
            <h2 className="text-xl font-black mb-2">Our Mission</h2>
            <p className="text-purple-100 text-sm">{data.mission || "Providing seamless service experiences."}</p>
          </div>
          <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl border dark:border-gray-800 shadow-sm">
            <Rocket className="mb-4 text-purple-600" size={28} />
            <h2 className="text-xl font-black mb-2">Our Vision</h2>
            <p className="text-gray-600 dark:text-gray-300 text-sm">{data.vision || "To be the most trusted home service platform."}</p>
          </div>
        </section>

        {/* Team Section */}
        {data.team?.length > 0 && (
          <section className="space-y-10">
            <h2 className="text-3xl font-black text-center dark:text-white">Meet the Visionaries</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {data.team.map((member, idx) => (
                <div key={idx} className="bg-white dark:bg-gray-900 p-6 rounded-3xl border dark:border-gray-800 text-center">
                  <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white font-bold text-xl">
                    {member.name?.charAt(0)}
                  </div>
                  <h3 className="font-bold text-lg dark:text-white">{member.name}</h3>
                  <p className="text-purple-700 dark:text-purple-400 text-xs font-bold uppercase mb-2">{member.role}</p>
                  {member.linkedin && (
                    <a href={member.linkedin} target="_blank" rel="noreferrer">
                      <Linkedin size={20} className="mx-auto text-gray-400 hover:text-purple-700 transition" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </motion.div>
    );
  }