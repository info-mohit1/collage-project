import { AppShell } from "@/components/layout/AppShell";
import { 
  useGetDashboardSummary, 
  useGetTaskStatusBreakdown,
  useGetDepartmentLoad,
  useGetAttendanceTrend,
  useGetRecentActivity
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, CheckSquare, Clock, Activity, UserCheck, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line, AreaChart, Area } from "recharts";

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: taskBreakdown, isLoading: loadingTasks } = useGetTaskStatusBreakdown();
  const { data: deptLoad, isLoading: loadingDepts } = useGetDepartmentLoad();
  const { data: attendanceTrend, isLoading: loadingTrend } = useGetAttendanceTrend();
  const { data: activity, isLoading: loadingActivity } = useGetRecentActivity();

  return (
    <AppShell title="Dashboard">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard 
          title="Total Employees" 
          value={summary?.totalEmployees} 
          icon={Users} 
          loading={loadingSummary} 
        />
        <MetricCard 
          title="Active Employees" 
          value={summary?.activeEmployees} 
          icon={UserCheck} 
          loading={loadingSummary} 
        />
        <MetricCard 
          title="Pending Tasks" 
          value={summary?.tasksPending} 
          icon={AlertCircle} 
          loading={loadingSummary} 
        />
        <MetricCard 
          title="Clocked In Now" 
          value={summary?.clockedInNow} 
          icon={Clock} 
          loading={loadingSummary} 
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Task Status</CardTitle>
            <CardDescription>Current breakdown of all tasks</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {loadingTasks ? <Skeleton className="w-full h-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={taskBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="status"
                  >
                    {taskBreakdown?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Attendance Trend</CardTitle>
            <CardDescription>Clock-ins over the last 7 days</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {loadingTrend ? <Skeleton className="w-full h-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={attendanceTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorClockIns" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                  <YAxis tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                  <RechartsTooltip />
                  <Area type="monotone" dataKey="clockIns" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorClockIns)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Department Load</CardTitle>
            <CardDescription>Task distribution by department</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {loadingDepts ? <Skeleton className="w-full h-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptLoad} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="department" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                  <YAxis tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                  <RechartsTooltip />
                  <Bar dataKey="pending" stackId="a" fill={COLORS[0]} radius={[0, 0, 4, 4]} />
                  <Bar dataKey="ongoing" stackId="a" fill={COLORS[1]} />
                  <Bar dataKey="completed" stackId="a" fill={COLORS[2]} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingActivity ? <Skeleton className="w-full h-[300px]" /> : (
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                {activity?.map((item) => (
                  <div key={item.id} className="flex gap-3 relative pb-4 last:pb-0">
                    <div className="absolute left-1.5 top-5 bottom-[-1rem] w-px bg-border last:hidden" />
                    <div className="size-3 mt-1.5 rounded-full bg-primary/20 border-2 border-primary z-10 shrink-0" />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">{item.message}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(item.occurredAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

function MetricCard({ title, value, icon: Icon, loading }: any) {
  return (
    <Card>
      <CardContent className="p-6 flex items-center gap-4">
        <div className="size-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
          <Icon className="size-6 text-primary" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          {loading ? (
            <Skeleton className="h-8 w-16 mt-1" />
          ) : (
            <h3 className="text-2xl font-bold mt-1">{value ?? 0}</h3>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
