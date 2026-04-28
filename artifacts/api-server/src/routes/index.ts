import { Router, type IRouter } from "express";
import healthRouter from "./health";
import employeesRouter from "./employees";
import tasksRouter from "./tasks";
import attendanceRouter from "./attendance";
import dashboardRouter from "./dashboard";
import notificationsRouter from "./notifications";

const router: IRouter = Router();

router.use(healthRouter);
router.use(employeesRouter);
router.use(tasksRouter);
router.use(attendanceRouter);
router.use(dashboardRouter);
router.use(notificationsRouter);

export default router;
