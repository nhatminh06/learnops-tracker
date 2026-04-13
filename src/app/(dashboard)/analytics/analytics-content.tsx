"use client"

import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  RadarChart,
  Radar,
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  Cell,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const COLORS = [
  "#6366f1",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
  "#ec4899",
  "#8b5cf6",
  "#14b8a6",
]

const TOOLTIP_STYLE = {
  backgroundColor: "var(--color-popover)",
  border: "1px solid var(--color-border)",
  borderRadius: "var(--radius-md)",
  fontSize: 12,
  color: "var(--color-popover-foreground)",
}

interface AnalyticsContentProps {
  categoryProgress: { name: string; progress: number }[]
  courseStatusCounts: {
    not_started: number
    in_progress: number
    completed: number
  }
  certReadiness: { name: string; readiness: number; status: string }[]
  activityOverTime: { date: string; count: number }[]
  projectStatusCounts: {
    planned: number
    in_progress: number
    completed: number
    on_hold: number
  }
  radarData: { dimension: string; value: number }[]
}

function NoData({ message = "No data available yet" }: { message?: string }) {
  return (
    <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
      {message}
    </div>
  )
}

function SkillProgressChart({
  data,
}: {
  data: { name: string; progress: number }[]
}) {
  if (data.length === 0) return <NoData message="No skills tracked yet" />

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 16, bottom: 4, left: 0 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          horizontal={false}
          stroke="var(--color-border)"
        />
        <XAxis
          type="number"
          domain={[0, 100]}
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          stroke="var(--color-muted-foreground)"
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          width={120}
          stroke="var(--color-muted-foreground)"
        />
        <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [`${v}%`, "Progress"]} />
        <Bar dataKey="progress" radius={[0, 4, 4, 0]} maxBarSize={24}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

function CourseCompletionChart({
  data,
}: {
  data: { not_started: number; in_progress: number; completed: number }
}) {
  const pieData = [
    { name: "Not Started", value: data.not_started },
    { name: "In Progress", value: data.in_progress },
    { name: "Completed", value: data.completed },
  ].filter((d) => d.value > 0)

  if (pieData.length === 0) return <NoData message="No courses added yet" />

  const colors = ["#6b7280", "#6366f1", "#22c55e"]

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={pieData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          label={({ name, value }) => `${name}: ${value}`}
          labelLine={false}
        >
          {pieData.map((entry) => (
            <Cell
              key={entry.name}
              fill={
                entry.name === "Not Started"
                  ? colors[0]
                  : entry.name === "In Progress"
                    ? colors[1]
                    : colors[2]
              }
            />
          ))}
        </Pie>
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}

function CertReadinessChart({
  data,
}: {
  data: { name: string; readiness: number; status: string }[]
}) {
  if (data.length === 0) return <NoData message="No certifications tracked yet" />

  const chartData = data.map((d, i) => ({
    ...d,
    fill: COLORS[i % COLORS.length],
  }))

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadialBarChart
        cx="50%"
        cy="50%"
        innerRadius="20%"
        outerRadius="90%"
        data={chartData}
        startAngle={180}
        endAngle={0}
      >
        <RadialBar
          dataKey="readiness"
          background={{ fill: "var(--color-muted)" }}
          cornerRadius={4}
          label={{ position: "insideStart", fill: "#fff", fontSize: 11 }}
        />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          formatter={(v) => [`${v}%`, "Readiness"]}
        />
        <Legend
          iconSize={10}
          verticalAlign="bottom"
          align="center"
        />
      </RadialBarChart>
    </ResponsiveContainer>
  )
}

function ActivityOverTimeChart({
  data,
}: {
  data: { date: string; count: number }[]
}) {
  const hasActivity = data.some((d) => d.count > 0)
  if (!hasActivity) return <NoData message="No activity in the last 30 days" />

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart
        data={data}
        margin={{ top: 4, right: 16, bottom: 4, left: -12 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="var(--color-border)"
        />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          stroke="var(--color-muted-foreground)"
          interval={4}
        />
        <YAxis
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          stroke="var(--color-muted-foreground)"
          allowDecimals={false}
        />
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Line
          type="monotone"
          dataKey="count"
          name="Activities"
          stroke="#6366f1"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

function ProjectStatusChart({
  data,
}: {
  data: {
    planned: number
    in_progress: number
    completed: number
    on_hold: number
  }
}) {
  const pieData = [
    { name: "Planned", value: data.planned },
    { name: "In Progress", value: data.in_progress },
    { name: "Completed", value: data.completed },
    { name: "On Hold", value: data.on_hold },
  ].filter((d) => d.value > 0)

  if (pieData.length === 0) return <NoData message="No projects added yet" />

  const colorMap: Record<string, string> = {
    Planned: "#6b7280",
    "In Progress": "#6366f1",
    Completed: "#22c55e",
    "On Hold": "#f59e0b",
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={pieData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          label={({ name, value }) => `${name}: ${value}`}
          labelLine={false}
        >
          {pieData.map((entry) => (
            <Cell key={entry.name} fill={colorMap[entry.name] ?? "#6b7280"} />
          ))}
        </Pie>
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}

function OverallRadarChart({
  data,
}: {
  data: { dimension: string; value: number }[]
}) {
  if (data.length === 0) return <NoData message="Start tracking to see your progress" />

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
        <PolarGrid stroke="var(--color-border)" />
        <PolarAngleAxis
          dataKey="dimension"
          tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
        />
        <PolarRadiusAxis
          angle={90}
          domain={[0, 100]}
          tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
          tickCount={5}
        />
        <Radar
          name="Progress"
          dataKey="value"
          stroke="#6366f1"
          fill="#6366f1"
          fillOpacity={0.25}
          strokeWidth={2}
        />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          formatter={(v) => [`${v}%`, "Progress"]}
        />
      </RadarChart>
    </ResponsiveContainer>
  )
}

export function AnalyticsContent({
  categoryProgress,
  courseStatusCounts,
  certReadiness,
  activityOverTime,
  projectStatusCounts,
  radarData,
}: AnalyticsContentProps) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      <Card className="md:col-span-2 xl:col-span-1">
        <CardHeader>
          <CardTitle>Skill Progress by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <SkillProgressChart data={categoryProgress} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Course Completion</CardTitle>
        </CardHeader>
        <CardContent>
          <CourseCompletionChart data={courseStatusCounts} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Certification Readiness</CardTitle>
        </CardHeader>
        <CardContent>
          <CertReadinessChart data={certReadiness} />
        </CardContent>
      </Card>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Activity Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <ActivityOverTimeChart data={activityOverTime} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Projects by Status</CardTitle>
        </CardHeader>
        <CardContent>
          <ProjectStatusChart data={projectStatusCounts} />
        </CardContent>
      </Card>

      <Card className="md:col-span-2 xl:col-span-3">
        <CardHeader>
          <CardTitle>Overall Progress Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center">
          <div className="w-full max-w-lg">
            <OverallRadarChart data={radarData} />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
