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
const re = breadcrumbJsonLd([
  {
    name: "Home",
    path: "/",
  },
  {
    name: "Refund & Cancellation Policy",
    path: "/refund-policy",
  },
]);
const ie = "August 31, 2026";
const ae = [
  {
    id: "overview",
    label: "Overview",
  },
  {
    id: "downloads",
    label: "Digital Downloads and Purchased Images",
  },
  {
    id: "bundles",
    label: "Credit Bundles",
  },
  {
    id: "cancellations",
    label: "Booking Cancellations",
  },
  {
    id: "weather",
    label: "Weather and Facility Closures",
  },
  {
    id: "quality",
    label: "Photo Quality Disputes",
  },
  {
    id: "how-to",
    label: "How to Request a Refund",
  },
  {
    id: "chargebacks",
    label: "Chargebacks",
  },
  {
    id: "general",
    label: "General Terms",
  },
  {
    id: "contact",
    label: "Contact",
  },
];
function d() {
  let n = {
    title: "Refund & Cancellation Policy",
    description:
      "When refunds, credits, and reschedules are available for EditGenlx downloads, credit bundles, and photography bookings — including the 24-hour cancellation window and weather policy.",
    path: "/refund-policy",
    jsonLd: re,
  };
  useSEO(n);
  return (
    <LegalLayout
      title="Refund & Cancellation Policy"
      lastUpdated={ie}
      currentPath="/refund-policy"
      toc={ae}
      intro="When refunds, credits, and reschedules are available for purchases made through EditGenlx. This policy forms part of our Terms of Service."
    >
      <LegalSection id="overview" title="1. Overview">
        <p>
          This Refund & Cancellation Policy explains when refunds, credits, and reschedules are available for
          purchases made through editgenlx.com. It forms part of our{" "}
          <Link to="/terms" className="text-[#6cc255] underline underline-offset-2">
            Terms of Service
          </Link>
          .
        </p>
        <Callout tone="good">
          We want you to be happy with your images. If something has gone wrong, contact{" "}
          <a href="mailto:support@editgenlx.com" className="tap-area underline underline-offset-2">
            support@editgenlx.com
          </a>{" "}
          before anything else — most issues are resolved the same day.
        </Callout>
        <LegalSubsection title="Quick summary">
          <LegalTable
            head={["Situation", "Outcome"]}
            rows={[
              ["Unused credit bundle", "100% refund"],
              ["Credit bundle with any credit used", "Non-refundable"],
              ["Downloaded / accessed image", "Final sale, except technical error"],
              ["Booking cancelled 24+ hours ahead", "100% refund"],
              ["Booking cancelled under 24 hours", "40%–80% refund, depending on stage"],
              ["Weather or facility cancellation", "100% refund or free reschedule, your choice"],
              ["Photo quality dispute", "10 universal download credits"],
            ]}
          />
        </LegalSubsection>
      </LegalSection>
      <LegalSection id="downloads" title="2. Digital Downloads and Purchased Images">
        <LegalSubsection title="2.1 All Downloads Are Final">
          <p>
            Because full-resolution files are delivered instantly and cannot be returned,{" "}
            <strong className="text-slate-200">
              all sales of digital images are final once the image has been downloaded or otherwise accessed
              in full resolution.
            </strong>
            {" Copyright in the image transfers to you at that moment under Section 8 of our"}{" "}
            <Link to="/terms" className="text-[#6cc255] underline underline-offset-2">
              Terms of Service
            </Link>
            , and the sale cannot be reversed.
          </p>
        </LegalSubsection>
        <LegalSubsection title="2.2 Technical Error Exception">
          <p>
            We will replace the file or refund the purchase if you experienced a genuine technical failure,
            including:
          </p>
          <LegalList
            items={[
              "A download link that never worked, expired prematurely, or was never delivered;",
              "A file that is corrupted, truncated, or will not open;",
              "Delivery of the wrong image, wrong gallery, or wrong resolution;",
              "A duplicate charge or duplicate credit deduction for the same image; or",
              "A failed download that still consumed credits.",
            ]}
          />
          <p>
            <strong className="text-slate-200">
              Our first remedy is to fix the file or re-issue the link.
            </strong>{" "}
            If we cannot deliver a working, correct file, we will refund the purchase or restore the credits.
          </p>
          <p>
            {"Report technical errors within "}
            <strong className="text-slate-200">14 days</strong>
            {" of the download attempt so that logs and links are still available for us to verify."}
          </p>
        </LegalSubsection>
        <LegalSubsection title="2.3 Not Covered">
          <p>
            Change of mind, buying the wrong image by mistake after successfully downloading it,
            dissatisfaction with a subject's pose or expression, or files that will not open due to your own
            device, storage, or software are not technical errors. We are still glad to help you troubleshoot.
          </p>
        </LegalSubsection>
      </LegalSection>
      <LegalSection id="bundles" title="3. Credit Bundles">
        <LegalSubsection title="3.1 Unused Bundles — 100% Refund">
          <p>
            Credit packages are eligible for a{" "}
            <strong className="text-slate-200">
              full 100% refund to your original payment method, provided no credits from that specific bundle
              have been used.
            </strong>
          </p>
        </LegalSubsection>
        <LegalSubsection title="3.2 Partially Used Bundles — Non-Refundable">
          <p>
            <strong className="text-slate-200">
              Once any photo has been downloaded using credits from a bundle, all remaining credits in that
              bundle become strictly non-refundable.
            </strong>
            {
              " This applies regardless of how many credits remain. Unused credits stay on your account and remain redeemable across your galleries."
            }
          </p>
        </LegalSubsection>
        <LegalSubsection title="3.3 How Bundles Are Tracked">
          <p>
            Credits are tracked per bundle in the order purchased. If you hold multiple bundles, redemptions
            are applied to the oldest eligible bundle first, and each remaining untouched bundle stays
            independently refundable under Section 3.1.
          </p>
        </LegalSubsection>
        <LegalSubsection title="3.4 Credit Terms">
          <p>
            Credits are non-transferable between accounts, have no cash value except as stated in this Policy,
            and cannot be exchanged for cash outside of a qualifying refund.
          </p>
        </LegalSubsection>
      </LegalSection>
      <LegalSection id="cancellations" title="4. Booking Cancellations">
        <LegalSubsection title="4.1 Cancelled 24 or More Hours in Advance — 100% Refund">
          <p>
            {"Bookings cancelled with "}
            <strong className="text-slate-200">more than 24 hours of advance notice</strong> {"receive a "}
            <strong className="text-slate-200">full 100% refund, no questions asked</strong>, including any
            retainer.
          </p>
        </LegalSubsection>
        <LegalSubsection title="4.2 Cancelled Less Than 24 Hours in Advance — 40% to 80% Refund">
          <p>
            {"For cancellations made "}
            <strong className="text-slate-200">less than 24 hours</strong>
            {" before the scheduled start time, a partial refund of"}{" "}
            <strong className="text-slate-200">40% to 80%</strong>
            {" is issued, based on how far preparation had progressed at the time of cancellation:"}
          </p>
          <LegalTable
            head={["Stage at time of cancellation", "Refund"]}
            rows={[
              ["Notice given, travel not yet started", "80%"],
              ["Travel to the location had commenced", "60%"],
              ["Photographer had already arrived on-site", "40%"],
            ]}
          />
          <p>
            The retained portion covers reserved time that can no longer be rebooked, travel, and preparation.
            We determine the applicable stage in good faith from our travel and scheduling records and will
            explain the determination on request.
          </p>
        </LegalSubsection>
        <LegalSubsection title="4.3 No-Shows">
          <p>
            If the client, subject, or team fails to appear at the agreed time and location without notice,
            and we are on-site or en route, the booking is treated as an on-site cancellation (
            <strong className="text-slate-200">40% refund</strong>). We will wait a reasonable period and
            attempt to reach you before closing out the session.
          </p>
        </LegalSubsection>
        <LegalSubsection title="4.4 Client Rescheduling">
          <p>
            You may reschedule at no cost with more than 24 hours' notice, subject to availability. Reschedule
            requests made inside 24 hours are treated as a late cancellation under Section 4.2, though we will
            apply retained amounts to a new date where reasonably possible.
          </p>
        </LegalSubsection>
        <LegalSubsection title="4.5 Access, Safety, and Consent Failures">
          <p>
            If a session cannot proceed because required venue access, permits, credentials, or consents are
            unavailable, or because conditions are unsafe, the booking is treated as a client-caused
            cancellation under Section 4.2 based on our stage of arrival.
          </p>
        </LegalSubsection>
      </LegalSection>
      <LegalSection id="weather" title="5. Weather, Facility Closures, and Event Cancellations">
        <p>
          If a session, game, or event is cancelled due to{" "}
          <strong className="text-slate-200">severe weather or facility closures</strong>, you may choose
          either:
        </p>
        <LegalList
          items={[
            <>
              <strong className="text-slate-200">An immediate 100% refund</strong>, or
            </>,
            <>
              <strong className="text-slate-200">A complimentary reschedule</strong>
              {" to a future date, at no additional charge."}
            </>,
          ]}
        />
        <p>
          This applies whether the cancellation is called by you, by us, or by the venue, league, or
          organizer. It also covers other events outside either party's reasonable control, such as power
          outages, natural disasters, or government or public-health closures.
        </p>
        <p>
          If we cannot perform because of our own illness, equipment failure, or emergency, you receive the
          same choice, and we will make reasonable efforts to arrange a qualified substitute photographer if
          you prefer.
        </p>
      </LegalSection>
      <LegalSection id="quality" title="6. Photo Quality Disputes">
        <p>
          If delivered images do not meet the agreed quality standards, tell us within{" "}
          <strong className="text-slate-200">14 days</strong>
          {" of gallery delivery and identify the specific images and the issue."}
        </p>
        <p>
          If we agree the standard was not met, an adjustment item titled{" "}
          <strong className="text-slate-200">“Disputed Photo Quality”</strong>
          {" is added to your account, granting "}
          <strong className="text-slate-200">
            {10}
            {" universal download credits"}
          </strong>
          . These credits:
        </p>
        <LegalList
          items={[
            "Are redeemable across all current and future galleries on your account;",
            "Do not expire; and",
            "Are provided in addition to your existing balance.",
          ]}
        />
        <p>
          Where a technical defect is present in the file itself (corruption, wrong export, delivery error),
          Section 2.2 applies instead, and we will correct or refund the file directly.
        </p>
        <p>
          Quality disputes cover objective deficiencies such as unintended blur, incorrect exposure, or
          processing errors. They do not cover artistic style, subject expression, weather or lighting
          conditions at the event, or moments that were not captured.
        </p>
      </LegalSection>
      <LegalSection id="how-to" title="7. How to Request a Refund or Report a Problem">
        <Callout tone="good">
          Signed in? The fastest route is the{" "}
          <Link to="/account" className="tap-area underline underline-offset-2">
            purchase history
          </Link>
          {" on your account — open the order and use "}
          <strong>Request a refund</strong>. It reaches us with your order details already attached.
        </Callout>
        <LegalSubsection title="Step 1 — Contact Support">
          <p>
            {"Email "}
            <SupportEmail />. Use a clear subject line such as{" "}
            <code className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 text-xs">
              Refund Request — Order #12345
            </code>{" "}
            or{" "}
            <code className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 text-xs">
              Download Error — Gallery [name]
            </code>
            .
          </p>
        </LegalSubsection>
        <LegalSubsection title="Step 2 — Include These Details">
          <LegalList
            items={[
              "Your account email address",
              "Order or invoice number, and purchase date",
              "Gallery name and the specific image filenames or IDs, where relevant",
              "A description of the issue, including any error message",
              "Screenshots, or the failed download link, if applicable",
              "Your preferred outcome: refund, replacement file, credit restoration, or reschedule",
            ]}
          />
        </LegalSubsection>
        <LegalSubsection title="Step 3 — We Acknowledge">
          <p>
            {"We acknowledge every request within "}
            <strong className="text-slate-200">2 business days</strong>.
          </p>
        </LegalSubsection>
        <LegalSubsection title="Step 4 — We Investigate">
          <p>
            We review our download logs, delivery records, storage systems, and payment records. We may
            request additional detail or ask you to try a specific troubleshooting step (a different browser,
            network, or device). We aim to reach a decision within{" "}
            <strong className="text-slate-200">5 business days</strong>
            {" of having the information we need."}
          </p>
        </LegalSubsection>
        <LegalSubsection title="Step 5 — Resolution">
          <p>
            {
              "We confirm the outcome in writing, explaining how it was determined. Approved refunds are issued to the "
            }
            <strong className="text-slate-200">original payment method</strong>
            {
              " — through Stripe for a card payment, or by the same means you paid if the sale was taken in cash or by transfer. Card refunds typically appear within "
            }
            <strong className="text-slate-200">5–10 business days</strong>, depending on your bank or card
            issuer. Credit restorations and adjustment credits appear on your account immediately.
          </p>
        </LegalSubsection>
        <LegalSubsection title="Step 6 — If You Disagree">
          <p>
            Reply to the same email thread and ask for a review. A second review is conducted before the
            matter is closed. Remaining disputes are handled under the dispute-resolution provisions in our{" "}
            <Link to="/terms" className="text-[#6cc255] underline underline-offset-2">
              Terms of Service
            </Link>
            , governed by the laws of the State of Wisconsin.
          </p>
        </LegalSubsection>
      </LegalSection>
      <LegalSection id="chargebacks" title="8. Chargebacks">
        <Callout tone="warn">
          Please contact us before disputing a charge with your bank or card issuer. Chargebacks filed without
          first contacting us may result in suspension of your account and forfeiture of unredeemed credits
          pending resolution. We supply download logs, delivery records, and this Policy to the issuer when
          responding to disputes.
        </Callout>
      </LegalSection>
      <LegalSection id="general" title="9. General Terms">
        <LegalList
          items={[
            <>
              <strong className="text-slate-200">Method of refund.</strong>
              {
                " Refunds are issued to the original payment method — a card payment is reversed through Stripe, and a payment made in cash or by transfer is returned the same way, against a written receipt. We do not issue third-party refunds."
              }
            </>,
            <>
              <strong className="text-slate-200">Processing fees.</strong>
              {
                " Where a payment processor's fees are non-refundable to us, we still refund the full amounts stated in this Policy."
              }
            </>,
            <>
              <strong className="text-slate-200">Taxes.</strong>
              {" Applicable taxes are refunded proportionally with the refunded amount."}
            </>,
            <>
              <strong className="text-slate-200">Partial refunds.</strong>
              {
                " Where only part of an order is refunded, the remainder of the order stands, and any images you keep remain yours."
              }
            </>,
            <>
              <strong className="text-slate-200">Promotional and bundled purchases.</strong>
              {
                " Discounted or promotional purchases are refunded at the amount actually paid, not the list price. Free or bonus credits carry no cash value and are not refundable."
              }
            </>,
            <>
              <strong className="text-slate-200">Statutory rights.</strong>
              {
                " Nothing in this Policy limits any refund or cancellation right you have under applicable consumer protection law."
              }
            </>,
            <>
              <strong className="text-slate-200">Changes.</strong>
              {
                " We may update this Policy. The version in effect at the time of your purchase or booking governs that transaction."
              }
            </>,
          ]}
        />
      </LegalSection>
      <LegalSection id="contact" title="10. Contact">
        <p>
          {"Refunds, cancellations, and support: "}
          <SupportEmail />. See also our{" "}
          <Link to="/terms" className="text-[#6cc255] underline underline-offset-2">
            Terms of Service
          </Link>
          {" and"}{" "}
          <Link to="/privacy" className="text-[#6cc255] underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
export default d;
