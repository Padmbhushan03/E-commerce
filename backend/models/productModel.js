import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: Array, required: true },
  category: { type: String, required: true }, // Men, Women, Kids
  subCategory: { type: String, required: true }, // Shirts, T-Shirts, Pants, etc.
  clothType: { type: String, required: true }, // Formal, Casual, etc.
  style: { type: String, required: true }, // Slim Fit, Regular Fit, etc.
  sizes: { type: Array, required: true },
  bestseller: { type: Boolean },
  date: { type: Number, required: true },
  stock: { type: Number, required: true, default: 0, min: 0 },
  stockBySize: { type: Map, of: Number, default: {} },
});

const productModel =
  mongoose.models.product || mongoose.model("product", productSchema);

export default productModel;
