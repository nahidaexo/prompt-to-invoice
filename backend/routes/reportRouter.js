import express from "express";

import { requireAuth } from "../middleware/requireAuth.js";
import { getReportSummary } from "../controllers/reportController.js";

const reportRouter = express.Router();

reportRouter.use(requireAuth);

reportRouter.get("/summary", getReportSummary);

export default reportRouter;