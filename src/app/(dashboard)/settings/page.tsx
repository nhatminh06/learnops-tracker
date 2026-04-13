import { PageHeader } from "@/components/shared/page-header";
import { getSettings } from "@/lib/services/settings";
import { SettingsContent } from "./settings-content";

export default async function SettingsPage() {
  const settings = await getSettings();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Configure your LearnOps preferences"
      />
      <SettingsContent settings={JSON.parse(JSON.stringify(settings))} />
    </div>
  );
}
