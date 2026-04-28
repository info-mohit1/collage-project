import { Router, type IRouter } from "express";
import { db, employeesTable } from "@workspace/db";
import {
  CreateEmployeeBody,
  DeleteEmployeeParams,
  GetEmployeeParams,
  ListEmployeesQueryParams,
  UpdateEmployeeBody,
  UpdateEmployeeParams,
} from "@workspace/api-zod";
import { and, desc, eq, ilike, or } from "drizzle-orm";

const router: IRouter = Router();

router.get("/employees", async (req, res) => {
  const { search, department } = ListEmployeesQueryParams.parse(req.query);
  const conditions = [];
  if (search) {
    conditions.push(
      or(
        ilike(employeesTable.name, `%${search}%`),
        ilike(employeesTable.email, `%${search}%`),
        ilike(employeesTable.role, `%${search}%`),
      ),
    );
  }
  if (department) {
    conditions.push(eq(employeesTable.department, department));
  }
  const where = conditions.length ? and(...conditions) : undefined;
  const rows = await db
    .select()
    .from(employeesTable)
    .where(where)
    .orderBy(desc(employeesTable.joinedAt));
  res.json(rows);
});

router.post("/employees", async (req, res) => {
  const body = CreateEmployeeBody.parse(req.body);
  const [row] = await db
    .insert(employeesTable)
    .values({
      name: body.name,
      email: body.email,
      role: body.role,
      department: body.department,
      phone: body.phone ?? null,
      status: body.status ?? "active",
    })
    .returning();
  res.status(201).json(row);
});

router.get("/employees/:id", async (req, res) => {
  const { id } = GetEmployeeParams.parse(req.params);
  const [row] = await db
    .select()
    .from(employeesTable)
    .where(eq(employeesTable.id, id));
  if (!row) {
    res.status(404).json({ error: "Employee not found" });
    return;
  }
  res.json(row);
});

router.patch("/employees/:id", async (req, res) => {
  const { id } = UpdateEmployeeParams.parse(req.params);
  const body = UpdateEmployeeBody.parse(req.body);
  const [row] = await db
    .update(employeesTable)
    .set({
      ...(body.name !== undefined && { name: body.name }),
      ...(body.email !== undefined && { email: body.email }),
      ...(body.role !== undefined && { role: body.role }),
      ...(body.department !== undefined && { department: body.department }),
      ...(body.phone !== undefined && { phone: body.phone }),
      ...(body.status !== undefined && { status: body.status }),
    })
    .where(eq(employeesTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Employee not found" });
    return;
  }
  res.json(row);
});

router.delete("/employees/:id", async (req, res) => {
  const { id } = DeleteEmployeeParams.parse(req.params);
  await db.delete(employeesTable).where(eq(employeesTable.id, id));
  res.status(204).send();
});

export default router;
