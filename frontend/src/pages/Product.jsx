import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { assets } from "../assets/assets";
import RelatedProducts from "../components/RelatedProducts";
import { toast } from "react-toastify";

const Product = () => {
  const { productId } = useParams();
  const { products, currency, addToCart, cartItems, updateQuantity } = useContext(ShopContext);
  const [productData, setProductData] = useState(false);
  const [image, setImage] = useState("");
  const [size, setSize] = useState("");

  const fetchProductData = async () => {
    products.map((item) => {
      if (item._id === productId) {
        setProductData(item);
        setImage(item.image[0]);
        return null;
      }
    });
  };

  useEffect(() => {
    products.map((item) => {
      if (item._id === productId) {
        setProductData(item);
        setImage(item.image[0]);
        return null;
      }
    });
  }, [productId, products]);

  const getSizeStock = (sz) => {
    if (!productData) return 0;
    const map = productData.stockBySize;
    if (!map) return productData.stock ?? 0;
    const val = map?.[sz] ?? (map.get ? map.get(sz) : undefined);
    return typeof val === 'number' ? val : 0;
  };

  // List of sizes to show (fallback to keys of stockBySize if sizes missing)
  const getAvailableSizes = () => {
    if (!productData) return [];
    if (productData.sizes && productData.sizes.length > 0) return productData.sizes;
    const map = productData.stockBySize || {};
    if (map.get) {
      // Map instance can't be directly iterated here in JSON; but if present, use Array.from(map.keys())
      try {
        return Array.from(map.keys());
      } catch (e) {
        return [];
      }
    }
    return Object.keys(map);
  };

  // Get current quantity for selected size
  const getCurrentQuantity = () => {
    if (!size || !cartItems[productId]) return 0;
    return cartItems[productId][size] || 0;
  };

  const getTotalStock = () => {
    if (!productData) return 0;
    const map = productData.stockBySize;
    const sizesList = getAvailableSizes();
    if (map && sizesList.length > 0) {
      if (map.get) {
        let total = 0;
        sizesList.forEach((s) => total += Number(map.get(s) || 0));
        return total;
      }
      return sizesList.reduce((sum, s) => sum + Number(map[s] || 0), 0);
    }
    if (map && !sizesList.length) {
      // sum all values in stockBySize if sizes missing
      if (map.get) {
        let total = 0;
        for (const v of map.values()) total += Number(v || 0);
        return total;
      }
      return Object.values(map).reduce((a, b) => a + Number(b || 0), 0);
    }
    return productData.stock ?? 0;
  };

  // Handle quantity increment
  const incrementQuantity = () => {
    if (!size) {
      toast.error("Please Select a Size");
      return;
    }
    const currentQty = getCurrentQuantity();
    const available = getSizeStock(size);
    if (currentQty + 1 > available) {
      toast.error("Insufficient stock available for this size");
      return;
    }
    updateQuantity(productId, size, currentQty + 1);
  };

  // Handle quantity decrement
  const decrementQuantity = () => {
    if (!size) {
      toast.error("Please Select a Size");
      return;
    }
    const currentQty = getCurrentQuantity();
    if (currentQty > 0) {
      updateQuantity(productId, size, currentQty - 1);
    }
  };

  // Handle add to cart (for first time addition)
  const handleAddToCart = () => {
    if (!size) {
      toast.error("Please Select a Size");
      return;
    }
    const available = getSizeStock(size);
    if (available <= 0) {
      toast.error("Selected size is out of stock");
      return;
    }
    addToCart(productId, size);
  };

  const currentQuantity = getCurrentQuantity();
  const totalStock = getTotalStock();
  const outOfStockAll = totalStock <= 0;
  const selectedSizeStock = size ? getSizeStock(size) : 0;
  const sizesToRender = getAvailableSizes();

  return productData ? (
    <div className="border-t-2 pt-10 transition-opacity ease-in duration-500 opacity-100">
      {/* Product Data */}
      <div className="flex gap-12 sm:gap-12 flex-col sm:flex-row">
        {/* Product Images */}
        <div className="flex-1 flex flex-col-reverse gap-3 sm:flex-row">
          <div className="flex sm:flex-col overflow-x-auto sm:overflow-y-scroll justify-between sm:justify-normal sm:w-[18.7%] w-full">
            {productData?.image.map((img, index) => (
              <img
                key={index}
                src={img}
                alt={productData.name}
                className="w-[24%] sm:w-full sm:mb-3 flex-shrink-0 cursor-pointer"
                onClick={() => setImage(img)}
              />
            ))}
          </div>
          <div className="w-full sm:w-[80%]">
            <img src={image} alt="" className="w-full h-auto" />
          </div>
        </div>
        {/* Product Information */}
        <div className="flex-1">
          <h1 className="font-medium text-2xl mt-2 flex items-center gap-3">
            {productData.name}
            {outOfStockAll ? (
              <span className="text-xs bg-red-600 text-white px-2 py-1">OUT OF STOCK</span>
            ) : (
              <span className="text-xs bg-green-600 text-white px-2 py-1">In stock: {totalStock}</span>
            )}
          </h1>
          <div className="flex items-center gap-1 mt-2">
            <img src={assets.star_icon} alt="" className="w-3" />
            <img src={assets.star_icon} alt="" className="w-3" />
            <img src={assets.star_icon} alt="" className="w-3" />
            <img src={assets.star_icon} alt="" className="w-3" />
            <img src={assets.star_dull_icon} alt="" className="w-3" />
            <p className="pl-2">(122)</p>
          </div>
          <p className="mt-5 text-3xl font-medium">
            {currency}
            {productData.price}
          </p>
          <p className="mt-5 text-gray-500 md:w-4/5">
            {productData.description}
          </p>
          <div className="flex flex-col gap-4 my-8">
            <div className="flex items-center justify-between">
              <p>Select Size</p>
              {size && (
                <span className={`text-xs ${selectedSizeStock > 0 ? 'text-green-700' : 'text-red-600'}`}>
                  {selectedSizeStock > 0 ? `In stock: ${selectedSizeStock}` : 'Out of stock for this size'}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              {sizesToRender.map((item, index) => {
                const szStock = getSizeStock(item);
                const disabled = szStock <= 0;
                return (
                  <button
                    key={index}
                    className={`border py-2 px-4 bg-gray-100 ${
                      item === size ? "border-orange-500" : ""
                    } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                    onClick={() => !disabled && setSize(item)}
                    disabled={disabled}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Display and Controls */}
          {size && currentQuantity > 0 && (
            <div className="flex items-center gap-4 mb-4">
              <span className="text-sm font-medium">Quantity in cart:</span>
              <div className="flex items-center border border-gray-300 rounded">
                <button
                  onClick={decrementQuantity}
                  className="px-3 py-1 hover:bg-gray-100 text-lg font-medium"
                  disabled={currentQuantity <= 0}
                >
                  −
                </button>
                <span className="px-4 py-1 border-x border-gray-300 min-w-[50px] text-center">
                  {currentQuantity}
                </span>
                <button
                  onClick={incrementQuantity}
                  className="px-3 py-1 hover:bg-gray-100 text-lg font-medium"
                  disabled={selectedSizeStock <= 0}
                >
                  +
                </button>
              </div>
            </div>
          )}

          {/* Add to Cart or Update Quantity */}
          <div className="flex flex-col gap-2">
            <button
              className={`px-8 py-3 text-sm ${
                size && selectedSizeStock > 0 ? "bg-black text-white active:bg-gray-700" : "bg-gray-300 text-gray-600 cursor-not-allowed"
              }`}
              onClick={handleAddToCart}
              disabled={!size || selectedSizeStock <= 0}
            >
              {selectedSizeStock <= 0 ? "OUT OF STOCK" : currentQuantity > 0 ? "ADD MORE TO CART" : "ADD TO CART"}
            </button>
            {!size && (
              <p className="text-xs text-red-500">Please select a size to add to cart.</p>
            )}
          </div>

          <hr className="mt-8 sm:w-4/5" />
          <div className="text-sm text-gray-500 flex mt-5 flex-col gap-1">
            <p className="">100% Original Products</p>
            <p>Cash On Delivery is available on this products</p>
            <p>Easy Return and Replacement Policy within 7 days</p>
          </div>
        </div>
      </div>
      {/* Description and Review System */}
      <div className="mt-20">
        <div className="flex">
          <b className="border px-5 py-3 text-sm">Description</b>
          <p className="border px-5 py-3 text-sm">Reviews(122)</p>
        </div>
        <div className="flex flex-col gap-4 border px-6 py-6 text-sm text-gray-500">
          <p>
            An e-commerce website is an online platform that facilitates the
            buying and selling of products or services over the internet. It
            serves as a virtual marketplace where businesses and individuals can
            showcase their products, interact with customers, and conduct
            transactions without the need for a physical presence. E-commerce
            websites have gained immense popularity due to their convenience,
            accessibility, and the global reach they offer.
          </p>
          <p>
            E-commerce websites typically display products or services along
            with detailed descriptions, images, prices, and any available
            variations (e.g., sizes, colors). Each product usually has its own
            dedicated page with relevant information.
          </p>
        </div>
      </div>

      {/* Display related products */}
      <RelatedProducts
        category={productData.category}
        subCategory={productData.subCategory}
      />
    </div>
  ) : (
    <div className="opacity-0"></div>
  );
};

export default Product;