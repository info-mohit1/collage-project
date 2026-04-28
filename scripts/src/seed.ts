import {
  attendanceTable,
  db,
  employeesTable,
  notificationsTable,
  tasksTable,
} from "@workspace/db";

async function main() {
  // Skip if data already present
  const existing = await db.select().from(employeesTable).limit(1);
  if (existing.length > 0) {
    console.log("Seed: data already exists, skipping.");
    process.exit(0);
  }

  const now = new Date();
  const daysAgo = (n: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - n);
    return d;
  };
  const hoursAgo = (n: number) => {
    const d = new Date(now);
    d.setHours(d.getHours() - n);
    return d;
  };

  const employees = await db
    .insert(employeesTable)
    .values([
      {
        name: "Aarav Mehta",
        email: "aarav.mehta@smartoffice.io",
        role: "Engineering Manager",
        department: "Engineering",
        phone: "+1 415 555 0101",
        status: "active",
        joinedAt: daysAgo(420),
      },
      {
        name: "Priya Shah",
        email: "priya.shah@smartoffice.io",
        role: "Senior Designer",
        department: "Design",
        phone: "+1 415 555 0144",
        status: "active",
        joinedAt: daysAgo(310),
      },
      {
        name: "Marcus Wallace",
        email: "marcus.wallace@smartoffice.io",
        role: "Operations Lead",
        department: "Operations",
        phone: "+1 415 555 0182",
        status: "active",
        joinedAt: daysAgo(220),
      },
      {
        name: "Sofia Romano",
        email: "sofia.romano@smartoffice.io",
        role: "Backend Engineer",
        department: "Engineering",
        phone: "+1 415 555 0133",
        status: "active",
        joinedAt: daysAgo(180),
      },
      {
        name: "Daniel Kim",
        email: "daniel.kim@smartoffice.io",
        role: "Product Manager",
        department: "Product",
        phone: "+1 415 555 0166",
        status: "on_leave",
        joinedAt: daysAgo(540),
      },
      {
        name: "Lena Petrova",
        email: "lena.petrova@smartoffice.io",
        role: "HR Specialist",
        department: "People",
        phone: "+1 415 555 0177",
        status: "active",
        joinedAt: daysAgo(95),
      },
      {
        name: "Jamal Carter",
        email: "jamal.carter@smartoffice.io",
        role: "Frontend Engineer",
        department: "Engineering",
        phone: "+1 415 555 0125",
        status: "active",
        joinedAt: daysAgo(45),
      },
      {
        name: "Hannah Becker",
        email: "hannah.becker@smartoffice.io",
        role: "Marketing Lead",
        department: "Marketing",
        phone: "+1 415 555 0193",
        status: "active",
        joinedAt: daysAgo(28),
      },
    ])
    .returning();

  const byName = (n: string) => employees.find((e) => e.name === n)!;

  await db.insert(tasksTable).values([
    {
      title: "Migrate payroll spreadsheets to the new portal",
      description:
        "Move all manual payroll Excel sheets from Q1 into the integrated payroll module.",
      status: "ongoing",
      priority: "high",
      assigneeId: byName("Marcus Wallace").id,
      dueDate: daysAgo(-3),
      createdAt: daysAgo(5),
    },
    {
      title: "Onboard 3 new engineering hires",
      description: "Workstation setup, accounts, and orientation kits.",
      status: "pending",
      priority: "medium",
      assigneeId: byName("Lena Petrova").id,
      dueDate: daysAgo(-7),
      createdAt: daysAgo(2),
    },
    {
      title: "Quarterly OKR review prep",
      description: "Compile team OKRs and rollups for the all-hands.",
      status: "pending",
      priority: "high",
      assigneeId: byName("Daniel Kim").id,
      dueDate: daysAgo(-10),
      createdAt: daysAgo(1),
    },
    {
      title: "Redesign attendance dashboard",
      description: "New widgets for the live attendance portal.",
      status: "ongoing",
      priority: "medium",
      assigneeId: byName("Priya Shah").id,
      dueDate: daysAgo(-5),
      createdAt: daysAgo(4),
    },
    {
      title: "Roll out single sign-on for office tools",
      description: "Pilot SSO across HR, payroll, and the task board.",
      status: "ongoing",
      priority: "high",
      assigneeId: byName("Aarav Mehta").id,
      dueDate: daysAgo(-14),
      createdAt: daysAgo(7),
    },
    {
      title: "Audit access permissions for terminated accounts",
      description: "Cross-check directory against HR exits.",
      status: "completed",
      priority: "high",
      assigneeId: byName("Sofia Romano").id,
      dueDate: daysAgo(2),
      createdAt: daysAgo(11),
    },
    {
      title: "Launch internal newsletter automation",
      description: "Replace manual Word-doc newsletter with templates.",
      status: "completed",
      priority: "low",
      assigneeId: byName("Hannah Becker").id,
      dueDate: daysAgo(4),
      createdAt: daysAgo(14),
    },
    {
      title: "Refresh meeting room booking workflow",
      description: "Replace shared Excel with the new booking integration.",
      status: "pending",
      priority: "low",
      assigneeId: byName("Marcus Wallace").id,
      dueDate: daysAgo(-21),
      createdAt: daysAgo(0),
    },
    {
      title: "Build employee directory search",
      status: "ongoing",
      priority: "medium",
      assigneeId: byName("Jamal Carter").id,
      dueDate: daysAgo(-4),
      createdAt: daysAgo(3),
    },
    {
      title: "Document AI integration roadmap",
      description:
        "Draft the future-scope plan for AI-assisted reporting and chat.",
      status: "pending",
      priority: "medium",
      assigneeId: byName("Daniel Kim").id,
      dueDate: daysAgo(-18),
      createdAt: daysAgo(6),
    },
    {
      title: "Quarterly engagement survey wrap-up",
      status: "completed",
      priority: "medium",
      assigneeId: byName("Lena Petrova").id,
      createdAt: daysAgo(20),
    },
  ]);

  // Attendance: spread across the past 7 days
  const attendanceRows: {
    employeeId: number;
    clockIn: Date;
    clockOut: Date | null;
  }[] = [];

  for (let d = 6; d >= 1; d--) {
    const sample = [
      "Aarav Mehta",
      "Priya Shah",
      "Marcus Wallace",
      "Sofia Romano",
      "Lena Petrova",
      "Jamal Carter",
      "Hannah Becker",
    ];
    const count = 4 + ((d * 3) % 4);
    for (let i = 0; i < count; i++) {
      const emp = byName(sample[(d + i) % sample.length]);
      const inTime = new Date(daysAgo(d));
      inTime.setHours(8 + ((i + d) % 3), 30 + ((i * 7) % 30), 0, 0);
      const outTime = new Date(inTime);
      outTime.setHours(outTime.getHours() + 8 + ((i + d) % 2));
      attendanceRows.push({
        employeeId: emp.id,
        clockIn: inTime,
        clockOut: outTime,
      });
    }
  }

  // Today: a couple still clocked in (no clockOut)
  attendanceRows.push({
    employeeId: byName("Aarav Mehta").id,
    clockIn: hoursAgo(3),
    clockOut: null,
  });
  attendanceRows.push({
    employeeId: byName("Priya Shah").id,
    clockIn: hoursAgo(2),
    clockOut: null,
  });
  attendanceRows.push({
    employeeId: byName("Sofia Romano").id,
    clockIn: hoursAgo(5),
    clockOut: null,
  });
  // And one finished today
  attendanceRows.push({
    employeeId: byName("Hannah Becker").id,
    clockIn: hoursAgo(9),
    clockOut: hoursAgo(1),
  });

  await db.insert(attendanceTable).values(attendanceRows);

  await db.insert(notificationsTable).values([
    {
      title: "Payroll migration update",
      body: "Marcus moved 3 more sheets into the integrated payroll module.",
      kind: "info",
      read: false,
      createdAt: hoursAgo(1),
    },
    {
      title: "New hire alert",
      body: "Hannah Becker joined Marketing this week.",
      kind: "success",
      read: false,
      createdAt: hoursAgo(6),
    },
    {
      title: "Pending approval",
      body: "OKR review prep is awaiting sign-off from Daniel.",
      kind: "warning",
      read: false,
      createdAt: hoursAgo(20),
    },
    {
      title: "Attendance summary",
      body: "Yesterday's clock-ins are now available in Reports.",
      kind: "info",
      read: true,
      createdAt: daysAgo(1),
    },
    {
      title: "AI roadmap draft posted",
      body: "Review the future-scope document for AI integration.",
      kind: "info",
      read: false,
      createdAt: daysAgo(2),
    },
  ]);

  console.log(
    `Seed complete: ${employees.length} employees, ${attendanceRows.length} attendance entries.`,
  );
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
