import React, { useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import { Link } from "react-router-dom";

const ProductsItem = ({ id, image, name, price, stock }) => {
  const { currency } = useContext(ShopContext);
  const outOfStock = typeof stock === "number" && stock <= 0;

  return (
    <Link to={`/product/${id}`} className="group text-gray-700 cursor-pointer hover:opacity-80 transition-opacity duration-200">
      <div className="overflow-hidden rounded-lg border border-gray-200 shadow-sm group-hover:shadow-md transition-shadow duration-200 relative">
        {outOfStock && (
          <span className="absolute top-2 left-2 z-10 bg-red-600 text-white text-[10px] px-2 py-1">OUT OF STOCK</span>
        )}
        <div className="aspect-square bg-gray-100">
          <img
            src={image && image[0] ? image[0] : 'placeholder-image-url'}
            alt={name || 'Product'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-in-out"
          />
        </div>
      </div>
      <div className="pt-3 pb-1">
        <p className="text-sm font-medium text-gray-900 mb-1 line-clamp-2 group-hover:text-gray-700 transition-colors duration-200">
          {name}
        </p>
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-gray-900">
            {currency}{price}
          </p>
          {!outOfStock && typeof stock === "number" && (
            <span className="text-[10px] text-gray-600">In stock: {stock}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductsItem;
