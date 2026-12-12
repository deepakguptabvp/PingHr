import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  processBatchSend,
  updateApplicationStatus,
} from "../services/application.service.js";

const router = Router();

router.use(requireAuth);

router.post("/send", async (req, res, next) => {
  try {
    const result = await processBatchSend(req.user, req.body || {});
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/status", async (req, res, next) => {
  try {
    const result = await updateApplicationStatus(
      req.user,
      req.params.id,
      req.body?.appStatus
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
