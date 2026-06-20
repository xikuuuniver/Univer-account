import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import personalInfoRouter from "./personal-info";
import securityRouter from "./security";
import privacyRouter from "./privacy";
import linkedAppsRouter from "./linked-apps";
import profileRouter from "./profile";
import activityRouter from "./activity";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(personalInfoRouter);
router.use(securityRouter);
router.use(privacyRouter);
router.use(linkedAppsRouter);
router.use(profileRouter);
router.use(activityRouter);

export default router;
