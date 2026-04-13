"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  LayoutDashboard,
  Target,
  BookOpen,
  Award,
  FolderGit2,
  GitBranch,
  Lightbulb,
  BarChart3,
  FileJson,
  Settings,
  Sun,
  Moon,
  Menu,
  TerminalSquare,
} from "lucide-react"

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Skills & Roadmap", href: "/skills", icon: Target },
  { label: "Courses", href: "/courses", icon: BookOpen },
  { label: "Certifications", href: "/certifications", icon: Award },
  { label: "Projects & Labs", href: "/projects", icon: FolderGit2 },
  { label: "GitHub", href: "/github", icon: GitBranch },
  { label: "Recommendations", href: "/recommendations", icon: Lightbulb },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Import / Export", href: "/import-export", icon: FileJson },
  { label: "Settings", href: "/settings", icon: Settings },
]

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname.startsWith(href)
}

function NavContent({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {navItems.map((item) => {
        const active = isActive(pathname, item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            <item.icon className="size-4 shrink-0" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme()

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => {
        // `resolvedTheme` is often undefined on first paint; `?? "light"` then always chose "dark"
        // and you could never switch to light. Use the real <html> class + stored theme as fallback.
        const docHasDark = document.documentElement.classList.contains("dark")
        const looksDark =
          docHasDark ||
          resolvedTheme === "dark" ||
          (theme === "system" &&
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches)
        setTheme(looksDark ? "light" : "dark")
      }}
      className="relative z-10 w-full justify-start gap-3 px-3 text-muted-foreground hover:text-foreground"
    >
      <span className="relative flex size-4 shrink-0 items-center justify-center">
        <Sun className="size-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute size-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
      </span>
      <span>Toggle theme</span>
    </Button>
  )
}

function Sidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-[100] hidden w-64 flex-col border-r bg-card lg:flex">
      <div className="flex h-14 items-center gap-2.5 border-b px-5">
        <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <TerminalSquare className="size-4" />
        </div>
        <span className="text-base font-semibold tracking-tight">LearnOps</span>
      </div>

      <div className="flex flex-1 flex-col gap-2 overflow-y-auto py-3">
        <NavContent pathname={pathname} />
      </div>

      <div className="border-t px-3 py-3">
        <ThemeToggle />
      </div>
    </aside>
  )
}

function MobileNav({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" />}>
        <Menu className="size-5" />
        <span className="sr-only">Open menu</span>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0">
        <SheetHeader className="border-b px-5">
          <SheetTitle className="flex items-center gap-2.5">
            <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <TerminalSquare className="size-4" />
            </div>
            LearnOps
          </SheetTitle>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-2 overflow-y-auto py-3">
          <NavContent pathname={pathname} onNavigate={() => setOpen(false)} />
        </div>
        <div className="border-t px-3 py-3">
          <ThemeToggle />
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <div className="flex min-h-dvh">
      <Sidebar pathname={pathname} />

      <div className="flex flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-sm lg:px-6">
          <MobileNav pathname={pathname} />
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <TerminalSquare className="size-4" />
            </div>
            <span className="text-sm font-semibold">LearnOps</span>
          </div>
        </header>

        <main className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
