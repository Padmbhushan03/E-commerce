import express from "express";
import {
  loginUser,
  registerUser,
  adminLogin,
  changePassword,
  getMe,
  updateMe,
  getAllUsers,
} from "../controllers/userController.js";
import adminAuth from "../middleware/adminAuth.js";

const userRouter = express.Router();

// Admin route to get all users - placed early to avoid conflicts
userRouter.get("/all", adminAuth, getAllUsers);

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.post("/admin", adminLogin);
userRouter.post("/forgot", changePassword);
userRouter.get("/me", (req, res, next) => {
  // Importing here to avoid circular dep; apply auth inline
  import("../middleware/auth.js").then((m) => m.default(req, res, (err) => {
    if (err) return; // auth already responded on error
    getMe(req, res);
  }));
});

userRouter.put("/me", (req, res, next) => {
  import("../middleware/auth.js").then((m) => m.default(req, res, (err) => {
    if (err) return;
    updateMe(req, res);
  }));
});

export default userRouter;
