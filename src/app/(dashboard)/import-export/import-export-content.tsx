"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Download, Upload, FileJson, FileText, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export function ImportExportContent() {
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [pasteContent, setPasteContent] = useState("");
  const [importResult, setImportResult] = useState<{
    success: boolean;
    errors: string[];
    imported: { skills: number; courses: number; certifications: number; projects: number };
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleExport(format: "json" | "yaml") {
    setExporting(true);
    try {
      const res = await fetch(`/api/export?format=${format}`);
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `learnops-export.${format === "yaml" ? "yaml" : "json"}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch {
      toast.error("Export failed");
    } finally {
      setExporting(false);
    }
  }

  async function handleImport(content: string, format: "json" | "yaml") {
    setImporting(true);
    setImportResult(null);
    try {
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, format }),
      });
      const result = await res.json();
      setImportResult(result);
      if (result.success) {
        toast.success(
          `Imported: ${result.imported.skills} skills, ${result.imported.courses} courses, ${result.imported.certifications} certs, ${result.imported.projects} projects`
        );
      } else {
        toast.error(`Import had ${result.errors.length} error(s)`);
      }
    } catch {
      toast.error("Import failed");
    } finally {
      setImporting(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ext = file.name.split(".").pop()?.toLowerCase();
    const format = ext === "yaml" || ext === "yml" ? "yaml" : "json";
    await handleImport(text, format);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handlePasteImport() {
    if (!pasteContent.trim()) {
      toast.error("No content to import");
      return;
    }
    const trimmed = pasteContent.trim();
    const format = trimmed.startsWith("{") || trimmed.startsWith("[") ? "json" : "yaml";
    await handleImport(trimmed, format);
  }

  return (
    <Tabs defaultValue="export" className="space-y-6">
      <TabsList>
        <TabsTrigger value="export">Export</TabsTrigger>
        <TabsTrigger value="import">Import</TabsTrigger>
      </TabsList>

      <TabsContent value="export" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileJson className="h-5 w-5" />
                Export as JSON
              </CardTitle>
              <CardDescription>
                Download all your learning data as a structured JSON file
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => handleExport("json")} disabled={exporting} className="w-full">
                {exporting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />}
                Download JSON
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Export as YAML
              </CardTitle>
              <CardDescription>
                Download your data as a human-readable YAML file
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => handleExport("yaml")} disabled={exporting} className="w-full">
                {exporting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />}
                Download YAML
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sample Format</CardTitle>
            <CardDescription>Your export will follow this structure</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto max-h-64 overflow-y-auto">
{`{
  "skills": [
    {
      "name": "Docker Fundamentals",
      "category": "Docker",
      "progress": 0,
      "confidence": 0,
      "status": "not_started"
    }
  ],
  "courses": [
    {
      "title": "Docker Deep Dive",
      "provider": "Pluralsight",
      "progress": 0,
      "status": "not_started"
    }
  ],
  "certifications": [...],
  "projects": [...]
}`}
            </pre>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="import" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload File
              </CardTitle>
              <CardDescription>
                Upload a .json, .yaml, or .yml file
              </CardDescription>
            </CardHeader>
            <CardContent>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.yaml,.yml"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
                variant="outline"
                className="w-full h-32 border-dashed flex flex-col gap-2"
              >
                {importing ? (
                  <Loader2 className="h-8 w-8 animate-spin" />
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <span className="text-muted-foreground">Click to upload or drag & drop</span>
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Paste Data</CardTitle>
              <CardDescription>
                Paste JSON or YAML content directly
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Paste your JSON or YAML here..."
                value={pasteContent}
                onChange={(e) => setPasteContent(e.target.value)}
                className="min-h-[120px] font-mono text-sm"
              />
              <Button onClick={handlePasteImport} disabled={importing} className="w-full">
                {importing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Upload className="h-4 w-4 mr-2" />}
                Import Data
              </Button>
            </CardContent>
          </Card>
        </div>

        {importResult && (
          <Card className={importResult.success ? "border-green-500/30" : "border-destructive/30"}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {importResult.success ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-destructive" />
                )}
                Import Result
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">{importResult.imported.skills} skills</Badge>
                <Badge variant="secondary">{importResult.imported.courses} courses</Badge>
                <Badge variant="secondary">{importResult.imported.certifications} certifications</Badge>
                <Badge variant="secondary">{importResult.imported.projects} projects</Badge>
              </div>
              {importResult.errors.length > 0 && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-destructive">Errors:</p>
                  {importResult.errors.map((err, i) => (
                    <p key={i} className="text-sm text-muted-foreground">• {err}</p>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </TabsContent>
    </Tabs>
  );
}
