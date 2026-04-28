import { Router, type IRouter } from "express";
import { db, tasksTable } from "@workspace/db";
import {
  CreateTaskBody,
  DeleteTaskParams,
  GetTaskParams,
  ListTasksQueryParams,
  UpdateTaskBody,
  UpdateTaskParams,
} from "@workspace/api-zod";
import { and, desc, eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/tasks", async (req, res) => {
  const { status, assigneeId } = ListTasksQueryParams.parse(req.query);
  const conditions = [];
  if (status) conditions.push(eq(tasksTable.status, status));
  if (assigneeId !== undefined && assigneeId !== null) {
    conditions.push(eq(tasksTable.assigneeId, assigneeId));
  }
  const where = conditions.length ? and(...conditions) : undefined;
  const rows = await db
    .select()
    .from(tasksTable)
    .where(where)
    .orderBy(desc(tasksTable.createdAt));
  res.json(rows);
});

router.post("/tasks", async (req, res) => {
  const body = CreateTaskBody.parse(req.body);
  const [row] = await db
    .insert(tasksTable)
    .values({
      title: body.title,
      description: body.description ?? null,
      status: body.status ?? "pending",
      priority: body.priority ?? "medium",
      assigneeId: body.assigneeId ?? null,
      dueDate: body.dueDate ?? null,
    })
    .returning();
  res.status(201).json(row);
});

router.get("/tasks/:id", async (req, res) => {
  const { id } = GetTaskParams.parse(req.params);
  const [row] = await db
    .select()
    .from(tasksTable)
    .where(eq(tasksTable.id, id));
  if (!row) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  res.json(row);
});

router.patch("/tasks/:id", async (req, res) => {
  const { id } = UpdateTaskParams.parse(req.params);
  const body = UpdateTaskBody.parse(req.body);
  const [row] = await db
    .update(tasksTable)
    .set({
      ...(body.title !== undefined && { title: body.title }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.status !== undefined && { status: body.status }),
      ...(body.priority !== undefined && { priority: body.priority }),
      ...(body.assigneeId !== undefined && { assigneeId: body.assigneeId }),
      ...(body.dueDate !== undefined && { dueDate: body.dueDate }),
    })
    .where(eq(tasksTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  res.json(row);
});

router.delete("/tasks/:id", async (req, res) => {
  const { id } = DeleteTaskParams.parse(req.params);
  await db.delete(tasksTable).where(eq(tasksTable.id, id));
  res.status(204).send();
});

export default router;
