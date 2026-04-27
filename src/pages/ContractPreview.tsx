import { useState } from "react";
import { FileText, Download, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SignaturePad from "@/components/SignaturePad";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Link } from "react-router-dom";

const DEMO_TIERS = [
  { name: "MP3 Lease", price: 29.99, rights: { streams: "500K", videos: "1", radio: false, stems: false, credit: true, exclusive: false } },
  { name: "WAV Lease", price: 49.99, rights: { streams: "1M", videos: "2", radio: false, stems: false, credit: true, exclusive: false } },
  { name: "Premium Lease", price: 99.99, rights: { streams: "5M", videos: "Unlimited", radio: true, stems: true, credit: true, exclusive: false } },
  { name: "Unlimited", price: 199.99, rights: { streams: "Unlimited", videos: "Unlimited", radio: true, stems: true, credit: false, exclusive: false } },
  { name: "Exclusive", price: 499.99, rights: { streams: "Unlimited", videos: "Unlimited", radio: true, stems: true, credit: false, exclusive: true } },
];

const ContractPreview = () => {
  const { user } = useAuth();
  const [buyerName, setBuyerName] = useState("");
  const [selectedTier, setSelectedTier] = useState(DEMO_TIERS[0]);
  const [signature, setSignature] = useState<string | null>(null);
  const [contractHtml, setContractHtml] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateContract = async () => {
    if (!buyerName.trim()) { toast.error("Please enter your name"); return; }
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-contract", {
        body: {
          beatTitle: "Midnight Eclipse",
          producerName: "ProdByNova",
          buyerName: buyerName.trim(),
          tierName: selectedTier.name,
          price: selectedTier.price,
          rights: selectedTier.rights,
          signature: signature || undefined,
        },
      });
      if (error) throw error;
      setContractHtml(data.html);
      toast.success("Contract generated!");
    } catch {
      toast.error("Failed to generate contract");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadContract = () => {
    if (!contractHtml) return;
    const blob = new Blob([contractHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `FDOproduction_License_${selectedTier.name.replace(/\s/g, "_")}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <Link to="/beats" className="inline-flex items-center text-muted-foreground hover:text-foreground text-sm mb-6">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Beats
          </Link>

          <div className="flex items-center gap-3 mb-8">
            <FileText className="w-8 h-8 text-primary" />
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">License Contract</h1>
              <p className="text-muted-foreground">Generate and sign your beat license agreement</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="glass rounded-xl p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-foreground">License Tier</h2>
                <div className="grid grid-cols-1 gap-2">
                  {DEMO_TIERS.map(tier => (
                    <button key={tier.name} type="button"
                      onClick={() => setSelectedTier(tier)}
                      className={`text-left p-3 rounded-lg border transition-colors ${
                        selectedTier.name === tier.name
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/30"
                      }`}>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-foreground">{tier.name}</span>
                        <span className="text-sm font-bold text-foreground">${tier.price}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="glass rounded-xl p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-foreground">Your Details</h2>
                <div>
                  <Label>Full Legal Name *</Label>
                  <Input value={buyerName} onChange={e => setBuyerName(e.target.value)}
                    placeholder="Enter your legal name" className="bg-muted border-border mt-1" />
                </div>
              </div>

              <div className="glass rounded-xl p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-foreground">Digital Signature</h2>
                <SignaturePad onSave={(dataUrl) => { setSignature(dataUrl); toast.success("Signature captured!"); }} />
                {signature && (
                  <p className="text-xs text-green-400 flex items-center gap-1">
                    ✓ Signature captured
                  </p>
                )}
              </div>

              <Button onClick={generateContract} disabled={isGenerating || !buyerName.trim()}
                className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 h-12 text-base">
                <FileText className="w-4 h-4 mr-2" />
                {isGenerating ? "Generating..." : "Generate Contract"}
              </Button>
            </div>

            <div>
              {contractHtml ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="font-display text-lg font-semibold text-foreground">Preview</h2>
                    <Button variant="outline" size="sm" onClick={downloadContract}>
                      <Download className="w-4 h-4 mr-1" /> Download
                    </Button>
                  </div>
                  <div className="glass rounded-xl overflow-hidden">
                    <iframe
                      srcDoc={contractHtml}
                      className="w-full h-[600px] rounded-xl"
                      title="Contract Preview"
                      sandbox="allow-same-origin"
                    />
                  </div>
                </div>
              ) : (
                <div className="glass rounded-xl p-12 h-full flex flex-col items-center justify-center text-center">
                  <FileText className="w-16 h-16 text-muted-foreground/30 mb-4" />
                  <h3 className="font-display text-lg font-semibold text-foreground mb-2">Contract Preview</h3>
                  <p className="text-muted-foreground text-sm">
                    Select a license tier, enter your name, and optionally add a signature to generate your contract.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ContractPreview;
