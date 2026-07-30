import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  Linkedin, 
  MessageCircle, 
  CreditCard, 
  Smartphone, 
  Building2 
} from 'lucide-react';

export default function Footer() {
  const [selectedCity, setSelectedCity] = useState("Delhi NCR");
  const currentYear = new Date().getFullYear();

  const companyLinks = [
    { name: 'About Us', path: '/about' },
    { name: 'Careers', path: '/careers' },
    { name: 'Contact Us', path: '/contact' },
    { name: 'Our Team', path: '/our-team' },
    { name: 'Privacy Policy', path: '/privacy-policy' }, // Fixed path
    { name: 'Terms & Conditions', path: '/terms' }
  ];

  const serviceLinks = ['Salon', 'AC Repair', 'Cleaning', 'Plumbing', 'Electrician', 'Pest Control'];

  return (
    <footer className="bg-[#050508] text-purple-200 border-t border-purple-900/50">
      <div className="max-w-7xl mx-auto pt-16 pb-8 px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        
        {/* 1. Brand Section */}
        <div className="space-y-4">
          <Link to="/" className="text-3xl font-extrabold text-white hover:text-purple-400 transition-colors block w-fit">
            SERVORA
          </Link>
          <p className="text-sm leading-relaxed text-purple-300/70">
            Premium home services, on demand. Trusted professionals for your daily needs.
          </p>
          
          <div className="flex items-center gap-3 pt-2">
            {[Facebook, Twitter, Instagram, Linkedin].map((Icon, idx) => (
              <a key={idx} href="#" className="p-2 bg-purple-950/30 hover:bg-[#8b5cf6] rounded-lg transition-all text-purple-400 hover:text-white">
                <Icon size={18} />
              </a>
            ))}
          </div>

          <select 
            value={selectedCity} 
            onChange={(e) => setSelectedCity(e.target.value)}
            className="bg-purple-950/30 border border-purple-800 text-purple-100 rounded-lg px-4 py-2 text-sm w-full outline-none focus:border-[#8b5cf6] cursor-pointer"
          >
            <option>Delhi NCR</option>
            <option>Ahmedabad</option>  
            <option>Bangalore</option>
          </select>
        </div>

        {/* 2. Company Links */}
        <div>
          <h3 className="font-bold text-lg mb-4 text-white">Company</h3>
          <ul className="space-y-3 text-sm text-purple-300/80">
            {companyLinks.map((link) => (
              <li key={link.name}>
                <Link to={link.path} className="hover:text-[#8b5cf6] transition-colors flex items-center gap-2">
                  → {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 3. Services */}
        <div>
          <h3 className="font-bold text-lg mb-4 text-white">Services</h3>
          <ul className="space-y-3 text-sm text-purple-300/80">
            {serviceLinks.map((service) => (
              <li key={service}>
                <Link to="/services" className="hover:text-[#8b5cf6] transition-colors flex items-center gap-2">
                  → {service}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 4. Support & Payments */}
        <div className="space-y-6">
          <div>
            <h3 className="font-bold text-lg mb-4 text-white">Support</h3>
            <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer" 
              className="flex items-center gap-2 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white px-4 py-2 rounded-lg w-fit text-sm font-medium transition-all">
              <MessageCircle size={18} /> Chat on WhatsApp
            </a>
          </div>
          
          <div>
            <h3 className="font-bold text-lg mb-4 text-white">Payments</h3>
            <div className="flex gap-2 text-purple-400">
              {[CreditCard, Smartphone, Building2].map((Icon, idx) => (
                <div key={idx} className="p-2 bg-purple-950/30 rounded border border-purple-900"><Icon size={20} /></div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="max-w-7xl mx-auto border-t border-purple-900/50 mt-8 py-6 px-6 flex flex-col md:flex-row justify-between items-center text-xs text-purple-500 gap-4">
        <p>&copy; {currentYear} Servora. All Rights Reserved.</p>
        <p className="font-semibold tracking-widest text-[#8b5cf6]">HOME SERVICES</p>
      </div>
    </footer>
  );
}