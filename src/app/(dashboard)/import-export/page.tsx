import { PageHeader } from "@/components/shared/page-header";
import { ImportExportContent } from "./import-export-content";

export default function ImportExportPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Import / Export"
        description="Learning as Code — manage your data in YAML or JSON format"
      />
      <ImportExportContent />
    </div>
  );
}
