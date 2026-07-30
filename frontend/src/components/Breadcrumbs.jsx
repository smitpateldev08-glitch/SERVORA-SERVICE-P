import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Breadcrumbs = () => {
  const location = useLocation();
  
  // 1. Agar user Home page ('/') par hai, toh breadcrumbs render mat karo
  if (location.pathname === '/') {
    return null;
  }

  // 2. Pathnames generate karo
  const pathnames = location.pathname.split('/').filter((x) => x);
  
  return (
    <nav aria-label="breadcrumb" className="my-4">
      <ol className="flex text-sm text-gray-600">
        <li>
          <Link to="/" className="hover:text-blue-600">Home</Link>
        </li>
        
        {pathnames.map((value, index) => {
          const last = index === pathnames.length - 1;
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;

          return (
            <li key={to} className="flex items-center">
              <span className="mx-2 text-gray-400">/</span>
              {last ? (
                // Last item (Current page) - Link nahi hoga, sirf text
                <span className="font-semibold text-gray-900 capitalize">
                  {value.replace(/-/g, ' ')}
                </span>
              ) : (
                // Previous items - Link honge
                <Link to={to} className="hover:text-blue-600 capitalize">
                  {value.replace(/-/g, ' ')}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;