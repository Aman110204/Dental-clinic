import { Router } from "express";
import * as c from "../../controllers/super.controller";

const router = Router();

router.get("/", c.getPlatformAnalytics);

export default router;
