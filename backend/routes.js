import express from "express";
import { fetchCaptcha, downloadCauseLists } from "./helpers.js";

const router = express.Router();

// Get captcha
router.get("/captcha", fetchCaptcha);

// Download cause lists
router.post("/download", downloadCauseLists);

export default router;
