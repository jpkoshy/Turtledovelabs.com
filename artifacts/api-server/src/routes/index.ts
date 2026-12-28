import stripeRouter from "./stripe";
import { json, urlencoded, Router, type IRouter } from "express";
import healthRouter from "./health";
import contactRouter from "./contact";

const router: IRouter = Router();

// Contact must enforce its smaller JSON limit before the default parsers.
router.use(contactRouter);
router.use(json());
router.use(urlencoded({ extended: true }));
router.use(healthRouter);
router.use(stripeRouter);

export default router;
