import React from 'react';
import { Facebook, Instagram, Twitter } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="mt-12 bg-black border-t border-gray-800 rounded-t-3xl w-full">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-8">

          {/* Logo */}
          <div className="col-span-2 sm:col-span-3 md:col-span-1 flex items-center justify-center md:justify-start">
            <img src="/logo.png" alt="Equestrian logo" className="h-20 w-auto" />
          </div>

          {/* About Us */}
          <div className="flex flex-col gap-2">
            <h3 className="font-bold font-rubik text-yellow-400 mb-1">About Us</h3>
            <p className="text-xs text-white/80 leading-relaxed">
              We are the biggest hyperstore in the universe. We got you all covered with our exclusive collections.
            </p>
          </div>

          {/* Categories */}
          <div className="flex flex-col gap-2">
            <h3 className="font-bold font-rubik text-yellow-400 mb-1">Categories</h3>
            <ul className="space-y-1.5">
              <li><a href="#" className="text-sm text-white/80 hover:text-yellow-400 transition-colors">Trending</a></li>
              <li><a href="#" className="text-sm text-white/80 hover:text-yellow-400 transition-colors">Sale</a></li>
              <li><a href="#" className="text-sm text-white/80 hover:text-yellow-400 transition-colors">New</a></li>
            </ul>
          </div>

          {/* Company */}
          <div className="flex flex-col gap-2">
            <h3 className="font-bold font-rubik text-yellow-400 mb-1">Company</h3>
            <ul className="space-y-1.5">
              <li><a href="#" className="text-sm text-white/80 hover:text-yellow-400 transition-colors">About Us</a></li>
              <li><a href="#" className="text-sm text-white/80 hover:text-yellow-400 transition-colors">Contact</a></li>
              <li><a href="#" className="text-sm text-white/80 hover:text-yellow-400 transition-colors">Blogs</a></li>
            </ul>
          </div>

          {/* Social */}
          <div className="flex flex-col gap-2">
            <h3 className="font-bold font-rubik text-yellow-400 mb-1">Follow Us</h3>
            <div className="flex gap-3">
              <a href="#" className="bg-gray-700 p-2 rounded-full hover:bg-gray-500 transition-colors" aria-label="Facebook">
                <Facebook size={16} className="text-yellow-400" />
              </a>
              <a href="#" className="bg-gray-700 p-2 rounded-full hover:bg-gray-500 transition-colors" aria-label="Instagram">
                <Instagram size={16} className="text-yellow-400" />
              </a>
              <a href="#" className="bg-gray-700 p-2 rounded-full hover:bg-gray-500 transition-colors" aria-label="Twitter">
                <Twitter size={16} className="text-yellow-400" />
              </a>
            </div>
          </div>

        </div>

        <div className="mt-8 pt-4 border-t border-gray-800 text-center text-xs text-white/40">
          © 2026 Equestrian E-Commerce. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
