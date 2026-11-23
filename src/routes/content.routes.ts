import { Router } from "express";
import * as contentController from "../controllers/content.controller";

const router = Router();

router.get("/:key", contentController.get);

export default router;
