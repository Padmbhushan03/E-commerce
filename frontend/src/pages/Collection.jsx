import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import { assets } from "../assets/assets";
import Title from "../components/Title";
import ProductsItem from "../components/ProductsItem";
import { 
  categoryStructure, 
  getSubCategories, 
  getClothTypes, 
  getStyles 
} from "../data/categories";

const Collection = () => {
  const { products, search, showSearch } = useContext(ShopContext);
  const [filterProducts, setFilterProducts] = useState([]);
  const [showFilter, setShowFilter] = useState(false);
  const [category, setCategory] = useState([]);
  const [subCategory, setSubCategory] = useState([]);
  const [clothType, setClothType] = useState([]);
  const [style, setStyle] = useState([]);
  const [sortType, setSortType] = useState("relavent");

  const toggleCategory = (e) => {
    if (category.includes(e.target.value)) {
      setCategory((prev) => prev.filter((item) => item !== e.target.value));
    } else {
      setCategory((prev) => [...prev, e.target.value]);
    }
  };
  const toggleSubCategory = (e) => {
    if (subCategory.includes(e.target.value)) {
      setSubCategory((prev) => prev.filter((item) => item !== e.target.value));
    } else {
      setSubCategory((prev) => [...prev, e.target.value]);
    }
  };

  const toggleClothType = (e) => {
    if (clothType.includes(e.target.value)) {
      setClothType((prev) => prev.filter((item) => item !== e.target.value));
    } else {
      setClothType((prev) => [...prev, e.target.value]);
    }
  };

  const toggleStyle = (e) => {
    if (style.includes(e.target.value)) {
      setStyle((prev) => prev.filter((item) => item !== e.target.value));
    } else {
      setStyle((prev) => [...prev, e.target.value]);
    }
  };

  const applyFilter = () => {
    let productsCopy = products.slice();

    if (showSearch && search) {
      productsCopy = productsCopy.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (category.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        category.includes(item.category)
      );
    }
    if (subCategory.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        subCategory.includes(item.subCategory)
      );
    }
    if (clothType.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        clothType.includes(item.clothType)
      );
    }
    if (style.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        style.includes(item.style)
      );
    }
    setFilterProducts(productsCopy);
  };

  const sortProducts = () => {
    let filteredProductsCopy = filterProducts.slice();
    // filteredProductsCopy.sort((a, b) => b.price - a.price);

    switch (sortType) {
      case "low-high":
        setFilterProducts(
          filteredProductsCopy.sort((a, b) => a.price - b.price)
        );
        break;
      case "high-low":
        setFilterProducts(
          filteredProductsCopy.sort((a, b) => b.price - a.price)
        );
        break;
      default:
        applyFilter();
        break;
    }
  };

  useEffect(() => {
    applyFilter();
  }, [category, subCategory, clothType, style, search, showSearch, products]);

  useEffect(() => {
    sortProducts();
  }, [sortType]);

  return (
    <div className="flex flex-col sm:flex-row gap-1 sm:gap-10 pt-10 border-t">
      {/* Filter Options */}
      <div className="min-w-60">
        <p
          className="my-2 text-xl flex items-center cursor-pointer gap-2"
          onClick={() => setShowFilter(!showFilter)}
        >
          FILTERS{" "}
          <img
            src={assets.dropdown_icon}
            className={`h-3 sm:hidden ${showFilter ? "rotate-90" : ""}`}
            alt=""
          />
        </p>
        {/* Category Filter */}
        <div
          className={`border border-gray-300 pl-5 py-3 mt-6 ${
            showFilter ? "" : "hidden"
          } sm:block`}
        >
          <p className="mb-3 text-sm font-medium">CATEGORIES</p>
          <div className="flex flex-col gap-2 text-sm font-light text-gray-700">
            {Object.keys(categoryStructure).map((cat) => (
              <p key={cat} className="flex gap-2">
                <input
                  type="checkbox"
                  className="w-3"
                  value={cat}
                  onChange={toggleCategory}
                  checked={category.includes(cat)}
                />
                {cat}
              </p>
            ))}
          </div>
        </div>

        {/* Sub-Category Filter */}
        <div
          className={`border border-gray-300 pl-5 py-3 my-5 ${
            showFilter ? "" : "hidden"
          } sm:block`}
        >
          <p className="mb-3 text-sm font-medium">SUB CATEGORIES</p>
          <div className="flex flex-col gap-2 text-sm font-light text-gray-700">
            {Object.keys(categoryStructure).map((cat) => 
              category.includes(cat) && getSubCategories(cat).map((subCat) => (
                <p key={subCat} className="flex gap-2">
                  <input
                    type="checkbox"
                    className="w-3"
                    value={subCat}
                    onChange={toggleSubCategory}
                    checked={subCategory.includes(subCat)}
                  />
                  {subCat}
                </p>
              ))
            )}
          </div>
        </div>

        {/* Cloth Type Filter */}
        <div
          className={`border border-gray-300 pl-5 py-3 my-5 ${
            showFilter ? "" : "hidden"
          } sm:block`}
        >
          <p className="mb-3 text-sm font-medium">TYPES</p>
          <div className="flex flex-col gap-2 text-sm font-light text-gray-700">
            {Object.keys(categoryStructure).map((cat) => 
              category.includes(cat) && getSubCategories(cat).map((subCat) => 
                subCategory.includes(subCat) && getClothTypes(cat, subCat).map((type) => (
                  <p key={type} className="flex gap-2">
                    <input
                      type="checkbox"
                      className="w-3"
                      value={type}
                      onChange={toggleClothType}
                      checked={clothType.includes(type)}
                    />
                    {type}
                  </p>
                ))
              )
            )}
          </div>
        </div>

        {/* Style Filter */}
        <div
          className={`border border-gray-300 pl-5 py-3 my-5 ${
            showFilter ? "" : "hidden"
          } sm:block`}
        >
          <p className="mb-3 text-sm font-medium">STYLES</p>
          <div className="flex flex-col gap-2 text-sm font-light text-gray-700">
            {Object.keys(categoryStructure).map((cat) => 
              category.includes(cat) && getSubCategories(cat).map((subCat) => 
                subCategory.includes(subCat) && getClothTypes(cat, subCat).map((type) => 
                  clothType.includes(type) && getStyles(cat, subCat, type).map((styleOption) => (
                    <p key={styleOption} className="flex gap-2">
                      <input
                        type="checkbox"
                        className="w-3"
                        value={styleOption}
                        onChange={toggleStyle}
                        checked={style.includes(styleOption)}
                      />
                      {styleOption}
                    </p>
                  ))
                )
              )
            )}
          </div>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex-1">
        <div className="flex justify-between text-base sm:text-2xl mb-4">
          <Title text1={"ALL"} text2={"COLLECTIONS"} />
          {/* Product sort */}
          <select
            className="border-2 border-gray-300 text-sm px-2"
            onChange={(e) => setSortType(e.target.value)}
          >
            <option value="relevent">Sort by: Relavent</option>
            <option value="low-high">Sort by: Low to High</option>
            <option value="high-low">Sort by: High to low</option>
          </select>
        </div>
        {/* Map All Products */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 gap-y-6">
          {filterProducts.map((item, index) => (
            <ProductsItem
              key={index}
              id={item._id}
              name={item.name}
              image={item.image}
              price={item.price}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Collection;
