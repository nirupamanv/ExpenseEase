import { Router } from "express";
import { getAnalytics, getSummary } from "../controllers/dashboardController.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

router.use(requireAuth);
router.get("/summary", getSummary);
router.get("/analytics", getAnalytics);

export default router;

