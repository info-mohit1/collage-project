import { integer, pgTable, serial, timestamp } from "drizzle-orm/pg-core";
import { employeesTable } from "./employees";

export const attendanceTable = pgTable("attendance", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id")
    .notNull()
    .references(() => employeesTable.id, { onDelete: "cascade" }),
  clockIn: timestamp("clock_in", { withTimezone: true })
    .notNull()
    .defaultNow(),
  clockOut: timestamp("clock_out", { withTimezone: true }),
});

export type Attendance = typeof attendanceTable.$inferSelect;
export type InsertAttendance = typeof attendanceTable.$inferInsert;
