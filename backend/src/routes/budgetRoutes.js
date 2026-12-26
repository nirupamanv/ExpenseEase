import { Router } from "express";
import { createBudget, listBudgets, updateBudget } from "../controllers/budgetController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireOrigin } from "../middleware/requireOrigin.js";

const router = Router();

router.use(requireAuth);
router.get("/", listBudgets);
router.post("/", requireOrigin, createBudget);
router.put("/:id", requireOrigin, updateBudget);

export default router;

