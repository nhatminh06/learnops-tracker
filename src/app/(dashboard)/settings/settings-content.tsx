"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Loader2, Save, User, GitBranch, Target, Bell, Palette, Info } from "lucide-react";
import { toast } from "sonner";
import { updateSettings } from "@/lib/services/settings";

interface Props {
  settings: {
    id: string;
    displayName: string;
    email: string | null;
    githubUsername: string | null;
    avatarUrl: string | null;
    preferredFocus: string | null;
    targetCertPath: string | null;
    weeklyGoalHours: number;
    reminderEnabled: boolean;
    reminderFrequency: string;
    theme: string;
  };
}

export function SettingsContent({ settings }: Props) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    displayName: settings.displayName,
    email: settings.email || "",
    githubUsername: settings.githubUsername || "",
    avatarUrl: settings.avatarUrl || "",
    preferredFocus: settings.preferredFocus || "",
    targetCertPath: settings.targetCertPath || "",
    weeklyGoalHours: settings.weeklyGoalHours,
    reminderEnabled: settings.reminderEnabled,
    reminderFrequency: settings.reminderFrequency,
    theme: settings.theme,
  });

  function updateField(field: string, value: string | number | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === "theme") setTheme(value as string);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await updateSettings(form);
      toast.success("Settings saved");
      router.refresh();
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Profile
          </CardTitle>
          <CardDescription>Basic profile information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input id="displayName" value={form.displayName} onChange={(e) => updateField("displayName", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="avatarUrl">Avatar URL</Label>
            <Input id="avatarUrl" value={form.avatarUrl} onChange={(e) => updateField("avatarUrl", e.target.value)} placeholder="https://..." />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            GitHub Integration
          </CardTitle>
          <CardDescription>Connect your GitHub profile for repo analysis</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="githubUsername">GitHub Username</Label>
            <Input id="githubUsername" value={form.githubUsername} onChange={(e) => updateField("githubUsername", e.target.value)} placeholder="octocat" />
            <p className="text-xs text-muted-foreground">Used by the GitHub Analyzer to fetch your public repositories</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Learning Preferences
          </CardTitle>
          <CardDescription>Set your learning goals and focus areas</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="preferredFocus">Preferred Focus Area</Label>
            <Select value={form.preferredFocus} onValueChange={(v) => updateField("preferredFocus", v ?? "")}>
              <SelectTrigger><SelectValue placeholder="Select focus area" /></SelectTrigger>
              <SelectContent>
                {["Linux", "Networking", "Docker", "CI/CD", "Cloud / AWS", "Kubernetes", "Infrastructure as Code", "Monitoring", "Security"].map((area) => (
                  <SelectItem key={area} value={area}>{area}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="targetCertPath">Target Certification Path</Label>
            <Input id="targetCertPath" value={form.targetCertPath} onChange={(e) => updateField("targetCertPath", e.target.value)} placeholder="e.g., AWS Solutions Architect" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="weeklyGoalHours">Weekly Goal (hours)</Label>
            <Input id="weeklyGoalHours" type="number" min={0} max={80} value={form.weeklyGoalHours} onChange={(e) => updateField("weeklyGoalHours", Number(e.target.value))} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
          <CardDescription>Configure reminder preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Enable Reminders</Label>
              <p className="text-xs text-muted-foreground">Get notified about upcoming deadlines</p>
            </div>
            <Switch checked={form.reminderEnabled} onCheckedChange={(v) => updateField("reminderEnabled", v)} />
          </div>
          {form.reminderEnabled && (
            <div className="space-y-2">
              <Label>Reminder Frequency</Label>
              <Select value={form.reminderFrequency} onValueChange={(v) => updateField("reminderFrequency", v ?? "")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Appearance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>Theme</Label>
            <Select value={form.theme} onValueChange={(v) => updateField("theme", v ?? "")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="system">System</SelectItem>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            About LearnOps
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p><strong>Version:</strong> 1.0.0</p>
          <p><strong>Stack:</strong> Next.js, Prisma, TypeScript, Tailwind CSS</p>
          <Separator />
          <p className="pt-2">LearnOps — A DevOps Learning OS</p>
          <p>Track, prove, and accelerate your DevOps learning journey.</p>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="w-full" size="lg">
        {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
        Save Settings
      </Button>
    </div>
  );
}
