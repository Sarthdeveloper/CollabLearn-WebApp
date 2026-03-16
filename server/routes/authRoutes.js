import express from "express";
import { signin, signup, logout } from "../controllers/authController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.post("/logout", protect, logout);

// example protected route for testing
router.get("/me", protect, (req, res) => {
  res.json({ user: req.user });
});

export default router;