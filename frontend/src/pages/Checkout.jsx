import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import {
  ShoppingBag,
  Calendar,
  MapPin,
  ArrowLeft,
  Plus,
  Minus,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { createBooking } from "../services/api";

export default function Checkout() {
  const navigate = useNavigate();
  const { state, updateQuantity, clearCart } = useCart();
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    address: "",
    date: "",
    slot: "",
  });

  const items = state?.items || [];

  const { subtotal, totalAmount } = useMemo(() => {
    const sub = items.reduce(
      (acc, item) => acc + item.price * (item.quantity || 1),
      0,
    );
    const serviceFee = sub > 0 ? 49 : 0;
    const discount = state.coupon?.discountValue || 0;
    const total = Math.max(0, sub + serviceFee - discount);
    return { subtotal: sub, totalAmount: total };
  }, [items, state.coupon]);

  const validateBooking = () => {
    if (!formData.fullName.trim() || formData.fullName.length < 3) {
      toast.error("Valid name daalein.");
      return false;
    }
    if (!/^[0-9]{10}$/.test(formData.phone)) {
      toast.error("Valid 10-digit phone number daalein.");
      return false;
    }
    if (
      !formData.date ||
      new Date(formData.date) < new Date().setHours(0, 0, 0, 0)
    ) {
      toast.error("Valid future date select karein.");
      return false;
    }
    if (!formData.slot) {
      toast.error("Time slot select karein.");
      return false;
    }
    if (!formData.address.trim()) {
      toast.error("Address daalna zaroori hai.");
      return false;
    }
    return true;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return toast.error("Cart is empty!");
    if (!validateBooking()) return;

    setLoading(true);
    try {
      // 1. Send Booking Request using the imported function
      const payload = {
        serviceId: items[0].serviceId,
        bookingDate: formData.date,
        bookingTimeSlot: formData.slot,
        address: {
          houseNo: "N/A",
          street: formData.address,
          pincode: "000000",
        },
        phone: formData.phone,
        totalAmount,
        instruction: "No specific instructions",
      };

      const res = await createBooking(payload);

      // 2. Data pass karein Payment page ko
      navigate("/payment", { 
        state: res.data.data, // Pura booking object bhejein
        replace: true 
      });
      
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Booking failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
        <ShoppingBag size={64} className="text-purple-300 mb-4" />
        <h2 className="text-2xl font-black">Cart Khali Hai</h2>
        <button
          onClick={() => navigate("/")}
          className="mt-6 bg-purple-700 text-white px-8 py-3 rounded-xl font-bold hover:bg-purple-800"
        >
          Services Dekhein
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 font-bold mb-8 hover:text-purple-700"
      >
        <ArrowLeft size={18} /> Back
      </button>

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-12 gap-12">
        {/* Left Column: Input Fields */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-xl font-black flex items-center gap-2">
              <MapPin className="text-purple-700" /> Logistics Details
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <input
                required
                placeholder="Full Name"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200"
              />
              <input
                required
                placeholder="Phone Number"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200"
              />
            </div>
            <textarea
              required
              placeholder="Full Address"
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200"
              rows="3"
            />
          </div>

          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-xl font-black flex items-center gap-2">
              <Calendar className="text-purple-700" /> Schedule Visit
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="date"
                required
                onChange={(e) =>
                  setFormData({ ...formData, date: e.target.value })
                }
                className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200"
              />
              <select
                required
                onChange={(e) =>
                  setFormData({ ...formData, slot: e.target.value })
                }
                className="w-full p-4 bg-gray-50 rounded-xl border border-gray-200"
              >
                <option value="">Select Time Slot</option>
                <option value="09 AM - 12 PM">09 AM - 12 PM</option>
                <option value="12 PM - 03 PM">12 PM - 03 PM</option>
                <option value="03 PM - 06 PM">03 PM - 06 PM</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl sticky top-28 space-y-6">
            <h3 className="text-lg font-black border-b border-gray-50 pb-4">
              Order Summary
            </h3>
            {items.map((item) => (
              <div
                key={item.cartItemId}
                className="flex justify-between items-center py-2"
              >
                <div>
                  <p className="font-bold text-sm text-gray-900">
                    {item.title}
                  </p>
                </div>
                <div className="flex items-center gap-3 bg-gray-50 px-2 py-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.cartItemId, item.quantity - 1)
                    }
                  >
                    <Minus size={14} />
                  </button>
                  <span className="font-bold text-sm w-4 text-center">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.cartItemId, item.quantity + 1)
                    }
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            ))}
            <div className="border-t border-gray-50 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xl font-black text-gray-900 pt-2">
                <span>Total</span>
                <span>₹{totalAmount.toLocaleString()}</span>
              </div>
            </div>
            <button
              disabled={loading}
              className="w-full bg-purple-700 text-white font-black py-4 rounded-xl hover:bg-purple-800 transition-all disabled:opacity-50"
            >
              {loading ? "Processing..." : "Confirm Booking"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}