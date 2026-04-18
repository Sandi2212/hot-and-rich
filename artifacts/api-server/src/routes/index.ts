import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import auditsRouter from "./audits";
import checkinsRouter from "./checkins";
import briefsRouter from "./briefs";
import reviewsRouter from "./reviews";
import progressRouter from "./progress";
import openaiRouter from "./openai";
import goalsAiRouter from "./goals-ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(auditsRouter);
router.use(checkinsRouter);
router.use(briefsRouter);
router.use(reviewsRouter);
router.use(progressRouter);
router.use(openaiRouter);
router.use(goalsAiRouter);

export default router;
