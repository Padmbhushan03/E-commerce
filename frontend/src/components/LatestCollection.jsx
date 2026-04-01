import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import { Link } from "react-router-dom";
import Title from "./Title";

const LatestCollection = () => {
  const { products, currency } = useContext(ShopContext);
  const [latestProducts, setLatestProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const getTotalStock = (p) => {
    if (!p) return 0;
    const map = p.stockBySize;
    if (map) {
      const sizes = p.sizes || [];
      if (sizes.length > 0) {
        if (map.get) {
          let total = 0;
          sizes.forEach((s) => total += Number(map.get(s) || 0));
          return total;
        }
        return sizes.reduce((sum, s) => sum + Number(map[s] || 0), 0);
      }
      // If sizes missing, sum all values in stockBySize
      if (map.get) {
        let total = 0;
        for (const v of map.values()) total += Number(v || 0);
        return total;
      }
      return Object.values(map).reduce((a, b) => a + Number(b || 0), 0);
    }
    return p.stock ?? 0;
  };

  useEffect(() => {
    if (products && products.length > 0) {
      setLatestProducts(products.slice(0, 8));
      setIsLoading(false);
    }
  }, [products]);
  
  if (isLoading) {
    return (
      <section className="py-16 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="h-8 bg-gray-200 rounded-lg w-64 mx-auto mb-4 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-96 mx-auto animate-pulse"></div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
                <div className="aspect-square bg-gray-200"></div>
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!products || products.length === 0) {
    return (
      <section className="py-16 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No products available</h3>
          <p className="text-gray-500">Check back soon for our latest collections!</p>
        </div>
      </section>
    );
  }

  return (
    <section className="my-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section - Matching Frontend Theme */}
        <div className="text-center py-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <p className="w-8 md:w-11 h-[2px] bg-[#414141]"></p>
            <p className="font-medium text-sm md:text-base text-[#414141]">LATEST COLLECTIONS</p>
            <p className="w-8 md:w-11 h-[2px] bg-[#414141]"></p>
          </div>
          <h2 className="text-3xl sm:py-3 lg:text-5xl leading-relaxed prata-regular text-[#414141] mb-4">
            New Arrivals
          </h2>
          <p className="w-3/4 m-auto text-xs sm:text-sm md:text-base text-gray-600">
            Discover our newest arrivals and trending pieces. Fresh styles, premium quality, 
            and unbeatable prices await you in our latest collection.
          </p>
        </div>

        {/* Featured Product Showcase - Clean Design */}
        {latestProducts.length > 0 && (
          <div className="mb-12 border border-gray-300">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
              {/* Featured Product Image */}
              <div className="relative h-96 lg:h-auto">
                <img
                  src={latestProducts[0].image && latestProducts[0].image[0] ? latestProducts[0].image[0] : '/placeholder-image.jpg'}
                  alt={latestProducts[0].name || 'Featured Product'}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 left-4">
                  <span className="bg-black text-white text-xs font-medium px-3 py-1">
                    FEATURED
                  </span>
                </div>
              </div>
              
              {/* Featured Product Info */}
              <div className="p-8 lg:p-12 flex flex-col justify-center bg-white">
                <div className="flex items-center gap-2 mb-4">
                  <p className="w-8 h-[2px] bg-[#414141]"></p>
                  <p className="font-medium text-sm text-[#414141]">FEATURED PRODUCT</p>
                </div>
                <h3 className="text-2xl lg:text-3xl prata-regular text-[#414141] mb-4">
                  {latestProducts[0].name}
                </h3>
                <p className="text-gray-600 text-base mb-6 leading-relaxed">
                  Experience the perfect blend of style and comfort with our latest collection. 
                  Premium materials, exceptional craftsmanship, and timeless design.
                </p>
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-3xl font-bold text-[#414141]">
                    {currency}{latestProducts[0].price}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="text-sm text-gray-500">★ 4.9 (2,847 reviews)</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link 
                    to={`/product/${latestProducts[0]._id}`}
                    className="bg-black text-white font-semibold px-6 py-3 text-sm hover:bg-gray-800 transition-colors duration-200"
                  >
                    SHOP NOW
                  </Link>
                  <p className="w-8 h-[2px] bg-[#414141]"></p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Products Grid - Clean and Simple */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-2 mb-6">
            <p className="w-6 h-[1px] bg-gray-400"></p>
            <p className="font-medium text-sm text-gray-600">MORE FROM LATEST COLLECTION</p>
            <p className="w-6 h-[1px] bg-gray-400"></p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
            {latestProducts.slice(1).map((item, index) => {
              const total = getTotalStock(item);
              const out = total <= 0;
              return (
                <Link 
                  key={index} 
                  to={`/product/${item._id}`} 
                  className="group text-gray-700 cursor-pointer hover:opacity-80 transition-opacity duration-200"
                >
                  {/* Product Image */}
                  <div className="overflow-hidden border border-gray-300 relative">
                    {out && (
                      <span className="absolute top-2 left-2 z-10 bg-red-600 text-white text-[10px] px-2 py-1">OUT OF STOCK</span>
                    )}
                    <img
                      src={item.image && item.image[0] ? item.image[0] : '/placeholder-image.jpg'}
                      alt={item.name || 'Product'}
                      className="hover:scale-110 transition ease-in-out duration-300 w-full aspect-square object-cover"
                    />
                  </div>
                  
                  {/* Product Info */}
                  <div className="pt-3 pb-1">
                    <p className="text-sm font-medium text-[#414141] mb-1 line-clamp-2">
                      {item.name}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[#414141]">
                        {currency}{item.price}
                      </p>
                      {!out && (
                        <span className="text-[10px] text-gray-600">In stock: {total}</span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Call to Action - Simple and Clean */}
        <div className="text-center border border-gray-300 py-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <p className="w-8 h-[2px] bg-[#414141]"></p>
            <p className="font-medium text-sm text-[#414141]">EXPLORE MORE</p>
            <p className="w-8 h-[2px] bg-[#414141]"></p>
          </div>
          <h3 className="text-2xl prata-regular text-[#414141] mb-4">
            Ready to Discover More?
          </h3>
          <p className="text-gray-600 mb-6">
            Explore our complete collection with thousands of products
          </p>
          <div className="flex items-center justify-center gap-2">
            <Link 
              to="/collection" 
              className="bg-black text-white font-semibold px-8 py-3 text-sm hover:bg-gray-800 transition-colors duration-200"
            >
              VIEW ALL PRODUCTS
            </Link>
            <p className="w-8 h-[2px] bg-[#414141]"></p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LatestCollection;
