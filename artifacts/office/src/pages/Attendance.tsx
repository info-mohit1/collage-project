import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useListEmployees,
  useListAttendanceEntries,
  useListActiveAttendance,
  useClockIn,
  useClockOut,
  getListAttendanceEntriesQueryKey,
  getListActiveAttendanceQueryKey,
  getGetDashboardSummaryQueryKey
} from "@workspace/api-client-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Clock, LogOut, LogIn, ArrowRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function Attendance() {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: employees } = useListEmployees();
  const { data: activeAttendance, isLoading: loadingActive } = useListActiveAttendance();
  const { data: history, isLoading: loadingHistory } = useListAttendanceEntries({ limit: 20 });

  const clockInMutation = useClockIn({
    mutation: {
      onSuccess: () => {
        refreshQueries();
        setSelectedEmployeeId("");
        toast({ title: "Clocked in successfully" });
      },
      onError: () => toast({ title: "Failed to clock in", variant: "destructive" })
    }
  });

  const clockOutMutation = useClockOut({
    mutation: {
      onSuccess: () => {
        refreshQueries();
        toast({ title: "Clocked out successfully" });
      },
      onError: () => toast({ title: "Failed to clock out", variant: "destructive" })
    }
  });

  const refreshQueries = () => {
    queryClient.invalidateQueries({ queryKey: getListAttendanceEntriesQueryKey() });
    queryClient.invalidateQueries({ queryKey: getListActiveAttendanceQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
  };

  const handleClockIn = () => {
    if (!selectedEmployeeId) return;
    clockInMutation.mutate({ data: { employeeId: parseInt(selectedEmployeeId) } });
  };

  const handleClockOut = (employeeId: number) => {
    clockOutMutation.mutate({ data: { employeeId } });
  };

  // Filter out employees who are already clocked in for the dropdown
  const availableEmployees = employees?.filter(
    emp => emp.status === 'active' && !activeAttendance?.some(active => active.employeeId === emp.id)
  );

  return (
    <AppShell title="Attendance Portal">
      <div className="grid md:grid-cols-3 gap-6">
        {/* Clock In Widget */}
        <Card className="md:col-span-1 border-primary/20 shadow-md">
          <CardHeader className="bg-primary/5 border-b pb-6">
            <div className="size-12 bg-primary text-primary-foreground rounded-xl flex items-center justify-center mb-4">
              <Clock className="size-6" />
            </div>
            <CardTitle>Clock In Terminal</CardTitle>
            <CardDescription>Select your name to start your shift.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Employee</label>
              <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                <SelectTrigger className="h-12 text-base">
                  <SelectValue placeholder="Who are you?" />
                </SelectTrigger>
                <SelectContent>
                  {availableEmployees?.map(emp => (
                    <SelectItem key={emp.id} value={emp.id.toString()}>
                      {emp.name} ({emp.department})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <Button 
              className="w-full h-12 text-base font-semibold" 
              onClick={handleClockIn}
              disabled={!selectedEmployeeId || clockInMutation.isPending}
            >
              <LogIn className="mr-2 size-5" /> 
              {clockInMutation.isPending ? "Clocking In..." : "Clock In Now"}
            </Button>
          </CardContent>
        </Card>

        {/* Currently Clocked In */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Active Shifts</span>
              <Badge variant="secondary" className="font-normal text-sm px-3">
                {activeAttendance?.length || 0} Online
              </Badge>
            </CardTitle>
            <CardDescription>Employees currently working in the office.</CardDescription>
          </CardHeader>
          <CardContent>
            {loadingActive ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : activeAttendance?.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                <Clock className="size-8 mx-auto mb-3 opacity-20" />
                <p>No one is currently clocked in.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {activeAttendance?.map(entry => (
                  <div key={entry.id} className="flex items-center justify-between p-4 rounded-lg border bg-card shadow-sm">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-10 border border-primary/20">
                        <AvatarFallback className="bg-primary/10 text-primary font-medium">
                          {entry.employeeName?.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-sm">{entry.employeeName}</div>
                        <div className="text-xs text-muted-foreground flex items-center mt-0.5">
                          <ArrowRight className="size-3 mr-1 text-primary" />
                          In at {new Date(entry.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      onClick={() => handleClockOut(entry.employeeId)}
                      disabled={clockOutMutation.isPending}
                    >
                      <LogOut className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* History Log */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity Log</CardTitle>
          <CardDescription>Latest clock-ins and clock-outs across the organization.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Clock In</TableHead>
                  <TableHead>Clock Out</TableHead>
                  <TableHead className="text-right">Duration</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingHistory ? (
                  <TableRow><TableCell colSpan={5} className="h-24 text-center"><Skeleton className="h-6 w-full max-w-sm mx-auto"/></TableCell></TableRow>
                ) : history?.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground">No attendance history found.</TableCell></TableRow>
                ) : (
                  history?.map(entry => (
                    <TableRow key={entry.id}>
                      <TableCell className="font-medium">{entry.employeeName}</TableCell>
                      <TableCell>{new Date(entry.clockIn).toLocaleDateString()}</TableCell>
                      <TableCell className="text-primary">{new Date(entry.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</TableCell>
                      <TableCell>
                        {entry.clockOut ? (
                          <span className="text-muted-foreground">{new Date(entry.clockOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        ) : (
                          <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">Active</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {entry.durationMinutes ? `${Math.floor(entry.durationMinutes / 60)}h ${entry.durationMinutes % 60}m` : '-'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
