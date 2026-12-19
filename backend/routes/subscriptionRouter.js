import express from "express";

import { requireAuth } from "../middleware/requireAuth.js";
import {
  getSubscription,
  changePlan,
  cancelSubscription,
  resumeSubscription,
  listApiKeys,
  createApiKey,
  deleteApiKey,
} from "../controllers/subscriptionController.js";

const subscriptionRouter = express.Router();

subscriptionRouter.use(requireAuth);

subscriptionRouter.get("/", getSubscription);
subscriptionRouter.post("/change", changePlan);
subscriptionRouter.post("/cancel", cancelSubscription);
subscriptionRouter.post("/resume", resumeSubscription);

// API keys (Enterprise)
subscriptionRouter.get("/api-keys", listApiKeys);
subscriptionRouter.post("/api-keys", createApiKey);
subscriptionRouter.delete("/api-keys/:keyId", deleteApiKey);

export default subscriptionRouter;