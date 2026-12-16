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
const ie = breadcrumbJsonLd([
  {
    name: "Home",
    path: "/",
  },
  {
    name: "Terms of Service",
    path: "/terms",
  },
]);
const ae = "August 31, 2026";
const oe = [
  {
    id: "agreement",
    label: "Agreement to These Terms",
  },
  {
    id: "definitions",
    label: "Definitions",
  },
  {
    id: "eligibility",
    label: "Eligibility",
  },
  {
    id: "accounts",
    label: "Accounts and Security",
  },
  {
    id: "billing",
    label: "Purchases, Credits, and Billing",
  },
  {
    id: "bookings",
    label: "Bookings and On-Site Services",
  },
  {
    id: "acceptable-use",
    label: "Acceptable Use",
  },
  {
    id: "ip",
    label: "Intellectual Property and Image Rights",
  },
  {
    id: "dmca",
    label: "Copyright Complaints (DMCA)",
  },
  {
    id: "third-party",
    label: "Third-Party Services",
  },
  {
    id: "warranties",
    label: "Disclaimer of Warranties",
  },
  {
    id: "liability",
    label: "Limitation of Liability",
  },
  {
    id: "indemnification",
    label: "Indemnification",
  },
  {
    id: "disputes",
    label: "Dispute Resolution",
  },
  {
    id: "general",
    label: "General Provisions",
  },
  {
    id: "contact",
    label: "Contact",
  },
];
function u() {
  let n = {
    title: "Terms of Service",
    description:
      "Terms of Service for EditGenlx sports and event photography: accounts, credits, bookings, acceptable use, and the transfer of image copyright on download.",
    path: "/terms",
    jsonLd: ie,
  };
  useSEO(n);
  return (
    <LegalLayout
      title="Terms of Service"
      lastUpdated={ae}
      currentPath="/terms"
      toc={oe}
      intro="The agreement governing your use of editgenlx.com, our client galleries, and any photography or digital media services we provide."
    >
      <LegalSection id="agreement" title="1. Agreement to These Terms">
        <p>
          These Terms of Service (“<strong className="text-slate-200">Terms</strong>”) form a binding
          agreement between you (“you,” “your,” or “<strong className="text-slate-200">Client</strong>”) and
          EditGenlx governing your access to and use of editgenlx.com, any associated client portals,
          galleries, applications, and any photography or digital media services we provide (collectively, the
          “<strong className="text-slate-200">Services</strong>”).
        </p>
        <p>
          {
            "By creating an account, purchasing credits, booking a session, downloading an image, or otherwise using the Services, you confirm that you have read, understood, and agree to be bound by these Terms and by our "
          }
          <Link to="/privacy" className="text-[#6cc255] underline underline-offset-2">
            Privacy Policy
          </Link>
          {" and"}{" "}
          <Link to="/refund-policy" className="text-[#6cc255] underline underline-offset-2">
            Refund & Cancellation Policy
          </Link>
          , each of which is incorporated here by reference.
        </p>
        <Callout tone="warn">If you do not agree to these Terms, do not use the Services.</Callout>
      </LegalSection>
      <LegalSection id="definitions" title="2. Definitions">
        <LegalTable
          head={["Term", "Meaning"]}
          rows={[
            ["Account", "The registered user profile you create to access the Services."],
            [
              "Gallery",
              "A hosted collection of preview, proof, or watermarked images made available to you through a client portal.",
            ],
            [
              "Proof",
              "Any low-resolution, watermarked, or preview image displayed prior to purchase or redemption.",
            ],
            [
              "Credit",
              "A prepaid unit purchased in a bundle that may be redeemed for the download of a Delivered Image.",
            ],
            [
              "Delivered Image",
              "A full-resolution photograph that you have purchased outright or redeemed with Credits and that has been made available for download.",
            ],
            ["Booking", "A scheduled on-site photography engagement (event, session, game, or similar)."],
            ["Retainer", "Any deposit or advance payment made to reserve a Booking date."],
          ]}
        />
      </LegalSection>
      <LegalSection id="eligibility" title="3. Eligibility">
        <p>
          You must be at least 18 years old, or the age of legal majority in your jurisdiction, to create an
          Account or enter into a Booking. If you are between 13 and 18 years old, you may use the Services
          only with the involvement and consent of a parent or legal guardian, who accepts these Terms on your
          behalf and is responsible for all activity on the Account. The Services are not directed to children
          under 13, and we do not knowingly permit them to register.
        </p>
        <p>
          By using the Services, you represent that you are not barred from doing so under the laws of the
          United States or your jurisdiction of residence.
        </p>
      </LegalSection>
      <LegalSection id="accounts" title="4. Accounts and Security">
        <LegalSubsection title="4.1 Registration">
          <p>
            To access galleries, purchase Credits, or download images, you must register an Account.
            Authentication is provided through Supabase Auth. You agree to provide accurate, current, and
            complete information and to keep it updated.
          </p>
        </LegalSubsection>
        <LegalSubsection title="4.2 Your Responsibility for the Account">
          <p>You are solely responsible for:</p>
          <LegalList
            items={[
              "Maintaining the confidentiality of your password, passkeys, two-factor authentication (2FA) codes, recovery codes, and any gallery access links or PINs issued to you.",
              "All activity that occurs under your Account, whether or not authorized by you.",
              <>
                {"Notifying us immediately at "}
                <SupportEmail />
                {" if you suspect unauthorized access."}
              </>,
            ]}
          />
          <p>
            We strongly recommend enabling 2FA or a passkey on your Account. We are not liable for losses
            arising from your failure to safeguard your credentials.
          </p>
        </LegalSubsection>
        <LegalSubsection title="4.3 Sharing and Transfer">
          <p>
            Accounts are personal to you. You may not sell, rent, lease, or transfer your Account, your
            Credits, or your gallery access links to any third party without our prior written consent.
            Distributing a private gallery link to persons not authorized to view it is a breach of these
            Terms.
          </p>
        </LegalSubsection>
        <LegalSubsection title="4.4 Suspension and Termination">
          <p>
            {"You may close your Account at any time by contacting "}
            <SupportEmail />.
          </p>
          <p>
            We may suspend or terminate your Account, in whole or in part, with or without notice, if we
            reasonably believe you have:
          </p>
          <LegalList
            items={[
              "Breached these Terms or any policy incorporated into them;",
              "Infringed our intellectual property or that of a third party;",
              "Engaged in fraud, chargeback abuse, or unauthorized payment activity;",
              "Attempted to circumvent gallery protections, watermarks, rate limits, or access controls; or",
              "Used the Services in a manner that harms us, other users, or the integrity or security of the platform.",
            ]}
          />
          <p>
            <strong className="text-slate-200">Effect of termination.</strong>
            {
              " Delivered Images you have already lawfully downloaded remain yours in accordance with Section 8. Unredeemed Credits are forfeited where termination results from your material breach; otherwise, we will refund unused Credit bundles in accordance with the Refund & Cancellation Policy. We are under no obligation to retain, host, or restore galleries after termination, and you are responsible for downloading and backing up your files before your Account closes."
            }
          </p>
        </LegalSubsection>
        <LegalSubsection title="4.5 Gallery Availability">
          <p>
            Unless a longer period is stated in your Booking confirmation, galleries remain accessible for the
            period disclosed at delivery (typically a limited hosting window).{" "}
            <strong className="text-slate-200">Download and back up your images promptly.</strong>
            {
              " Archival retrieval after a gallery expires may be unavailable or subject to a restoration fee."
            }
          </p>
        </LegalSubsection>
      </LegalSection>
      <LegalSection id="billing" title="5. Purchases, Credits, and Billing">
        <LegalSubsection title="5.1 Payment Processing">
          <p>
            {"Payments are processed by "}
            <strong className="text-slate-200">Stripe</strong>
            {", an independent third-party payment processor. EditGenlx does "}
            <strong className="text-slate-200">not</strong>
            {
              " collect, transmit, or store raw payment card numbers on its own systems. Your use of Stripe is subject to Stripe's own terms and privacy policy. You represent that you are authorized to use the payment method you submit."
            }
          </p>
        </LegalSubsection>
        <LegalSubsection title="5.2 Pricing, Taxes, and Currency">
          <p>
            All prices are stated in U.S. dollars unless otherwise indicated and are exclusive of applicable
            sales, use, or similar taxes, which will be added where required by law. We may change pricing at
            any time; changes do not apply retroactively to purchases already completed.
          </p>
        </LegalSubsection>
        <LegalSubsection title="5.3 Credits">
          <p>
            Credits are a prepaid convenience mechanism, not a stored-value instrument, gift card, or legal
            tender. Credits:
          </p>
          <LegalList
            items={[
              "Have no cash value except as expressly provided in the Refund & Cancellation Policy;",
              "Are non-transferable between Accounts;",
              "May be redeemed only for Delivered Images and other items we designate; and",
              <>
                {"Become "}
                <strong className="text-slate-200">
                  non-refundable in their entirety once any Credit from that bundle has been redeemed
                </strong>
                , as set out in the Refund & Cancellation Policy.
              </>,
            ]}
          />
        </LegalSubsection>
        <LegalSubsection title="5.4 Errors and Unauthorized Charges">
          <p>
            {
              "If a price, Credit balance, or gallery item is displayed in error, we reserve the right to correct the error and to cancel or reverse the affected transaction, refunding you in full. Report suspected unauthorized charges to "
            }
            <SupportEmail />
            {
              " promptly so we can investigate; initiating a chargeback without first contacting us may result in Account suspension."
            }
          </p>
        </LegalSubsection>
        <LegalSubsection title="5.5 Refunds">
          <p>
            All refunds, cancellations, and reschedules are governed exclusively by the{" "}
            <Link to="/refund-policy" className="text-[#6cc255] underline underline-offset-2">
              Refund & Cancellation Policy
            </Link>
            .
          </p>
        </LegalSubsection>
      </LegalSection>
      <LegalSection id="bookings" title="6. Photography Bookings and On-Site Services">
        <LegalSubsection title="6.1 Scheduling and Retainers">
          <p>
            A Booking is confirmed only when we issue a written confirmation and any required Retainer has
            been received. Dates are held on a first-confirmed basis.
          </p>
        </LegalSubsection>
        <LegalSubsection title="6.2 Your Obligations">
          <p>You agree to:</p>
          <LegalList
            items={[
              "Provide accurate location, timing, and contact details;",
              "Secure any venue permissions, permits, credentials, or field access required for us to work at the location;",
              "Ensure a safe working environment; and",
              "Obtain any consents required from individuals to be photographed, including from the parent or guardian of any minor.",
            ]}
          />
          <p>
            We may decline to perform, or may discontinue, a session where access is denied, conditions are
            unsafe, or required consents are absent. Such circumstances are treated as a client-caused
            cancellation under the Refund & Cancellation Policy.
          </p>
        </LegalSubsection>
        <LegalSubsection title="6.3 Creative Control and Delivery">
          <p>
            We retain reasonable artistic discretion over composition, styling, editing, and selection of
            images for delivery. We do not guarantee that any specific pose, subject, moment, or number of
            images will be captured, except where expressly agreed in writing. Estimated delivery timelines
            are good-faith estimates and not guarantees.
          </p>
        </LegalSubsection>
        <LegalSubsection title="6.4 Weather, Facility Closures, and Force Majeure">
          <p>
            Sessions affected by severe weather, facility closures, or events beyond our reasonable control
            are handled under the Refund & Cancellation Policy.
          </p>
        </LegalSubsection>
        <LegalSubsection title="6.5 Third-Party Rights at Events">
          <p>
            Photographs may include venues, logos, uniforms, artwork, or individuals whose rights are held by
            third parties. Nothing in these Terms grants you rights of publicity, trademark rights, or any
            release from a photographed subject. Obtaining such permissions for your intended use is your
            responsibility.
          </p>
        </LegalSubsection>
      </LegalSection>
      <LegalSection id="acceptable-use" title="7. Acceptable Use">
        <p>You agree not to, and not to permit any third party to:</p>
        <ol className="space-y-1.5 list-decimal list-outside pl-5 marker:text-slate-600">
          <li>
            Copy, screenshot, screen-record, crop, de-watermark, scrape, or otherwise reproduce Proofs or any
            undelivered gallery image;
          </li>
          <li>
            Circumvent, disable, or interfere with watermarks, right-click protections, access tokens, rate
            limits, or any other security or usage-control measure;
          </li>
          <li>Share, publish, or resell gallery links, download links, or Account credentials;</li>
          <li>
            Use automated tools, bots, crawlers, or scripts to access, enumerate, or bulk-download galleries;
          </li>
          <li>
            Reverse engineer, decompile, or attempt to derive the source code of the Services, except where
            such restriction is prohibited by law;
          </li>
          <li>
            Upload or transmit malware, or attempt to gain unauthorized access to our systems, other Accounts,
            or our storage providers;
          </li>
          <li>Use the Services to harass, defame, stalk, or infringe the rights of any person;</li>
          <li>
            Use the Services or any image obtained through them for any unlawful purpose, or in a manner that
            violates any applicable law or third-party right;
          </li>
          <li>Misrepresent your identity, affiliation, or authority to bind another party; or</li>
          <li>Impose an unreasonable or disproportionate load on our infrastructure.</li>
        </ol>
        <p>
          Violations may result in immediate suspension, forfeiture of unredeemed Credits, invoicing for
          unlicensed use, and referral to law enforcement or civil action.
        </p>
      </LegalSection>
      <LegalSection id="ip" title="8. Intellectual Property and Image Rights">
        <LegalSubsection title="8.1 The Platform">
          <p>
            The Services — including the website, software, source code, user interface, design, layout, text,
            logos, and the EditGenlx name and marks — are owned by EditGenlx or its licensors and are
            protected by copyright, trademark, and other laws. We grant you a limited, revocable,
            non-exclusive, non-transferable license to access and use the Services for their intended purpose.
            No other rights are granted.
          </p>
        </LegalSubsection>
        <LegalSubsection title="8.2 Proofs, Previews, and Unredeemed Gallery Images">
          <p>
            <strong className="text-slate-200">
              EditGenlx and the photographer retain exclusive copyright, intellectual property rights, title,
              and ownership in all preview images, proofs, and watermarked gallery displays prior to download.
            </strong>
            {
              " Unredeemed gallery images may not be copied, screenshotted, reproduced, printed, edited, posted, or distributed in any manner, in any medium, without our prior written authorization. Access to a gallery is a viewing privilege only and conveys no ownership or license."
            }
          </p>
        </LegalSubsection>
        <LegalSubsection title="8.3 Transfer of Copyright Upon Download">
          <Callout tone="good">
            Upon (a) your outright purchase of a specific photograph or your redemption of Credits for its
            full-resolution file, and (b) our receipt of cleared payment in full, EditGenlx hereby irrevocably
            assigns and transfers to you all right, title, interest, and copyright in and to that specific
            photograph, including the exclusive rights of reproduction, distribution, public display, public
            performance, and preparation of derivative works.
          </Callout>
          <p>
            {
              "This Section 8.3 is intended to operate as a written instrument of assignment signed by EditGenlx for purposes of 17 U.S.C. § 204(a), effective automatically as to each photograph at the moment the conditions above are satisfied. You may request a separate countersigned assignment for any specific image by writing to "
            }
            <SupportEmail />, and we will provide one at no charge.
          </p>
          <p>
            Following transfer, you may print, publish, display, license, modify, and commercially exploit
            that photograph without restriction and without further payment or attribution to us.
          </p>
          <p>
            <strong className="text-slate-200">
              If, for any reason, the assignment in this Section is held unenforceable or ineffective in whole
              or in part, EditGenlx instead grants you a worldwide, perpetual, irrevocable, royalty-free,
              fully paid, transferable, sublicensable, exclusive license to use that photograph for any
              purpose whatsoever
            </strong>
            , to the maximum extent permitted by law, so that your practical rights are preserved.
          </p>
        </LegalSubsection>
        <LegalSubsection title="8.4 Our Retained Portfolio Rights">
          <p>
            {
              "Notwithstanding Section 8.3, you grant back to EditGenlx a perpetual, worldwide, royalty-free, non-exclusive license to reproduce and display each photograph we create for you in our professional portfolio, website, social media, printed samples, awards submissions, and promotional and marketing materials, together with the right to retain archival copies. You may request that we exclude a specific image from promotional use by written notice to "
            }
            <SupportEmail />, and we will honor reasonable requests on a going-forward basis.
          </p>
        </LegalSubsection>
        <LegalSubsection title="8.5 What the Transfer Does Not Include">
          <p>
            {"Transfer of copyright in a photograph does "}
            <strong className="text-slate-200">not</strong>
            {" transfer or grant:"}
          </p>
          <LegalList
            items={[
              "Rights of publicity, privacy, or personality of any person depicted;",
              "Trademark, logo, uniform, mascot, venue, artwork, or league or association rights appearing in the image;",
              "Any model, minor, or property release; or",
              "Rights in our watermarks, branding, presets, or editing tools.",
            ]}
          />
          <p>
            Securing any additional clearance required for your intended use is your responsibility, and you
            use the image at your own risk.
          </p>
        </LegalSubsection>
        <LegalSubsection title="8.6 Feedback">
          <p>
            If you send us suggestions, ideas, or feedback about the Services, you grant us an unrestricted,
            perpetual, royalty-free right to use them without obligation or compensation to you.
          </p>
        </LegalSubsection>
      </LegalSection>
      <LegalSection id="dmca" title="9. Copyright Complaints (DMCA)">
        <p>
          {
            "If you believe material accessible through the Services infringes your copyright, send a written notice to "
          }
          <SupportEmail />
          {
            " with the subject line “DMCA Notice,” including: (1) your physical or electronic signature; (2) identification of the copyrighted work; (3) identification of the allegedly infringing material and its location; (4) your contact information; (5) a statement that you have a good-faith belief the use is unauthorized; and (6) a statement, under penalty of perjury, that the information is accurate and that you are authorized to act on the owner's behalf."
          }
        </p>
        <p>
          We will respond to valid notices and may remove material and terminate repeat infringers' Accounts.
        </p>
      </LegalSection>
      <LegalSection id="third-party" title="10. Third-Party Services">
        <p>
          The Services depend on third-party providers, including Stripe (payments), Supabase (authentication
          and database), Resend (transactional email), Cloudflare R2 and Backblaze B2 (object storage and
          content delivery), and Google Analytics (usage analytics). We are not responsible for the acts,
          omissions, availability, or policies of these providers. Your use of any third-party service is
          governed by that provider's own terms.
        </p>
      </LegalSection>
      <LegalSection id="warranties" title="11. Disclaimer of Warranties">
        <Callout tone="warn">
          THE SERVICES AND ALL CONTENT ARE PROVIDED “AS IS” AND “AS AVAILABLE,” WITHOUT WARRANTY OF ANY KIND.
        </Callout>
        <p>
          To the fullest extent permitted by law, EditGenlx disclaims all warranties, express, implied, or
          statutory, including any implied warranties of merchantability, fitness for a particular purpose,
          title, non-infringement, and any warranties arising from course of dealing or usage of trade.
        </p>
        <p>
          Without limiting the foregoing, we do not warrant that: the Services will be uninterrupted, timely,
          secure, or error-free; that galleries, downloads, or emails will always be available or delivered;
          that files will be free of defects; or that data will not be lost. You are responsible for
          maintaining your own backups of Delivered Images.
        </p>
        <p>
          Some jurisdictions do not allow the exclusion of implied warranties, so some of the above may not
          apply to you.
        </p>
      </LegalSection>
      <LegalSection id="liability" title="12. Limitation of Liability">
        <p>
          <strong className="text-slate-200">TO THE MAXIMUM EXTENT PERMITTED BY LAW:</strong>
        </p>
        <ol className="space-y-3 list-decimal list-outside pl-5 marker:text-slate-600">
          <li>
            In no event will EditGenlx, its owners, officers, employees, contractors, or agents be liable for
            any indirect, incidental, special, consequential, exemplary, or punitive damages, or for lost
            profits, lost revenue, lost business, lost goodwill, loss of data, or cost of substitute services,
            arising out of or relating to the Services, however caused and under any theory of liability, even
            if advised of the possibility of such damages.
          </li>
          <li>
            <strong className="text-slate-200">
              Our total aggregate liability arising out of or relating to these Terms or the Services will not
              exceed the greater of (a) the total amount you paid to EditGenlx in the six (6) months
              immediately preceding the event giving rise to the claim, or (b) one hundred U.S. dollars (US
              $100.00).
            </strong>
          </li>
          <li>
            In the specific case of a failure to deliver, capture, or preserve photographs — including from
            equipment failure, data corruption, storage-provider failure, or loss in transit — our liability
            is limited to a refund of the amounts paid for the affected session or images, or, at your
            election, a reshoot where practicable.
          </li>
        </ol>
        <p>
          Some jurisdictions do not allow certain limitations of liability, so portions of this Section may
          not apply to you. Nothing in these Terms limits liability for fraud, willful misconduct, or any
          liability that cannot lawfully be limited.
        </p>
      </LegalSection>
      <LegalSection id="indemnification" title="13. Indemnification">
        <p>
          You agree to defend, indemnify, and hold harmless EditGenlx and its owners, officers, employees,
          contractors, and agents from and against any claims, demands, actions, damages, losses, liabilities,
          judgments, settlements, costs, and expenses (including reasonable attorneys' fees) arising out of or
          related to:
        </p>
        <LegalList
          items={[
            "Your use or misuse of the Services;",
            "Your breach of these Terms or of any law or third-party right;",
            "Your use, publication, or distribution of any photograph, including any claim of defamation, invasion of privacy, or violation of a right of publicity or trademark;",
            "Your failure to obtain required consents, permits, or releases in connection with a Booking; or",
            "Content or instructions you provide to us.",
          ]}
        />
        <p>
          We reserve the right to assume exclusive defense and control of any matter subject to
          indemnification, at your expense, and you agree to cooperate with our defense.
        </p>
      </LegalSection>
      <LegalSection id="disputes" title="14. Dispute Resolution">
        <LegalSubsection title="14.1 Informal Resolution First">
          <p>
            {"Before filing any claim, you agree to contact us at "}
            <SupportEmail />
            {
              " with a written description of the dispute and the relief sought, and to negotiate in good faith for at least"
            }{" "}
            <strong className="text-slate-200">thirty (30) days</strong>. Most issues are resolved at this
            stage.
          </p>
        </LegalSubsection>
        <LegalSubsection title="14.2 Governing Law">
          <p>
            {
              "These Terms and any dispute arising out of or relating to them or the Services are governed by the laws of the "
            }
            <strong className="text-slate-200">State of Wisconsin, USA</strong>, without regard to its
            conflict-of-laws principles. The United Nations Convention on Contracts for the International Sale
            of Goods does not apply.
          </p>
        </LegalSubsection>
        <LegalSubsection title="14.3 Venue">
          <p>
            You and EditGenlx agree that the exclusive venue for any dispute not resolved informally will be
            the state or federal courts located in the State of Wisconsin, and you consent to the personal
            jurisdiction of those courts and waive any objection based on inconvenient forum.
          </p>
        </LegalSubsection>
        <LegalSubsection title="14.4 Class Action and Jury Trial Waiver">
          <Callout tone="warn">
            To the extent permitted by law, you and EditGenlx each waive any right to a trial by jury and
            agree that claims may be brought only in an individual capacity, and not as a plaintiff or class
            member in any purported class, collective, or representative proceeding.
          </Callout>
        </LegalSubsection>
        <LegalSubsection title="14.5 Time Limit">
          <p>
            Any claim arising out of or relating to the Services must be filed within{" "}
            <strong className="text-slate-200">one (1) year</strong>
            {
              " after the claim arose, or it is permanently barred, except where a longer period is required by law."
            }
          </p>
        </LegalSubsection>
        <LegalSubsection title="14.6 Small Claims">
          <p>
            Either party may bring an individual action in small claims court for disputes within that court's
            jurisdiction.
          </p>
        </LegalSubsection>
      </LegalSection>
      <LegalSection id="general" title="15. General Provisions">
        <p>
          <strong className="text-slate-200">Changes to These Terms.</strong>
          {
            " We may modify these Terms at any time. Material changes will be posted here with an updated “Last updated” date and, where appropriate, notified by email. Continued use of the Services after changes take effect constitutes acceptance. If you do not agree, stop using the Services and close your Account."
          }
        </p>
        <p>
          <strong className="text-slate-200">Changes to the Services.</strong>
          {" We may add, modify, suspend, or discontinue any part of the Services at any time."}
        </p>
        <p>
          <strong className="text-slate-200">Force Majeure.</strong>
          {
            " We are not liable for any delay or failure to perform caused by events beyond our reasonable control, including severe weather, natural disaster, epidemic, labor action, utility or internet failure, third-party provider outage, government action, or civil unrest."
          }
        </p>
        <p>
          <strong className="text-slate-200">Severability.</strong>
          {
            " If any provision is held unenforceable, it will be modified to the minimum extent necessary or severed, and the remaining provisions will remain in full force."
          }
        </p>
        <p>
          <strong className="text-slate-200">No Waiver.</strong>
          {" Our failure to enforce any provision is not a waiver of our right to do so later."}
        </p>
        <p>
          <strong className="text-slate-200">Assignment.</strong>
          {
            " You may not assign these Terms without our prior written consent. We may assign them freely, including in connection with a merger, acquisition, or sale of assets."
          }
        </p>
        <p>
          <strong className="text-slate-200">Independent Contractor.</strong>
          {
            " Nothing in these Terms creates a partnership, joint venture, employment, or agency relationship. We provide services as an independent contractor."
          }
        </p>
        <p>
          <strong className="text-slate-200">Entire Agreement.</strong>
          {
            " These Terms, together with the Privacy Policy, the Refund & Cancellation Policy, and any written Booking confirmation, constitute the entire agreement between you and EditGenlx and supersede all prior understandings on the subject. In the event of a conflict, a signed Booking agreement controls over these Terms as to the specific Booking."
          }
        </p>
        <p>
          <strong className="text-slate-200">Notices.</strong>
          {
            " Legal notices to you may be sent to the email address on your Account. Notices to us must be sent to "
          }
          <SupportEmail />.
        </p>
        <p>
          <strong className="text-slate-200">Survival.</strong>
          {" Sections 5, 7, 8, 11, 12, 13, 14, and 15 survive termination."}
        </p>
      </LegalSection>
      <LegalSection id="contact" title="16. Contact">
        <p>
          {"Questions about these Terms: "}
          <SupportEmail />. See also our{" "}
          <Link to="/privacy" className="text-[#6cc255] underline underline-offset-2">
            Privacy Policy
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
export default u;
