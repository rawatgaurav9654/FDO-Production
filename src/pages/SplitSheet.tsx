import { useState } from "react";
import { Plus, Trash2, FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Collaborator {
  name: string;
  role: string;
  publishingName: string;
  proAffiliation: string;
  percentage: number;
}

const SplitSheet = () => {
  const [songTitle, setSongTitle] = useState("");
  const [collaborators, setCollaborators] = useState<Collaborator[]>([
    { name: "", role: "Producer", publishingName: "", proAffiliation: "", percentage: 50 },
    { name: "", role: "Artist", publishingName: "", proAffiliation: "", percentage: 50 },
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedHtml, setGeneratedHtml] = useState<string | null>(null);

  const totalPercent = collaborators.reduce((s, c) => s + c.percentage, 0);

  const updateCollab = (i: number, field: keyof Collaborator, value: string | number) => {
    setCollaborators(prev => prev.map((c, idx) => idx === i ? { ...c, [field]: value } : c));
  };

  const addCollab = () => {
    setCollaborators(prev => [...prev, { name: "", role: "Producer", publishingName: "", proAffiliation: "", percentage: 0 }]);
  };

  const removeCollab = (i: number) => {
    if (collaborators.length <= 2) { toast.error("Minimum 2 collaborators"); return; }
    setCollaborators(prev => prev.filter((_, idx) => idx !== i));
  };

  const generate = async () => {
    if (!songTitle.trim()) { toast.error("Enter a song title"); return; }
    if (collaborators.some(c => !c.name.trim())) { toast.error("All collaborators need names"); return; }
    if (Math.abs(totalPercent - 100) > 0.01) { toast.error("Percentages must total 100%"); return; }

    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-split-sheet", {
        body: { songTitle: songTitle.trim(), collaborators, date: new Date().toLocaleDateString() },
      });
      if (error) throw error;
      setGeneratedHtml(data.html);
      toast.success("Split sheet generated!");
    } catch {
      toast.error("Failed to generate split sheet");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadHtml = () => {
    if (!generatedHtml) return;
    const blob = new Blob([generatedHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `split-sheet-${songTitle.replace(/\s+/g, "-").toLowerCase()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout role="producer">
      <div className="max-w-3xl">
        <div className="flex items-center gap-3 mb-8">
          <FileText className="w-8 h-8 text-primary" />
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Split Sheet Generator</h1>
            <p className="text-muted-foreground">Define ownership splits for your collaborations</p>
          </div>
        </div>

        <div className="glass rounded-xl p-6 space-y-6">
          <div>
            <Label>Song Title *</Label>
            <Input value={songTitle} onChange={e => setSongTitle(e.target.value)}
              placeholder="e.g. Midnight Eclipse" className="bg-muted border-border mt-1" />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <Label>Collaborators</Label>
              <div className="flex items-center gap-2">
                <span className={`text-sm font-medium ${Math.abs(totalPercent - 100) < 0.01 ? "text-green-400" : "text-red-400"}`}>
                  Total: {totalPercent}%
                </span>
                <Button variant="outline" size="sm" onClick={addCollab}>
                  <Plus className="w-3 h-3 mr-1" /> Add
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              {collaborators.map((c, i) => (
                <div key={i} className="bg-muted/30 rounded-lg p-4">
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div>
                      <Label className="text-xs">Name *</Label>
                      <Input value={c.name} onChange={e => updateCollab(i, "name", e.target.value)}
                        placeholder="Full name" className="bg-muted border-border mt-1 text-sm" />
                    </div>
                    <div>
                      <Label className="text-xs">Role</Label>
                      <Select value={c.role} onValueChange={v => updateCollab(i, "role", v)}>
                        <SelectTrigger className="bg-muted border-border mt-1 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Producer">Producer</SelectItem>
                          <SelectItem value="Artist">Artist</SelectItem>
                          <SelectItem value="Writer">Writer</SelectItem>
                          <SelectItem value="Engineer">Engineer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Publishing</Label>
                      <Input value={c.publishingName} onChange={e => updateCollab(i, "publishingName", e.target.value)}
                        placeholder="Optional" className="bg-muted border-border mt-1 text-sm" />
                    </div>
                    <div>
                      <Label className="text-xs">PRO</Label>
                      <Select value={c.proAffiliation} onValueChange={v => updateCollab(i, "proAffiliation", v)}>
                        <SelectTrigger className="bg-muted border-border mt-1 text-sm">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ASCAP">ASCAP</SelectItem>
                          <SelectItem value="BMI">BMI</SelectItem>
                          <SelectItem value="SESAC">SESAC</SelectItem>
                          <SelectItem value="PRS">PRS</SelectItem>
                          <SelectItem value="None">None</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <Label className="text-xs">Split %</Label>
                        <Input type="number" value={c.percentage} onChange={e => updateCollab(i, "percentage", parseFloat(e.target.value) || 0)}
                          className="bg-muted border-border mt-1 text-sm" min={0} max={100} />
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => removeCollab(i)} className="text-red-400 hover:text-red-300 mb-0.5">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Button onClick={generate} disabled={isGenerating}
            className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 h-12 text-base">
            {isGenerating ? "Generating..." : "Generate Split Sheet"}
          </Button>
        </div>

        {generatedHtml && (
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-foreground">Preview</h2>
              <Button onClick={downloadHtml} variant="outline" size="sm">
                <Download className="w-4 h-4 mr-1" /> Download HTML
              </Button>
            </div>
            <div className="glass rounded-xl overflow-hidden">
              <iframe srcDoc={generatedHtml} className="w-full h-[600px] border-0" title="Split Sheet Preview" />
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SplitSheet;
