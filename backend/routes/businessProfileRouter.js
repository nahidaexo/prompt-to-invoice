import express from "express";
import multer from "multer";
import { requireAuth } from "../middleware/requireAuth.js";
import {
  createBusinessProfile,
  getMyBusinessProfile,
  updateBusinessProfile,
  listBusinessProfiles,
  deleteBusinessProfile,
  setDefaultBusinessProfile,
} from "../controllers/businessProfileController.js";

const businessProfileRouter = express.Router();
businessProfileRouter.use(requireAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 3 },
  fileFilter: (req, file, cb) => {
    const allowed = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
    cb(allowed.includes(file.mimetype) ? null : new Error("Unsupported image type"), allowed.includes(file.mimetype));
  },
});
const uploadFields = upload.fields([
  { name: "logoName", maxCount: 1 },
  { name: "stampName", maxCount: 1 },
  { name: "signatureNameMeta", maxCount: 1 },
  { name: "logo", maxCount: 1 },
  { name: "stamp", maxCount: 1 },
  { name: "signature", maxCount: 1 },
]);

businessProfileRouter.get("/", listBusinessProfiles);
businessProfileRouter.get("/me", getMyBusinessProfile);
businessProfileRouter.post("/", uploadFields, createBusinessProfile);
businessProfileRouter.put("/:id", uploadFields, updateBusinessProfile);
businessProfileRouter.delete("/:id", deleteBusinessProfile);
businessProfileRouter.post("/:id/default", setDefaultBusinessProfile);

export default businessProfileRouter;
