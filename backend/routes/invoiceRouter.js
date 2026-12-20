import express from "express";
import multer from "multer";
import { requireAuth } from "../middleware/requireAuth.js";
import {
  createInvoice,
  deleteInvoice,
  getInvoiceById,
  getInvoices,
  updateInvoice,
} from "../controllers/invoiceController.js";

const invoiceRouter = express.Router();
invoiceRouter.use(requireAuth);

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

invoiceRouter.get("/", getInvoices);
invoiceRouter.get("/:id", getInvoiceById);
invoiceRouter.post("/", uploadFields, createInvoice);
invoiceRouter.put("/:id", uploadFields, updateInvoice);
invoiceRouter.delete("/:id", deleteInvoice);
export default invoiceRouter;
