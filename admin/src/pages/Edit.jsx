import React, { useState, useEffect } from "react";
import { assets } from "../assets/assets";
import axios from "axios";
import { backEndURL } from "../App";
import { toast } from "react-toastify";
import { useParams, useNavigate } from "react-router-dom";
import { 
  categoryStructure, 
  getSubCategories, 
  getClothTypes, 
  getStyles 
} from "../data/categories";

const Edit = ({ token }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [image1, setImage1] = useState(false);
  const [image2, setImage2] = useState(false);
  const [image3, setImage3] = useState(false);
  const [image4, setImage4] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [clothType, setClothType] = useState("");
  const [style, setStyle] = useState("");
  const [sizes, setSizes] = useState([]);
  const [bestseller, setBestseller] = useState(false);
  const [sizeStocks, setSizeStocks] = useState({}); // {S: 10, M: 5}

  const [loader, setLoader] = useState(false);
  const [loading, setLoading] = useState(true);

  // Handle category changes
  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);
    setSubCategory("");
    setClothType("");
    setStyle("");
  };

  const handleSubCategoryChange = (newSubCategory) => {
    setSubCategory(newSubCategory);
    setClothType("");
    setStyle("");
  };

  const handleClothTypeChange = (newClothType) => {
    setClothType(newClothType);
    setStyle("");
  };

  const toggleSize = (size) => {
    setSizes((prev) => {
      const exists = prev.includes(size);
      const next = exists ? prev.filter((s) => s !== size) : [...prev, size];
      setSizeStocks((old) => {
        const copy = { ...old };
        if (!exists) {
          // Default 1 to avoid accidental 0 total stock
          copy[size] = copy[size] === undefined ? 1 : copy[size];
        } else {
          delete copy[size];
        }
        return copy;
      });
      return next;
    });
  };

  // Fetch product data
  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await axios.post(backEndURL + "/api/product/single", {
        productId: id
      });
      
      if (response.data.success) {
        const product = response.data.singleProduct;
        setName(product.name);
        setDescription(product.description);
        setPrice(product.price);
        setCategory(product.category);
        setSubCategory(product.subCategory);
        setClothType(product.clothType || "");
        setStyle(product.style || "");
        setSizes(product.sizes || []);
        setBestseller(product.bestseller || false);
        // stockBySize can be Map or plain object - normalize to object
        const sbs = product.stockBySize || {};
        let normalized = {};
        if (sbs && typeof sbs === 'object' && !Array.isArray(sbs)) {
          if (sbs instanceof Map) {
            sbs.forEach((v, k) => normalized[k] = Number(v || 0));
          } else {
            Object.keys(sbs).forEach((k) => normalized[k] = Number(sbs[k] || 0));
          }
        }
        // Ensure keys exist for present sizes; default to 1 not 0
        (product.sizes || []).forEach((sz) => {
          if (normalized[sz] === undefined) normalized[sz] = 1;
        });
        setSizeStocks(normalized);
      } else {
        toast.error(response.data.message);
        navigate("/list");
      }
    } catch (error) {
      toast.error(error.message);
      navigate("/list");
    } finally {
      setLoading(false);
    }
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    // Validate at least one size stock > 0 when sizes selected
    const totalStock = Object.values(sizeStocks).reduce((a, b) => a + Number(b || 0), 0);
    if (sizes.length > 0 && totalStock === 0) {
      toast.error("Please enter stock for at least one selected size");
      return;
    }
    setLoader(true);
    try {
      const formData = new FormData();
      formData.append("id", id);
      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("category", category);
      formData.append("subCategory", subCategory);
      formData.append("clothType", clothType);
      formData.append("style", style);
      formData.append("bestseller", bestseller);
      formData.append("sizes", JSON.stringify(sizes));
      formData.append("stockBySize", JSON.stringify(sizeStocks));
      image1 && formData.append("image1", image1);
      image2 && formData.append("image2", image2);
      image3 && formData.append("image3", image3);
      image4 && formData.append("image4", image4);

      const response = await axios.post(
        backEndURL + "/api/product/update",
        formData,
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success(response.data.message);
        navigate("/list");
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Edit Product</h1>
          <p className="text-gray-600 mt-1">Loading product details...</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <div className="animate-pulse space-y-6">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Edit Product</h1>
          <p className="text-gray-600 mt-1">Update product information</p>
        </div>
        <button
          onClick={() => navigate("/list")}
          className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
        >
          Back to List
        </button>
      </div>

      <form
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-8"
        onSubmit={onSubmitHandler}
      >
        {/* Image Upload Section */}
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Product Images</h3>
            <p className="text-sm text-gray-600 mb-4">Upload up to 4 images of your product</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((num) => {
              const imageState = num === 1 ? image1 : num === 2 ? image2 : num === 3 ? image3 : image4;
              const setImageState = num === 1 ? setImage1 : num === 2 ? setImage2 : num === 3 ? setImage3 : setImage4;
              
              return (
                <label key={num} htmlFor={`image${num}`} className="group cursor-pointer">
                  <div className="relative aspect-square border-2 border-dashed border-gray-300 rounded-lg overflow-hidden hover:border-blue-400 transition-colors duration-200">
                    {imageState ? (
                      <img
                        src={URL.createObjectURL(imageState)}
                        alt={`Product image ${num}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 group-hover:text-blue-400 transition-colors">
                        <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        <span className="text-xs">Add Image</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
                      <svg className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                  </div>
                  <input
                    onChange={(e) => setImageState(e.target.files[0])}
                    type="file"
                    id={`image${num}`}
                    accept="image/*"
                    className="hidden"
                  />
                </label>
              );
            })}
          </div>
        </div>

        {/* Product Information */}
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-800">Product Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name *
              </label>
              <input
                type="text"
                placeholder="Enter product name"
                required
                onChange={(e) => setName(e.target.value)}
                value={name}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Price *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">₹</span>
                </div>
                <input
                  className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none"
                  type="number"
                  placeholder="0.00"
                  onChange={(e) => setPrice(e.target.value)}
                  value={price}
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Description *
            </label>
            <textarea
              placeholder="Describe your product in detail..."
              required
              onChange={(e) => setDescription(e.target.value)}
              value={description}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none resize-none"
            />
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none bg-white"
                onChange={(e) => handleCategoryChange(e.target.value)}
                value={category}
              >
                <option value="">Select Category</option>
                {Object.keys(categoryStructure).map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {category && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sub Category *
                </label>
                <select
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none bg-white"
                  onChange={(e) => handleSubCategoryChange(e.target.value)}
                  value={subCategory}
                >
                  <option value="">Select Sub Category</option>
                  {getSubCategories(category).map((subCat) => (
                    <option key={subCat} value={subCat}>{subCat}</option>
                  ))}
                </select>
              </div>
            )}

            {category && subCategory && getClothTypes(category, subCategory).length > 0 && (
              <div>
                <label className="block text sm font-medium text-gray-700 mb-2">
                  Type *
                </label>
                <select
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none bg-white"
                  onChange={(e) => handleClothTypeChange(e.target.value)}
                  value={clothType}
                >
                  <option value="">Select Type</option>
                  {getClothTypes(category, subCategory).map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            )}

            {category && subCategory && clothType && getStyles(category, subCategory, clothType).length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Style *
                </label>
                <select
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none bg-white"
                  onChange={(e) => setStyle(e.target.value)}
                  value={style}
                >
                  <option value="">Select Style</option>
                  {getStyles(category, subCategory, clothType).map((styleOption) => (
                    <option key={styleOption} value={styleOption}>{styleOption}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Product Sizes */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">Available Sizes</h3>
          <p className="text-sm text-gray-600">Select sizes and set stock for each</p>
          <div className="flex flex-wrap gap-3">
            {["S", "M", "L", "XL", "XXL"].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => toggleSize(s)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  sizes.includes(s)
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {sizes.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {sizes.map((s) => (
                <div key={s} className="flex flex-col">
                  <label className="text-sm text-gray-700 mb-1">Stock for {s}</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={sizeStocks[s] ?? 1}
                    onChange={(e) => setSizeStocks((prev) => ({ ...prev, [s]: Math.max(0, Number(e.target.value)) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bestseller Option */}
        <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
          <input
            type="checkbox"
            id="bestseller"
            onChange={() => setBestseller((prev) => !prev)}
            checked={bestseller}
            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
          />
          <label htmlFor="bestseller" className="text-sm font-medium text-gray-700 cursor-pointer">
            Mark as Bestseller
          </label>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-6 border-t border-gray-200">
          <button
            type="submit"
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3 px-8 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            disabled={loader}
          >
            {loader ? (
              <>
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Updating Product...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Update Product
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Edit;