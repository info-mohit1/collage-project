import { Router, type IRouter } from "express";
import {
  db,
  attendanceTable,
  employeesTable,
  tasksTable,
} from "@workspace/db";
import { and, desc, eq, gte, isNull, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res) => {
  const [empCounts] = await db
    .select({
      total: sql<number>`count(*)::int`,
      active: sql<number>`count(*) filter (where ${employeesTable.status} = 'active')::int`,
    })
    .from(employeesTable);

  const [taskCounts] = await db
    .select({
      pending: sql<number>`count(*) filter (where ${tasksTable.status} = 'pending')::int`,
      ongoing: sql<number>`count(*) filter (where ${tasksTable.status} = 'ongoing')::int`,
      completed: sql<number>`count(*) filter (where ${tasksTable.status} = 'completed')::int`,
    })
    .from(tasksTable);

  const [activeAttendance] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(attendanceTable)
    .where(isNull(attendanceTable.clockOut));

  res.json({
    totalEmployees: empCounts?.total ?? 0,
    activeEmployees: empCounts?.active ?? 0,
    tasksPending: taskCounts?.pending ?? 0,
    tasksOngoing: taskCounts?.ongoing ?? 0,
    tasksCompleted: taskCounts?.completed ?? 0,
    clockedInNow: activeAttendance?.count ?? 0,
  });
});

router.get("/dashboard/task-status", async (_req, res) => {
  const rows = await db
    .select({
      status: tasksTable.status,
      count: sql<number>`count(*)::int`,
    })
    .from(tasksTable)
    .groupBy(tasksTable.status);
  // Ensure all statuses are present
  const map = new Map(rows.map((r) => [r.status, r.count]));
  res.json([
    { status: "pending", count: map.get("pending") ?? 0 },
    { status: "ongoing", count: map.get("ongoing") ?? 0 },
    { status: "completed", count: map.get("completed") ?? 0 },
  ]);
});

router.get("/dashboard/department-load", async (_req, res) => {
  const rows = await db
    .select({
      department: employeesTable.department,
      pending: sql<number>`count(*) filter (where ${tasksTable.status} = 'pending')::int`,
      ongoing: sql<number>`count(*) filter (where ${tasksTable.status} = 'ongoing')::int`,
      completed: sql<number>`count(*) filter (where ${tasksTable.status} = 'completed')::int`,
    })
    .from(employeesTable)
    .leftJoin(tasksTable, eq(tasksTable.assigneeId, employeesTable.id))
    .groupBy(employeesTable.department)
    .orderBy(employeesTable.department);
  res.json(rows);
});

router.get("/dashboard/attendance-trend", async (_req, res) => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const rows = await db
    .select({
      date: sql<string>`to_char(${attendanceTable.clockIn}, 'YYYY-MM-DD')`,
      clockIns: sql<number>`count(*)::int`,
    })
    .from(attendanceTable)
    .where(gte(attendanceTable.clockIn, sevenDaysAgo))
    .groupBy(sql`to_char(${attendanceTable.clockIn}, 'YYYY-MM-DD')`);

  const map = new Map(rows.map((r) => [r.date, r.clockIns]));
  const result: { date: string; clockIns: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    result.push({ date: key, clockIns: map.get(key) ?? 0 });
  }
  res.json(result);
});

router.get("/dashboard/recent-activity", async (_req, res) => {
  const recentTasks = await db
    .select({
      id: tasksTable.id,
      title: tasksTable.title,
      status: tasksTable.status,
      createdAt: tasksTable.createdAt,
      assigneeId: tasksTable.assigneeId,
    })
    .from(tasksTable)
    .orderBy(desc(tasksTable.createdAt))
    .limit(8);

  const recentEmployees = await db
    .select()
    .from(employeesTable)
    .orderBy(desc(employeesTable.joinedAt))
    .limit(5);

  const recentAttendance = await db
    .select({
      id: attendanceTable.id,
      employeeId: attendanceTable.employeeId,
      employeeName: employeesTable.name,
      clockIn: attendanceTable.clockIn,
      clockOut: attendanceTable.clockOut,
    })
    .from(attendanceTable)
    .leftJoin(
      employeesTable,
      eq(employeesTable.id, attendanceTable.employeeId),
    )
    .orderBy(desc(attendanceTable.clockIn))
    .limit(8);

  type Item = {
    id: string;
    kind:
      | "task_created"
      | "task_completed"
      | "employee_joined"
      | "clock_in"
      | "clock_out";
    message: string;
    actor: string | null;
    occurredAt: Date;
  };

  const items: Item[] = [];

  for (const t of recentTasks) {
    items.push({
      id: `task-${t.id}-c`,
      kind: "task_created",
      message: `Task "${t.title}" created`,
      actor: null,
      occurredAt: t.createdAt,
    });
    if (t.status === "completed") {
      items.push({
        id: `task-${t.id}-d`,
        kind: "task_completed",
        message: `Task "${t.title}" completed`,
        actor: null,
        occurredAt: t.createdAt,
      });
    }
  }

  for (const e of recentEmployees) {
    items.push({
      id: `emp-${e.id}`,
      kind: "employee_joined",
      message: `${e.name} joined ${e.department}`,
      actor: e.name,
      occurredAt: e.joinedAt,
    });
  }

  for (const a of recentAttendance) {
    items.push({
      id: `att-${a.id}-i`,
      kind: "clock_in",
      message: `${a.employeeName ?? "An employee"} clocked in`,
      actor: a.employeeName,
      occurredAt: a.clockIn,
    });
    if (a.clockOut) {
      items.push({
        id: `att-${a.id}-o`,
        kind: "clock_out",
        message: `${a.employeeName ?? "An employee"} clocked out`,
        actor: a.employeeName,
        occurredAt: a.clockOut,
      });
    }
  }

  items.sort((a, b) => b.occurredAt.getTime() - a.occurredAt.getTime());
  res.json(items.slice(0, 12));
});

export default router;

// Silence unused import lint when applicable
void and;
