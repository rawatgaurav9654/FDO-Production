import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface LegalPageProps {
  title: string;
  children: React.ReactNode;
}

const LegalLayout = ({ title, children }: LegalPageProps) => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <div className="pt-24 pb-20">
      <div className="container mx-auto px-4 max-w-3xl">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-8">{title}</h1>
        <div className="prose prose-invert prose-sm max-w-none space-y-6 text-muted-foreground [&_h2]:font-display [&_h2]:text-foreground [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-4 [&_p]:leading-relaxed [&_ul]:space-y-2 [&_li]:text-muted-foreground">
          {children}
        </div>
      </div>
    </div>
    <Footer />
  </div>
);

export const Terms = () => (
  <LegalLayout title="Terms of Service">
    <p>Last updated: April 1, 2026</p>
    <h2>1. Acceptance of Terms</h2>
    <p>By accessing or using FDOproduction ("the Platform"), you agree to be bound by these Terms of Service. If you do not agree, do not use the Platform.</p>
    <h2>2. User Accounts</h2>
    <p>You must be at least 18 years old to create an account. You are responsible for maintaining the security of your account credentials and for all activities that occur under your account.</p>
    <h2>3. Producer Responsibilities</h2>
    <p>Producers warrant that they have full ownership or proper licensing rights for all content uploaded. Producers must disclose samples, collaborators, and any third-party rights associated with their beats.</p>
    <h2>4. Licensing & Purchases</h2>
    <p>All beat purchases are governed by the specific license agreement selected at the time of purchase. License agreements are auto-generated and legally binding. Buyers must adhere to the terms of their selected license tier.</p>
    <h2>5. Payments & Refunds</h2>
    <p>All payments are processed through Stripe. Platform commission is deducted from each sale. Refunds are handled on a case-by-case basis per our Refund Policy.</p>
    <h2>6. Prohibited Conduct</h2>
    <ul>
      <li>Uploading content you do not own or have rights to</li>
      <li>Misrepresenting the origin or rights of content</li>
      <li>Harassment, spam, or fraudulent activity</li>
      <li>Circumventing platform fees or licensing terms</li>
    </ul>
    <h2>7. Termination</h2>
    <p>We reserve the right to suspend or terminate accounts that violate these terms.</p>
  </LegalLayout>
);

export const Privacy = () => (
  <LegalLayout title="Privacy Policy">
    <p>Last updated: April 1, 2026</p>
    <h2>1. Information We Collect</h2>
    <p>We collect information you provide (email, name, profile data), usage data (pages visited, beats played), and payment information (processed securely via Stripe).</p>
    <h2>2. How We Use Your Information</h2>
    <ul>
      <li>To provide and improve our services</li>
      <li>To process transactions and send related information</li>
      <li>To send promotional communications (with your consent)</li>
      <li>To detect and prevent fraud</li>
    </ul>
    <h2>3. Data Security</h2>
    <p>We implement industry-standard security measures including encryption, secure authentication, and row-level security on all database operations.</p>
    <h2>4. Your Rights</h2>
    <p>You may request access to, correction of, or deletion of your personal data at any time by contacting us.</p>
  </LegalLayout>
);

export const LicensingGuide = () => (
  <LegalLayout title="Licensing Guide">
    <p>Understanding beat licenses doesn't have to be complicated. Here's what each tier means in plain English.</p>
    <h2>MP3 Lease ($29.99)</h2>
    <p>You get an MP3 file to record over. Good for demos and small releases. Limited to 500K streams and 1 music video. You must credit the producer.</p>
    <h2>WAV Lease ($49.99)</h2>
    <p>Higher quality WAV file. Up to 1M streams and 2 music videos. Credit still required. No stems.</p>
    <h2>Premium Lease ($99.99)</h2>
    <p>Full WAV + stems included. Up to 5M streams, unlimited videos, radio play allowed. Credit required.</p>
    <h2>Unlimited License ($199.99)</h2>
    <p>No stream or video limits. Stems included. No credit required. The producer can still sell this beat to others.</p>
    <h2>Exclusive License ($499.99+)</h2>
    <p>You own full exclusive rights. The beat is removed from the marketplace. No one else can license it. Stems included. Full commercial freedom.</p>
    <h2>Important Notes</h2>
    <ul>
      <li>Every purchase generates an auto-signed license agreement PDF</li>
      <li>License terms begin on the date of purchase</li>
      <li>Violating license terms may result in a takedown or legal action</li>
      <li>Custom licenses can be negotiated directly with producers</li>
    </ul>
  </LegalLayout>
);

export const DMCA = () => (
  <LegalLayout title="DMCA Policy">
    <p>Last updated: April 1, 2026</p>
    <h2>DMCA Takedown Procedure</h2>
    <p>If you believe that content on FDOproduction infringes your copyright, you may submit a DMCA takedown notice containing:</p>
    <ul>
      <li>Identification of the copyrighted work</li>
      <li>Identification of the infringing material on our platform</li>
      <li>Your contact information</li>
      <li>A statement of good faith belief</li>
      <li>A statement of accuracy under penalty of perjury</li>
      <li>Your physical or electronic signature</li>
    </ul>
    <h2>Counter-Notice</h2>
    <p>If you believe your content was removed in error, you may file a counter-notice. We will forward it to the original complainant and restore the content after 10 business days unless the complainant files a court action.</p>
    <h2>Repeat Infringers</h2>
    <p>Accounts with repeated DMCA violations will be permanently terminated.</p>
  </LegalLayout>
);
