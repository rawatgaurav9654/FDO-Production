import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function generateContractHTML(data: {
  beatTitle: string;
  producerName: string;
  buyerName: string;
  tierName: string;
  price: number;
  rights: Record<string, any>;
  date: string;
  signature?: string;
}): string {
  const rightsRows = Object.entries(data.rights || {})
    .map(([key, val]) => {
      const label = key.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
      const value = typeof val === "boolean" ? (val ? "Yes" : "No") : String(val);
      return `<tr><td style="padding:8px;border:1px solid #333;color:#ccc;">${label}</td><td style="padding:8px;border:1px solid #333;color:#fff;">${value}</td></tr>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>License Agreement</title></head>
<body style="font-family:Arial,sans-serif;background:#0a0a0b;color:#fff;padding:40px;max-width:800px;margin:0 auto;">
  <div style="text-align:center;margin-bottom:40px;">
    <h1 style="color:#ff6b2b;font-size:28px;margin:0;">FDOproduction</h1>
    <p style="color:#888;font-size:14px;">Beat License Agreement</p>
  </div>

  <div style="background:#141416;border:1px solid #2a2a2e;border-radius:12px;padding:30px;margin-bottom:24px;">
    <h2 style="color:#ff6b2b;font-size:20px;margin-top:0;">LICENSE AGREEMENT</h2>
    <p style="color:#ccc;font-size:13px;line-height:1.6;">
      This License Agreement ("Agreement") is entered into as of <strong style="color:#fff;">${data.date}</strong>
      by and between:
    </p>
    <p style="color:#ccc;font-size:13px;">
      <strong style="color:#fff;">Licensor (Producer):</strong> ${data.producerName}<br/>
      <strong style="color:#fff;">Licensee (Buyer):</strong> ${data.buyerName}
    </p>
  </div>

  <div style="background:#141416;border:1px solid #2a2a2e;border-radius:12px;padding:30px;margin-bottom:24px;">
    <h3 style="color:#8b5cf6;margin-top:0;">Beat Details</h3>
    <p style="color:#ccc;font-size:13px;">
      <strong style="color:#fff;">Title:</strong> ${data.beatTitle}<br/>
      <strong style="color:#fff;">License Tier:</strong> ${data.tierName}<br/>
      <strong style="color:#fff;">Price:</strong> $${data.price.toFixed(2)}
    </p>
  </div>

  <div style="background:#141416;border:1px solid #2a2a2e;border-radius:12px;padding:30px;margin-bottom:24px;">
    <h3 style="color:#8b5cf6;margin-top:0;">License Rights</h3>
    <table style="width:100%;border-collapse:collapse;">
      <thead><tr><th style="padding:8px;border:1px solid #333;text-align:left;color:#888;">Right</th><th style="padding:8px;border:1px solid #333;text-align:left;color:#888;">Allowance</th></tr></thead>
      <tbody>${rightsRows}</tbody>
    </table>
  </div>

  <div style="background:#141416;border:1px solid #2a2a2e;border-radius:12px;padding:30px;margin-bottom:24px;">
    <h3 style="color:#8b5cf6;margin-top:0;">Terms & Conditions</h3>
    <ol style="color:#ccc;font-size:12px;line-height:1.8;padding-left:20px;">
      <li>The Licensee is granted a non-transferable right to use the Beat as specified above.</li>
      <li>The Licensor retains all ownership rights, including copyright, to the Beat.</li>
      <li>The Licensee may not resell, sublicense, or redistribute the Beat in its original form.</li>
      <li>The Licensee must credit the Producer in all commercial releases unless waived by the license tier.</li>
      <li>This license becomes effective upon receipt of payment and remains valid indefinitely unless the Beat is sold exclusively to another party.</li>
      <li>Any dispute arising from this Agreement shall be resolved through the FDOproduction Dispute Center.</li>
      <li>The Licensor warrants that the Beat is original and does not infringe on any third-party rights.</li>
    </ol>
  </div>

  <div style="background:#141416;border:1px solid #2a2a2e;border-radius:12px;padding:30px;">
    <h3 style="color:#8b5cf6;margin-top:0;">Signatures</h3>
    <div style="display:flex;gap:40px;">
      <div style="flex:1;">
        <p style="color:#888;font-size:12px;margin-bottom:4px;">Producer</p>
        <p style="color:#fff;font-size:16px;font-style:italic;border-bottom:1px solid #333;padding-bottom:8px;">${data.producerName}</p>
      </div>
      <div style="flex:1;">
        <p style="color:#888;font-size:12px;margin-bottom:4px;">Buyer</p>
        ${data.signature
          ? `<img src="${data.signature}" style="max-height:60px;border-bottom:1px solid #333;padding-bottom:8px;" />`
          : `<p style="color:#fff;font-size:16px;font-style:italic;border-bottom:1px solid #333;padding-bottom:8px;">${data.buyerName}</p>`
        }
      </div>
    </div>
    <p style="color:#666;font-size:11px;margin-top:16px;">Date: ${data.date} | Generated by FDOproduction</p>
  </div>
</body>
</html>`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    const { beatTitle, producerName, buyerName, tierName, price, rights, signature } = body;

    if (!beatTitle || !producerName || !buyerName || !tierName || price === undefined) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const date = new Date().toLocaleDateString("en-US", {
      year: "numeric", month: "long", day: "numeric",
    });

    const html = generateContractHTML({
      beatTitle, producerName, buyerName, tierName, price, rights: rights || {}, date, signature,
    });

    return new Response(JSON.stringify({ html, date }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-contract error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
