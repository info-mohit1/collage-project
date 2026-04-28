import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, LayoutDashboard, Zap, Shield, CheckCircle2 } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <header className="h-20 border-b flex items-center justify-between px-6 lg:px-12">
        <div className="flex items-center gap-2 font-bold text-xl text-primary">
          <div className="size-8 bg-primary rounded-md flex items-center justify-center text-primary-foreground">
            SO
          </div>
          Smart Office
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors hidden sm:block">
            Sign In
          </Link>
          <Link href="/dashboard">
            <Button>
              Go to Dashboard <ArrowRight className="ml-2 size-4" />
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="py-24 px-6 text-center max-w-4xl mx-auto space-y-8">
          <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-balance">
            Replace Manual Chaos with <span className="text-primary">Digital Clarity.</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Say goodbye to endless Excel sheets and lost Word documents. Smart Office is the integrated cockpit for modern teams.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <Link href="/dashboard">
              <Button size="lg" className="h-12 px-8 text-base">
                Explore the Platform
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="h-12 px-8 text-base">
              Watch Demo
            </Button>
          </div>
        </section>

        {/* Features */}
        <section className="py-24 bg-muted/50 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16 space-y-4">
              <h2 className="text-3xl font-bold">Everything you need in one place.</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">Manage employees, track tasks, monitor attendance, and generate reports without switching tabs.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-card p-6 rounded-xl border shadow-sm space-y-4">
                <div className="size-12 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                  <LayoutDashboard className="size-6" />
                </div>
                <h3 className="text-xl font-semibold">Centralized Dashboard</h3>
                <p className="text-muted-foreground">Get a bird's eye view of your entire organization at a glance.</p>
              </div>
              <div className="bg-card p-6 rounded-xl border shadow-sm space-y-4">
                <div className="size-12 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                  <Zap className="size-6" />
                </div>
                <h3 className="text-xl font-semibold">Real-time Task Tracking</h3>
                <p className="text-muted-foreground">Kanban boards to manage workflow, assign tasks, and track progress effortlessly.</p>
              </div>
              <div className="bg-card p-6 rounded-xl border shadow-sm space-y-4">
                <div className="size-12 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                  <Shield className="size-6" />
                </div>
                <h3 className="text-xl font-semibold">Secure Directory</h3>
                <p className="text-muted-foreground">Manage employee records, roles, and statuses in a secure, digital format.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Roadmap */}
        <section className="py-24 px-6 max-w-4xl mx-auto">
          <div className="space-y-4 text-center mb-12">
            <h2 className="text-3xl font-bold">Roadmap & Future Scope</h2>
            <p className="text-muted-foreground">We are constantly evolving. Here is what's coming next.</p>
          </div>
          <div className="space-y-8">
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="size-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                  <CheckCircle2 className="size-5" />
                </div>
                <div className="w-px h-full bg-border my-2"></div>
              </div>
              <div className="pb-8">
                <h4 className="text-xl font-semibold mb-2">Phase 1: Foundation (Current)</h4>
                <p className="text-muted-foreground">Core directory, task management, basic attendance tracking, and essential reporting.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="size-8 rounded-full border-2 border-primary text-primary flex items-center justify-center font-bold text-sm">
                  2
                </div>
                <div className="w-px h-full bg-border my-2"></div>
              </div>
              <div className="pb-8">
                <h4 className="text-xl font-semibold mb-2">Phase 2: AI Integration (Planned)</h4>
                <p className="text-muted-foreground">Smart task assignment, predictive workload analysis, and automated summary generation using LLMs.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="size-8 rounded-full bg-muted text-muted-foreground border flex items-center justify-center font-bold text-sm">
                  3
                </div>
              </div>
              <div>
                <h4 className="text-xl font-semibold mb-2">Phase 3: Advanced Integrations</h4>
                <p className="text-muted-foreground">Seamless syncing with payroll systems, Google Workspace, and enterprise SSO.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 border-t text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} Smart Office Management System. All rights reserved.</p>
      </footer>
    </div>
  );
}
