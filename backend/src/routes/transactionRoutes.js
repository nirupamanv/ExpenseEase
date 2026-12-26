import { Router } from "express";
import {
  createTransaction,
  deleteTransaction,
  getTransaction,
  listTransactions,
  updateTransaction
} from "../controllers/transactionController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireOrigin } from "../middleware/requireOrigin.js";

const router = Router();

router.use(requireAuth);
router.get("/", listTransactions);
router.post("/", requireOrigin, createTransaction);
router.get("/:id", getTransaction);
router.put("/:id", requireOrigin, updateTransaction);
router.delete("/:id", requireOrigin, deleteTransaction);

export default router;

