import { Router } from "express";
import * as productController from "../controllers/product.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { staffMiddleware } from "../middlewares/staff.middleware";

const router = Router();

router.use(authMiddleware, staffMiddleware);

router.get("/products", productController.internalList);
router.get("/products/:slug", productController.internalGet);

export default router;
