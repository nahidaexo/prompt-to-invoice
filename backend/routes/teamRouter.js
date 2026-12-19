import express from "express";

import { requireAuth } from "../middleware/requireAuth.js";
import {
  listTeam,
  inviteTeamMember,
  updateTeamMember,
  removeTeamMember,
} from "../controllers/teamController.js";

const teamRouter = express.Router();

teamRouter.use(requireAuth);

teamRouter.get("/", listTeam);
teamRouter.post("/invite", inviteTeamMember);
teamRouter.put("/:id", updateTeamMember);
teamRouter.delete("/:id", removeTeamMember);

export default teamRouter;