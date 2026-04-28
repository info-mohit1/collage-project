import { AppShell } from "@/components/layout/AppShell";
import { 
  useGetTaskStatusBreakdown,
  useGetDepartmentLoad,
  useGetAttendanceTrend,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area, ComposedChart, Line
} from "recharts";

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function Reports() {
  const { data: taskBreakdown, isLoading: loadingTasks } = useGetTaskStatusBreakdown();
  const { data: deptLoad, isLoading: loadingDepts } = useGetDepartmentLoad();
  const { data: attendanceTrend, isLoading: loadingTrend } = useGetAttendanceTrend();

  return (
    <AppShell title="Analytics & Reports">
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Task Breakdown */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Task Completion Status</CardTitle>
            <CardDescription>Overall distribution of task states across all teams.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[350px]">
            {loadingTasks ? <Skeleton className="w-full h-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={taskBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={2}
                    dataKey="count"
                    nameKey="status"
                    stroke="none"
                  >
                    {taskBreakdown?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Legend verticalAlign="bottom" height={36} formatter={(value) => <span className="capitalize">{value}</span>} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Department Load */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Department Workload</CardTitle>
            <CardDescription>Tasks grouped by department and status.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 min-h-[350px]">
            {loadingDepts ? <Skeleton className="w-full h-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptLoad} margin={{ top: 20, right: 30, left: -10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="department" tick={{fontSize: 12}} tickLine={false} axisLine={false} dy={10} />
                  <YAxis tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                  <Bar dataKey="pending" name="Pending" stackId="a" fill={COLORS[0]} radius={[0, 0, 4, 4]} />
                  <Bar dataKey="ongoing" name="Ongoing" stackId="a" fill={COLORS[1]} />
                  <Bar dataKey="completed" name="Completed" stackId="a" fill={COLORS[2]} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Attendance Trend Full Width */}
      <Card>
        <CardHeader>
          <CardTitle>Workforce Activity Trend</CardTitle>
          <CardDescription>Daily clock-in volume over the tracking period.</CardDescription>
        </CardHeader>
        <CardContent className="h-[400px]">
          {loadingTrend ? <Skeleton className="w-full h-full" /> : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={attendanceTrend} margin={{ top: 20, right: 30, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS[0]} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={COLORS[0]} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{fontSize: 12}} tickLine={false} axisLine={false} dy={10} />
                <YAxis tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }}
                />
                <Area type="monotone" dataKey="clockIns" name="Clock-ins" fillOpacity={1} fill="url(#colorTrend)" stroke="none" />
                <Line type="monotone" dataKey="clockIns" name="Clock-ins Line" stroke={COLORS[0]} strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: 'hsl(var(--card))' }} activeDot={{ r: 6 }} />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
