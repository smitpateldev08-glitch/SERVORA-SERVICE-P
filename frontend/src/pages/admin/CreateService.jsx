import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { PlusCircle, Trash2, CheckCircle, Loader2, Image as ImageIcon } from "lucide-react";
import { fetchCategories, createService } from "../../services/api";

export default function CreateService() {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [includedItems, setIncludedItems] = useState([]);
  const [inclusionInput, setInclusionInput] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    categoryId: "",
    description: "",
    image: "", // Image URL state
    standardPrice: "",
    standardDuration: "",
    premiumPrice: "",
    premiumDuration: "",
  });

  // Fetch Categories on Mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetchCategories();
        setCategories(res?.data?.data || res.data || []);
      } catch (err) {
        toast.error("Categories load nahi ho payi.");
      }
    };
    loadCategories();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddInclusion = () => {
    if (!inclusionInput.trim()) return;
    setIncludedItems([...includedItems, inclusionInput.trim()]);
    setInclusionInput("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Final Validation
    if (!formData.categoryId) return toast.error("Please select a category!");
    if (includedItems.length === 0) return toast.error("Add at least one inclusion!");

    setLoading(true);
    try {
      const payload = {
        name: formData.title,
        categoryId: formData.categoryId,
        description: formData.description,
        image: formData.image || "https://images.unsplash.com/photo-1621905251189-08b45d6a269e",
        included: includedItems,
        packages: {
          standard: { 
            name: "Standard",
            price: Number(formData.standardPrice), 
            duration: formData.standardDuration 
          },
          premium: { 
            name: "Premium",
            price: Number(formData.premiumPrice), 
            duration: formData.premiumDuration 
          }
        }
      };

      await createService(payload);
      toast.success("Service successfully created! 🚀");
      
      // Reset State
      setFormData({ title: "", categoryId: "", description: "", image: "", standardPrice: "", standardDuration: "", premiumPrice: "", premiumDuration: "" });
      setIncludedItems([]);
    } catch (err) {
      toast.error(err.response?.data?.message || "Service creation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-3xl border border-gray-100 shadow-xl">
      <h1 className="text-2xl font-black mb-8 flex items-center gap-3 text-gray-800">
        <PlusCircle className="text-purple-700" size={30} /> Create New Service
      </h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="title" required value={formData.title} onChange={handleChange} placeholder="Service Title" className="w-full p-4 border rounded-2xl bg-gray-50 focus:ring-2 focus:ring-purple-500 outline-none" />
          <select name="categoryId" required value={formData.categoryId} onChange={handleChange} className="w-full p-4 border rounded-2xl bg-gray-50 outline-none">
            <option value="">Select Category</option>
            {categories.map((cat) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
          </select>
        </div>

        {/* Description & Image */}
        <textarea name="description" required value={formData.description} onChange={handleChange} placeholder="Service Description..." className="w-full p-4 border rounded-2xl bg-gray-50 h-24" />
        <div className="relative">
          <ImageIcon className="absolute left-4 top-4 text-gray-400" size={20} />
          <input type="url" name="image" value={formData.image} onChange={handleChange} placeholder="Cover Image URL (e.g. https://example.com/image.jpg)" className="w-full p-4 pl-12 border rounded-2xl bg-gray-50" />
        </div>

        {/* Pricing Packages */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-purple-50/50 rounded-2xl border border-purple-100">
          <div className="space-y-3">
            <label className="font-bold text-sm text-gray-700">Standard Package</label>
            <input type="number" name="standardPrice" placeholder="Price (₹)" onChange={handleChange} value={formData.standardPrice} className="w-full p-3 rounded-xl border" />
            <input type="text" name="standardDuration" placeholder="Duration (e.g. 60 min)" onChange={handleChange} value={formData.standardDuration} className="w-full p-3 rounded-xl border" />
          </div>
          <div className="space-y-3">
            <label className="font-bold text-sm text-gray-700">Premium Package</label>
            <input type="number" name="premiumPrice" placeholder="Price (₹)" onChange={handleChange} value={formData.premiumPrice} className="w-full p-3 rounded-xl border" />
            <input type="text" name="premiumDuration" placeholder="Duration (e.g. 90 min)" onChange={handleChange} value={formData.premiumDuration} className="w-full p-3 rounded-xl border" />
          </div>
        </div>

        {/* Inclusions */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">What's Included</label>
          <div className="flex gap-2">
            <input value={inclusionInput} onChange={(e) => setInclusionInput(e.target.value)} placeholder="Add inclusion item..." className="flex-1 p-4 border rounded-2xl" />
            <button type="button" onClick={handleAddInclusion} className="bg-gray-800 text-white px-6 rounded-2xl font-bold">Add</button>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {includedItems.map((item, i) => (
              <span key={i} className="bg-purple-100 text-purple-800 px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium">
                <CheckCircle size={14} /> {item} 
                <Trash2 size={14} className="cursor-pointer text-red-500 hover:text-red-700" onClick={() => setIncludedItems(includedItems.filter((_, idx) => idx !== i))} />
              </span>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button disabled={loading} className="w-full bg-purple-700 hover:bg-purple-800 text-white py-4 rounded-2xl font-black text-lg flex justify-center items-center gap-2 transition-all">
          {loading ? <><Loader2 className="animate-spin" /> Launching...</> : "Launch Service"}
        </button>
      </form>
    </div>
  );
}