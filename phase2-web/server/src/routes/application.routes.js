import { Router } from "express";
import {
  processBatchSend,
  updateApplicationStatus,
} from "../services/application.service.js";

const router = Router();

router.post("/send", async (req, res, next) => {
  try {
    const result = await processBatchSend(req.body || {});
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/status", (req, res, next) => {
  try {
    const result = updateApplicationStatus(req.params.id, req.body?.appStatus);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
