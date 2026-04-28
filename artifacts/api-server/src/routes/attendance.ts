import { Router, type IRouter } from "express";
import { db, attendanceTable, employeesTable } from "@workspace/db";
import {
  ClockInBody,
  ClockOutBody,
  ListAttendanceEntriesQueryParams,
} from "@workspace/api-zod";
import { and, desc, eq, isNull } from "drizzle-orm";

const router: IRouter = Router();

function shape(row: {
  id: number;
  employeeId: number;
  clockIn: Date;
  clockOut: Date | null;
  employeeName: string | null;
}) {
  const durationMinutes = row.clockOut
    ? Math.max(
        0,
        Math.round((row.clockOut.getTime() - row.clockIn.getTime()) / 60000),
      )
    : null;
  return { ...row, durationMinutes };
}

router.get("/attendance/entries", async (req, res) => {
  const { employeeId, limit } = ListAttendanceEntriesQueryParams.parse(
    req.query,
  );
  const conditions = [];
  if (employeeId !== undefined && employeeId !== null) {
    conditions.push(eq(attendanceTable.employeeId, employeeId));
  }
  const where = conditions.length ? and(...conditions) : undefined;
  const rows = await db
    .select({
      id: attendanceTable.id,
      employeeId: attendanceTable.employeeId,
      clockIn: attendanceTable.clockIn,
      clockOut: attendanceTable.clockOut,
      employeeName: employeesTable.name,
    })
    .from(attendanceTable)
    .leftJoin(
      employeesTable,
      eq(employeesTable.id, attendanceTable.employeeId),
    )
    .where(where)
    .orderBy(desc(attendanceTable.clockIn))
    .limit(limit ?? 50);
  res.json(rows.map(shape));
});

router.post("/attendance/clock-in", async (req, res) => {
  const { employeeId } = ClockInBody.parse(req.body);
  // Close any open entries for safety
  await db
    .update(attendanceTable)
    .set({ clockOut: new Date() })
    .where(
      and(
        eq(attendanceTable.employeeId, employeeId),
        isNull(attendanceTable.clockOut),
      ),
    );
  const [inserted] = await db
    .insert(attendanceTable)
    .values({ employeeId })
    .returning();
  const [emp] = await db
    .select({ name: employeesTable.name })
    .from(employeesTable)
    .where(eq(employeesTable.id, employeeId));
  res.json(
    shape({
      id: inserted.id,
      employeeId: inserted.employeeId,
      clockIn: inserted.clockIn,
      clockOut: inserted.clockOut,
      employeeName: emp?.name ?? null,
    }),
  );
});

router.post("/attendance/clock-out", async (req, res) => {
  const { employeeId } = ClockOutBody.parse(req.body);
  const [open] = await db
    .select()
    .from(attendanceTable)
    .where(
      and(
        eq(attendanceTable.employeeId, employeeId),
        isNull(attendanceTable.clockOut),
      ),
    )
    .orderBy(desc(attendanceTable.clockIn))
    .limit(1);
  if (!open) {
    res.status(400).json({ error: "Employee is not currently clocked in" });
    return;
  }
  const [updated] = await db
    .update(attendanceTable)
    .set({ clockOut: new Date() })
    .where(eq(attendanceTable.id, open.id))
    .returning();
  const [emp] = await db
    .select({ name: employeesTable.name })
    .from(employeesTable)
    .where(eq(employeesTable.id, employeeId));
  res.json(
    shape({
      id: updated.id,
      employeeId: updated.employeeId,
      clockIn: updated.clockIn,
      clockOut: updated.clockOut,
      employeeName: emp?.name ?? null,
    }),
  );
});

router.get("/attendance/active", async (_req, res) => {
  const rows = await db
    .select({
      id: attendanceTable.id,
      employeeId: attendanceTable.employeeId,
      clockIn: attendanceTable.clockIn,
      clockOut: attendanceTable.clockOut,
      employeeName: employeesTable.name,
    })
    .from(attendanceTable)
    .leftJoin(
      employeesTable,
      eq(employeesTable.id, attendanceTable.employeeId),
    )
    .where(isNull(attendanceTable.clockOut))
    .orderBy(desc(attendanceTable.clockIn));
  res.json(rows.map(shape));
});

export default router;
