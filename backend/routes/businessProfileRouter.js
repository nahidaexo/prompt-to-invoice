import express from 'express';
import multer from 'multer';
import path from 'path'
import { ensureUploadDir } from '../config/uploads.js';

import { requireAuth } from '../middleware/requireAuth.js';
import {
  createBusinessProfile,
  getMyBusinessProfile,
  updateBusinessProfile,
  listBusinessProfiles,
  deleteBusinessProfile,
  setDefaultBusinessProfile,
} from '../controllers/businessProfileController.js';

const businessProfileRouter = express.Router();

businessProfileRouter.use(requireAuth);


// multer setup
const storage = multer.diskStorage({
    destination: (req, file, cb) =>{
        cb(null, ensureUploadDir());
    },
    filename:(req, file, cb)=>{
       const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
       const ext = path.extname(file.originalname);
       cb(null, `business-${unique}${ext}`);
    },

});

const upload = multer({storage});

const uploadFields = upload.fields([
    {name: "logoName", maxCount:1},
    {name: "stampName", maxCount:1},
    {name: "signatureNameMeta", maxCount:1},
    {name: "logo", maxCount:1},
    {name: "stamp", maxCount:1},
    {name: "signature", maxCount:1},
]);

// list all profiles for the account
businessProfileRouter.get("/", listBusinessProfiles);

// default profile (backwards compatible)
businessProfileRouter.get("/me", getMyBusinessProfile);

// create
businessProfileRouter.post("/", uploadFields, createBusinessProfile);

// update
businessProfileRouter.put("/:id", uploadFields, updateBusinessProfile);

// delete
businessProfileRouter.delete("/:id", deleteBusinessProfile);

// mark as default
businessProfileRouter.post("/:id/default", setDefaultBusinessProfile);

export default businessProfileRouter;