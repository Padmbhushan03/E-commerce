import { v2 as cloudinary } from "cloudinary";
import productModel from "../models/productModel.js";

// Function for add product
const addProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      subCategory,
      clothType,
      style,
      sizes,
      bestseller,
      stock,
      stockBySize,
    } = req.body;
    const image1 = req.files.image1?.[0] || null;
    const image2 = req.files.image2?.[0] || null;
    const image3 = req.files.image3?.[0] || null;
    const image4 = req.files.image4?.[0] || null;

    const images = [image1, image2, image3, image4].filter(
      (item) => item !== null
    );

    let imagesUrl = await Promise.all(
      images.map(async (item) => {
        let result = await cloudinary.uploader.upload(item.path, {
          resource_type: "image",
        });
        return result.secure_url;
      })
    );

    const parsedSizes = JSON.parse(sizes);

    // Parse stockBySize if provided
    let parsedStockBySize = {};
    if (stockBySize) {
      try {
        const tmp = JSON.parse(stockBySize);
        // keep only keys that are valid sizes
        parsedSizes.forEach((sz) => {
          const val = Number(tmp?.[sz] ?? 0);
          if (!Number.isNaN(val) && val >= 0) parsedStockBySize[sz] = val;
        });
      } catch (e) {
        return res.json({ success: false, message: "Invalid stockBySize format" });
      }
    }

    let totalStock = Math.max(0, Number(stock ?? 0));
    if (Object.keys(parsedStockBySize).length > 0) {
      totalStock = Object.values(parsedStockBySize).reduce((a, b) => a + Number(b || 0), 0);
    }

    const productData = {
      name,
      description,
      category,
      price: Number(price),
      subCategory,
      clothType,
      style,
      bestseller: bestseller === "true" ? true : false,
      sizes: parsedSizes,
      image: imagesUrl,
      date: Date.now(),
      stock: totalStock,
      stockBySize: parsedStockBySize,
    };
    console.log(productData);

    const product = new productModel(productData);
    await product.save();

    res.json({ success: true, message: "Product Added Successfully." });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Function for list product (newest first)
const listProduct = async (req, res) => {
  try {
    const products = await productModel.find({}).sort({ date: -1 });
    res.json({ success: true, products });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Function for removing product
const removeProduct = async (req, res) => {
  try {
    await productModel.findByIdAndDelete(req.body.id);
    res.json({ success: true, message: "Product removed successfully" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Function for single product info
const singleProduct = async (req, res) => {
  try {
    const { productId } = req.body;
    const singleProduct = await productModel.findById(productId);
    res.json({ success: true, singleProduct });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Function for updating product
const updateProduct = async (req, res) => {
  try {
    const {
      id,
      name,
      description,
      price,
      category,
      subCategory,
      clothType,
      style,
      sizes,
      bestseller,
      stock,
      stockBySize,
    } = req.body;
    
    const image1 = req.files.image1?.[0] || null;
    const image2 = req.files.image2?.[0] || null;
    const image3 = req.files.image3?.[0] || null;
    const image4 = req.files.image4?.[0] || null;

    const images = [image1, image2, image3, image4].filter(
      (item) => item !== null
    );

    let updateData = {
      name,
      description,
      category,
      price: Number(price),
      subCategory,
      clothType,
      style,
      bestseller: bestseller === "true" ? true : false,
      sizes: JSON.parse(sizes),
    };

    // Handle stockBySize and stock recompute if provided
    if (stockBySize !== undefined) {
      try {
        const tmp = JSON.parse(stockBySize || '{}');
        const allowedSizes = updateData.sizes || [];
        const normalized = {};
        allowedSizes.forEach((sz) => {
          const val = Number(tmp?.[sz] ?? 0);
          if (!Number.isNaN(val) && val >= 0) normalized[sz] = val;
        });
        updateData.stockBySize = normalized;
        updateData.stock = Object.values(normalized).reduce((a, b) => a + Number(b || 0), 0);
      } catch (e) {
        return res.json({ success: false, message: "Invalid stockBySize format" });
      }
    } else if (stock !== undefined) {
      updateData.stock = Math.max(0, Number(stock));
    }

    // Only update images if new images are provided
    if (images.length > 0) {
      let imagesUrl = await Promise.all(
        images.map(async (item) => {
          let result = await cloudinary.uploader.upload(item.path, {
            resource_type: "image",
          });
          return result.secure_url;
        })
      );
      updateData.image = imagesUrl;
    }

    const product = await productModel.findByIdAndUpdate(id, updateData, { new: true });
    
    if (!product) {
      return res.json({ success: false, message: "Product not found" });
    }

    res.json({ success: true, message: "Product Updated Successfully.", product });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export { addProduct, listProduct, removeProduct, singleProduct, updateProduct };
