import { Link } from "react-router-dom";
import {
  Callout,
  LegalLayout,
  LegalList,
  LegalSection,
  LegalSubsection,
  LegalTable,
  SupportEmail,
} from "../components/LegalLayout.jsx";
import { breadcrumbJsonLd, useSEO } from "../lib/useSEO.js";
const oe = breadcrumbJsonLd([
  {
    name: "Home",
    path: "/",
  },
  {
    name: "Privacy Policy",
    path: "/privacy",
  },
]);
const se = "August 31, 2026";
const ce = [
  {
    id: "introduction",
    label: "Introduction",
  },
  {
    id: "what-we-collect",
    label: "Information We Collect",
  },
  {
    id: "sources",
    label: "Where Information Comes From",
  },
  {
    id: "how-we-use",
    label: "How We Use Your Information",
  },
  {
    id: "legal-bases",
    label: "Legal Bases (EEA / UK)",
  },
  {
    id: "sharing",
    label: "How We Share Information",
  },
  {
    id: "cookies",
    label: "Cookies and Tracking",
  },
  {
    id: "retention",
    label: "Data Retention",
  },
  {
    id: "security",
    label: "Data Security",
  },
  {
    id: "your-rights",
    label: "Your Privacy Rights",
  },
  {
    id: "transfers",
    label: "International Data Transfers",
  },
  {
    id: "children",
    label: "Children's Privacy",
  },
  {
    id: "third-party-links",
    label: "Third-Party Links",
  },
  {
    id: "changes",
    label: "Changes to This Policy",
  },
  {
    id: "contact",
    label: "Contact Us",
  },
];
function c() {
  let t = {
    title: "Privacy Policy",
    description:
      "How EditGenlx collects, uses, shares, and protects personal information across accounts, client galleries, downloads, and photography bookings.",
    path: "/privacy",
    jsonLd: oe,
  };
  useSEO(t);
  let z = (
      <>
        <strong className="text-slate-200">What it collects.</strong>
        {
          " A randomly generated cookie identifier, pages and screens viewed, referring source, session duration, device and browser type, and approximate geographic region."
        }
      </>
    ),
    B = (
      <>
        <strong className="text-slate-200">IP addresses.</strong>
        {" Google Analytics 4 truncates IP addresses and does not log or store them in our reports."}
      </>
    ),
    V = (
      <>
        <strong className="text-slate-200">Advertising features are disabled.</strong>
        {
          " We have not enabled Google Signals, Google Ads linking, remarketing audiences, or demographics and interest reporting. Analytics data is not used to target advertising to you."
        }
      </>
    ),
    H = (
      <>
        <strong className="text-slate-200">Data retention.</strong>
        {
          " Our Google Analytics property is configured with the shortest practical retention period for user-level and event-level data; aggregate reporting persists beyond that."
        }
      </>
    );
  let G = (
    <>
      <strong className="text-slate-200">Where it goes.</strong>
      {
        " Google processes this data on servers in the United States and other countries under Google's own"
      }{" "}
      <a
        href="https://policies.google.com/privacy"
        target="_blank"
        rel="noreferrer noopener"
        className="text-[#6cc255] underline underline-offset-2"
      >
        privacy policy
      </a>
      . Google's description of how it handles data from sites that use its services is{" "}
      <a
        href="https://policies.google.com/technologies/partner-sites"
        target="_blank"
        rel="noreferrer noopener"
        className="text-[#6cc255] underline underline-offset-2"
      >
        here
      </a>
      .
    </>
  );
  let ue = (
    <>
      <strong className="text-slate-200">Access</strong>
      {" — request a copy of the personal information we hold about you."}
    </>
  );
  return (
    <LegalLayout
      title="Privacy Policy"
      lastUpdated={se}
      currentPath="/privacy"
      toc={ce}
      intro="How EditGenlx collects, uses, shares, and protects your personal information when you visit the site, create an account, view or download images from a client gallery, or book photography services."
    >
      <LegalSection id="introduction" title="1. Introduction">
        <p>
          This Privacy Policy explains how EditGenlx (“<strong className="text-slate-200">EditGenlx</strong>,”
          “<strong className="text-slate-200">we</strong>,” “<strong className="text-slate-200">us</strong>,”
          or “<strong className="text-slate-200">our</strong>”) collects, uses, shares, and protects personal
          information when you visit editgenlx.com, create an account, view or download images from a client
          gallery, or book photography services (collectively, the “
          <strong className="text-slate-200">Services</strong>”).
        </p>
        <p>
          By using the Services, you agree to the practices described here. If you do not agree, please do not
          use the Services.
        </p>
        <p>
          {"Questions? Email "}
          <SupportEmail />.
        </p>
      </LegalSection>
      <LegalSection id="what-we-collect" title="2. Information We Collect">
        <LegalSubsection title="2.1 Account Information">
          <p>
            Collected when you register and manage your account. Authentication is handled by Supabase Auth.
          </p>
          <LegalList
            items={[
              "Email address",
              "Password (stored only as a salted cryptographic hash by Supabase Auth — we never see or store your plaintext password)",
              "Username or display name",
              "Two-factor authentication (2FA) status and secrets, and passkey / WebAuthn public-key credentials",
              "Phone number (optional — used for account recovery or 2FA if you enable it)",
              "Preferred language and time zone",
              "Email preferences, stored as two separate settings: (a) transactional and account emails, and (b) promotional, marketing, and deals emails",
              "Account creation date, last sign-in time, and session and device metadata",
            ]}
          />
        </LegalSubsection>
        <LegalSubsection title="2.2 Transaction and Purchase Information">
          <LegalList
            items={[
              "Complete purchase history, including every credit bundle, image, print, and booking you buy",
              "Order identifiers, amounts, currency, timestamps, and status",
              "Payment method type, card brand, last four digits, and billing ZIP or country as returned to us by Stripe",
              "Refunds, adjustments, chargebacks, and credit balance history",
            ]}
          />
          <Callout>
            <strong className="text-white">
              We do not collect, transmit, or store full payment card numbers, CVV codes, or bank credentials
              on our systems.
            </strong>
            {" All card data is captured and processed directly by Stripe."}
          </Callout>
        </LegalSubsection>
        <LegalSubsection title="2.3 Gallery, Download, and Media Activity">
          <p>To operate galleries, enforce licensing, and support your purchases, we record:</p>
          <LegalList
            items={[
              "Which galleries you are granted access to and when you view them",
              "Each photo you download, with the image identifier, gallery, timestamp, and credits or amount applied",
              "Download links generated for you, including signed URL identifiers, issue and expiry times, and whether and when the link was used",
              "IP address and user agent associated with a download event",
              "Watermark and proof view events, and failed or repeated download attempts",
            ]}
          />
          <p>
            We use this download record to fulfill your orders, reconcile credits, re-issue links you have
            lost, resolve refund and quality disputes, and detect abuse such as link sharing or automated
            scraping.
          </p>
        </LegalSubsection>
        <LegalSubsection title="2.4 Photographic Content">
          <p>
            Photographs we capture at a booking, along with associated metadata (date, time, camera settings,
            and, where enabled, approximate location embedded by the camera). Photographs may depict you and
            other individuals who attend the event.
          </p>
        </LegalSubsection>
        <LegalSubsection title="2.5 Communications">
          <LegalList
            items={[
              "Emails you send us and our replies, including support tickets and dispute correspondence",
              "Delivery, bounce, and complaint events reported by our email provider, Resend",
              "Booking details you provide: event date, venue, contact name, phone number, and special instructions",
            ]}
          />
        </LegalSubsection>
        <LegalSubsection title="2.6 Usage, Device, and Log Data">
          <p>Collected automatically when you use the Services:</p>
          <LegalList
            items={[
              "IP address, browser type and version, operating system, device type, screen size",
              "Pages viewed, referring URL, timestamps, and time on page",
              <>
                {
                  "Analytics cookie identifiers and interaction events collected through Google Analytics (see "
                }
                <a href="#cookies" className="text-[#6cc255] underline underline-offset-2">
                  Section 7.1
                </a>
                )
              </>,
              "Approximate geographic region derived from IP address",
              "Error logs, performance metrics, and security events (failed logins, rate-limit triggers)",
            ]}
          />
        </LegalSubsection>
        <LegalSubsection title="2.7 Cookies and Similar Technologies">
          <p>
            {"See "}
            <a href="#cookies" className="text-[#6cc255] underline underline-offset-2">
              Section 7
            </a>
            {" for detail."}
          </p>
        </LegalSubsection>
      </LegalSection>
      <LegalSection id="sources" title="3. Where Information Comes From">
        <p>
          We obtain information (a) directly from you, (b) automatically from your device as you use the
          Services, and (c) from our service providers — for example, payment status from Stripe,
          authentication events from Supabase, and email delivery events from Resend.
        </p>
      </LegalSection>
      <LegalSection id="how-we-use" title="4. How We Use Your Information">
        <LegalTable
          head={["Purpose", "Examples"]}
          rows={[
            [
              "Order fulfillment",
              "Processing purchases, applying credits, generating and delivering download links, issuing refunds",
            ],
            [
              "Authentication and account security",
              "Verifying identity, managing sessions, 2FA and passkeys, password resets, detecting suspicious sign-ins",
            ],
            [
              "Client communication",
              "Booking confirmations, gallery-ready notifications, delivery reminders, expiry warnings, support replies",
            ],
            ["Service delivery", "Hosting galleries, storing and serving image files, scheduling shoots"],
            [
              "System monitoring and security",
              "Uptime and error monitoring, debugging, abuse detection, enforcing rate limits, preventing scraping and unauthorized download-link sharing",
            ],
            [
              "Licensing and rights enforcement",
              "Maintaining a record of which images were downloaded by whom and when, and enforcing our Terms of Service",
            ],
            [
              "Legal and financial compliance",
              "Tax records, accounting, responding to lawful requests, resolving disputes and chargebacks",
            ],
            [
              "Marketing (only with your consent)",
              "Promotional emails about mini-sessions, seasonal offers, and deals — sent only if you have opted in",
            ],
            [
              "Improving the Services",
              "Analyzing aggregate usage to improve gallery performance, UX, and delivery reliability",
            ],
          ]}
        />
        <Callout tone="good">
          We do not sell your personal information, and we do not share it for cross-context behavioral
          advertising.
        </Callout>
      </LegalSection>
      <LegalSection id="legal-bases" title="5. Legal Bases for Processing (EEA / UK Users)">
        <p>Where the GDPR or UK GDPR applies, we rely on the following legal bases:</p>
        <LegalList
          items={[
            <>
              <strong className="text-slate-200">Performance of a contract</strong>
              {" — creating your account, fulfilling orders, delivering galleries and bookings."}
            </>,
            <>
              <strong className="text-slate-200">Legitimate interests</strong>
              {
                " — securing the platform, preventing fraud and unauthorized image distribution, monitoring system health, and improving the Services. We balance these against your rights."
              }
            </>,
            <>
              <strong className="text-slate-200">Consent</strong>
              {
                " — marketing emails, non-essential cookies and analytics, and any optional data such as your phone number. You may withdraw consent at any time."
              }
            </>,
            <>
              <strong className="text-slate-200">Legal obligation</strong>
              {" — tax, accounting, and responses to lawful process."}
            </>,
          ]}
        />
      </LegalSection>
      <LegalSection id="sharing" title="6. How We Share Information">
        <p>We share personal information only as described below. We never sell it.</p>
        <LegalSubsection title="6.1 Service Providers (Sub-Processors)">
          <LegalTable
            head={["Provider", "Role", "Data Involved"]}
            rows={[
              [
                "Stripe",
                "Payment processing",
                "Payment card data (collected directly by Stripe), email, billing details, transaction records",
              ],
              [
                "Supabase",
                "Authentication and database hosting",
                "Account credentials, profile data, purchase and download records",
              ],
              [
                "Resend",
                "Transactional and marketing email delivery",
                "Email address, name, message content, delivery events",
              ],
              [
                "Cloudflare R2",
                "Object storage and content delivery for image files",
                "Image files, signed download URLs, request logs, IP addresses",
              ],
              [
                "Backblaze B2",
                "Object storage, backup, and archival of image files",
                "Image files and associated metadata",
              ],
              [
                "Google Analytics (Google LLC)",
                "Website and product analytics",
                "Cookie and device identifiers, IP address (truncated before storage), pages viewed, referrer, approximate location derived from IP, and interaction events",
              ],
              ["Website hosting provider", "Serving the site", "Log and usage data described in Section 2.6"],
            ]}
          />
          <p>Each provider is bound to use the data only to provide services to us.</p>
        </LegalSubsection>
        <LegalSubsection title="6.2 Other Disclosures">
          <LegalList
            items={[
              <>
                <strong className="text-slate-200">Legal compliance</strong>
                {" — when required by law, subpoena, court order, or other lawful process."}
              </>,
              <>
                <strong className="text-slate-200">Protection of rights</strong>
                {
                  " — to investigate suspected fraud, copyright infringement, or violations of our Terms, and to protect the safety, rights, and property of EditGenlx, our clients, or the public."
                }
              </>,
              <>
                <strong className="text-slate-200">Business transfers</strong>
                {
                  " — in connection with a merger, acquisition, financing, or sale of assets, subject to this Policy continuing to apply."
                }
              </>,
              <>
                <strong className="text-slate-200">With your direction</strong>
                {
                  " — for example, if you ask us to share a gallery with a family member, team, or organization."
                }
              </>,
            ]}
          />
        </LegalSubsection>
      </LegalSection>
      <LegalSection id="cookies" title="7. Cookies and Tracking">
        <p>We use cookies and similar technologies for the following purposes:</p>
        <p>
          <strong className="text-slate-200">Strictly necessary</strong>
          {
            " — session and authentication cookies set by Supabase Auth, security and CSRF tokens, load balancing, and access tokens for signed gallery links. These are required for the Services to function and cannot be disabled."
          }
        </p>
        <p>
          <strong className="text-slate-200">Functional</strong>
          {" — remembering your language, time zone, gallery view preferences, and consent choices."}
        </p>
        <p>
          <strong className="text-slate-200">Analytics</strong>
          {
            " — understanding aggregate traffic, page performance, and which features are used, so we can improve them. We use"
          }{" "}
          <strong className="text-slate-200">Google Analytics 4</strong>, provided by Google LLC, for this
          purpose. Google Analytics sets first-party cookies (such as{" "}
          <code className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 text-xs">
            _ga
          </code>{" "}
          and{" "}
          <code className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 text-xs">
            _ga_*
          </code>
          ) that assign your browser a random identifier so returning visits can be counted without
          identifying you by name.
        </p>
        <Callout tone="good">
          We do not use advertising or retargeting cookies, and we do not run ads on the Services.
        </Callout>
        <LegalSubsection title="7.1 Google Analytics in Detail">
          <LegalList
            items={[
              z,
              B,
              V,
              H,
              G,
              <>
                <strong className="text-slate-200">How to opt out.</strong>
                {" Decline analytics cookies in our cookie banner, or install Google's"}{" "}
                <a
                  href="https://tools.google.com/dlpage/gaoptout"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-[#6cc255] underline underline-offset-2"
                >
                  browser opt-out add-on
                </a>
                . Opting out does not affect your ability to sign in, view galleries, or download images.
              </>,
            ]}
          />
          <p>
            We do not upload your email address, name, or other directly identifying information to Google
            Analytics, and we do not use it inside authenticated client galleries in a way that links
            analytics identifiers to your account.
          </p>
        </LegalSubsection>
        <p>
          <strong className="text-slate-200">Your choices.</strong>
          {
            " Most browsers allow you to block or delete cookies through their settings. Blocking strictly necessary cookies will prevent you from signing in or accessing galleries. Where required by law, we ask for your consent before setting analytics or functional cookies, and you can change that choice at any time."
          }
        </p>
        <p>
          <strong className="text-slate-200">Do Not Track.</strong>
          {
            " Browsers send inconsistent DNT signals and there is no accepted standard, so we do not currently respond to them. We do honor recognized opt-out preference signals (such as Global Privacy Control) where the law requires it."
          }
        </p>
      </LegalSection>
      <LegalSection id="retention" title="8. Data Retention">
        <p>We keep personal information only as long as needed for the purposes described in this Policy:</p>
        <LegalTable
          head={["Data", "Typical Retention"]}
          rows={[
            [
              "Account profile and preferences",
              "While your account is active, plus up to 12 months after closure",
            ],
            [
              "Purchase, credit, refund, and tax records",
              "Up to 7 years, as required by financial and tax law",
            ],
            [
              "Download and licensing records",
              "Retained long-term as proof of the rights transferred to you",
            ],
            [
              "Gallery image files",
              "For the hosting period disclosed at delivery; archival copies may be retained for portfolio and backup purposes",
            ],
            [
              "Server, security, and access logs",
              "Typically 30–90 days, longer if needed for a security investigation",
            ],
            [
              "Google Analytics user- and event-level data",
              "Per the retention setting on our Analytics property (up to 14 months); aggregate reports persist longer",
            ],
            ["Support correspondence", "Up to 3 years after the matter is closed"],
          ]}
        />
        <p>When retention ends, we delete or irreversibly anonymize the data.</p>
      </LegalSection>
      <LegalSection id="security" title="9. Data Security">
        <p>
          We use commercially reasonable technical and organizational measures to protect your information,
          including:
        </p>
        <LegalList
          items={[
            "HTTPS/TLS encryption in transit and encryption of stored image objects at rest",
            "Password hashing and optional 2FA and passkey authentication via Supabase Auth",
            "Short-lived, signed download URLs rather than public file links",
            "Role-based access controls and least-privilege administrative access",
            "Rate limiting, abuse detection, and monitoring for anomalous download activity",
            "Redundant backups across separate storage providers",
          ]}
        />
        <p>
          No system is perfectly secure. We cannot guarantee absolute security, and you share information with
          us at your own risk. If a breach affecting your personal information occurs, we will notify you and
          any regulator as required by applicable law.
        </p>
      </LegalSection>
      <LegalSection id="your-rights" title="10. Your Privacy Rights">
        <p>Subject to applicable law and verification of your identity, you may:</p>
        <LegalList
          items={[
            ue,
            <>
              <strong className="text-slate-200">Rectify</strong>
              {
                " — correct inaccurate or incomplete information. Most profile fields can be edited directly in your "
              }
              <Link to="/account" className="text-[#6cc255] underline underline-offset-2">
                account settings
              </Link>
              .
            </>,
            <>
              <strong className="text-slate-200">Delete</strong>
              {
                " — request deletion of your account and personal information. We may retain records we are legally required to keep (such as tax and transaction records) and records of image downloads necessary to establish the rights you hold."
              }
            </>,
            <>
              <strong className="text-slate-200">Port</strong>
              {" — receive your data in a portable, machine-readable format."}
            </>,
            <>
              <strong className="text-slate-200">Object or restrict</strong>
              {
                " — object to processing based on legitimate interests, or ask us to restrict processing while a dispute is resolved."
              }
            </>,
            <>
              <strong className="text-slate-200">Withdraw consent</strong>
              {" — at any time, without affecting processing already carried out."}
            </>,
            <>
              <strong className="text-slate-200">Opt out of marketing</strong>
              {
                " — unsubscribe using the link in any promotional email or by changing your email preferences in your account. Transactional emails (receipts, gallery delivery, security alerts, booking confirmations) are required for the Services and cannot be turned off while your account is open."
              }
            </>,
          ]}
        />
        <p>
          <strong className="text-slate-200">How to exercise your rights:</strong>
          {" email "}
          <SupportEmail />
          {
            " from the address on your account. We respond within the timeframe required by applicable law — generally within 30 days, and within 45 days for California requests, extendable where permitted."
          }
        </p>
        <p>
          <strong className="text-slate-200">Non-discrimination:</strong>
          {
            " we will not deny service, charge different prices, or provide a lower quality of service because you exercised a privacy right."
          }
        </p>
        <p>
          <strong className="text-slate-200">California residents (CCPA/CPRA):</strong>
          {" you have the rights to know, delete, correct, and opt out of sale or sharing."}{" "}
          <strong className="text-slate-200">
            We do not sell personal information for money, and we do not share it for cross-context behavioral
            advertising. We do not knowingly do either for anyone under 16.
          </strong>{" "}
          {
            "We use Google Analytics with advertising features turned off; if you prefer that no analytics identifiers be collected at all, decline analytics cookies in our cookie banner or use the Google opt-out add-on described in "
          }
          <a href="#cookies" className="text-[#6cc255] underline underline-offset-2">
            Section 7.1
          </a>
          . We honor the Global Privacy Control signal as an opt-out request. You may use an authorized agent
          to submit a request, with proof of authorization.
        </p>
        <p>
          <strong className="text-slate-200">EEA/UK residents:</strong>
          {" you also have the right to lodge a complaint with your local supervisory authority."}
        </p>
      </LegalSection>
      <LegalSection id="transfers" title="11. International Data Transfers">
        <p>
          EditGenlx operates in the United States, and our service providers may process and store data in the
          United States and other countries. If you access the Services from outside the United States, you
          understand that your information will be transferred to and processed in the U.S., where
          data-protection laws may differ from those in your country. Where required, we rely on appropriate
          safeguards such as Standard Contractual Clauses with our providers.
        </p>
      </LegalSection>
      <LegalSection id="children" title="12. Children's Privacy">
        <p>
          {
            "The Services are not directed to children under 13, and we do not knowingly collect personal information from them. If we learn that we have collected such information without verifiable parental consent, we will delete it promptly. Contact "
          }
          <SupportEmail />
          {" if you believe a child has provided us information."}
        </p>
        <p>
          <strong className="text-slate-200">Photography of minors.</strong>
          {
            " We frequently photograph youth events and school sports. Accounts and purchases must be made by a parent, legal guardian, or other adult, who is responsible for consents relating to any minor depicted. A parent or guardian may request that images of their child be removed from public-facing galleries, portfolios, or promotional use by writing to "
          }
          <SupportEmail />, and we will honor such requests promptly.
        </p>
      </LegalSection>
      <LegalSection id="third-party-links" title="13. Third-Party Links">
        <p>
          Our site may link to third-party websites and services we do not control. This Policy does not apply
          to them, and we are not responsible for their content or privacy practices. Review their policies
          before providing information.
        </p>
      </LegalSection>
      <LegalSection id="changes" title="14. Changes to This Policy">
        <p>
          We may update this Privacy Policy from time to time. The “Last updated” date at the top reflects the
          most recent revision. For material changes, we will provide additional notice, such as an email or
          an in-app notice, before the changes take effect. Continued use of the Services after that point
          constitutes acceptance.
        </p>
      </LegalSection>
      <LegalSection id="contact" title="15. Contact Us">
        <p>
          {"Privacy inquiries and data requests: "}
          <SupportEmail />. See also our{" "}
          <Link to="/terms" className="text-[#6cc255] underline underline-offset-2">
            Terms of Service
          </Link>
          {" and"}{" "}
          <Link to="/refund-policy" className="text-[#6cc255] underline underline-offset-2">
            Refund & Cancellation Policy
          </Link>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
export default c;
