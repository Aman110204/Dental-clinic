import { Router } from "express";
import * as c from "../../controllers/cms.controller";

const router = Router();

router.get("/",                              c.getCmsContent);
router.put("/home",                          c.updateHomePage);
router.put("/treatment",                     c.updateTreatmentPage);
router.put("/doctor",                        c.updateDoctorPage);
router.put("/about",                         c.updateAboutPage);
router.put("/contact",                       c.updateContactPage);
router.put("/reviews",                       c.updateReviewsMeta);        // section title/subtitle only
router.patch("/reviews/:reviewId/approve",   c.approveReview);            // approve patient review
router.delete("/reviews/:reviewId",          c.deleteReview);             // delete review

export default router;
