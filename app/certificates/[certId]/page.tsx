"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { getPath } from "@/lib/curriculum";
import { getCertificate, type CertRecord } from "@/lib/certificates";

/**
 * Public certificate verification page. Anyone with the link can view it —
 * the certificate id is an unguessable UUID (see migration 002). The page
 * is print-friendly: use the Print button for a paper/PDF copy.
 */
export default function CertificatePage({ params }: { params: Promise<{ certId: string }> }) {
  const { certId } = use(params);
  const [cert, setCert] = useState<CertRecord | null>(null);
  const [state, setState] = useState<"loading" | "found" | "missing">("loading");
  const [certUrl, setCertUrl] = useState("");

  useEffect(() => {
    setCertUrl(window.location.href);
    getCertificate(certId)
      .then((c) => {
        if (c) { setCert(c); setState("found"); }
        else setState("missing");
      })
      .catch(() => setState("missing"));
  }, [certId]);

  if (state === "loading") return <p className="muted" style={{ marginTop: 40 }}>Loading certificate…</p>;
  if (state === "missing" || !cert) {
    return (
      <div>
        <h1>Certificate not found</h1>
        <p className="muted">
          We couldn&apos;t find a certificate with this link. Check the link and try again — or, if
          this is your certificate in local mode, open it in the same browser where it was issued.
        </p>
        <p><Link href="/">← Back to CodeQuest</Link></p>
      </div>
    );
  }

  const path = getPath(cert.pathId);
  const issued = new Date(cert.issuedAt);
  const date = issued.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  // LinkedIn "Add to profile" deep link: opens LinkedIn with the
  // certification form pre-filled; the learner confirms it there.
  const linkedInUrl =
    "https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME" +
    `&name=${encodeURIComponent(`${path ? path.title : cert.pathId} Certificate`)}` +
    `&organizationName=${encodeURIComponent("CodeQuest")}` +
    `&issueYear=${issued.getFullYear()}` +
    `&issueMonth=${issued.getMonth() + 1}` +
    `&certUrl=${encodeURIComponent(certUrl || `https://mycodequest.vercel.app/certificates/${cert.id}`)}` +
    `&certId=${encodeURIComponent(cert.id)}`;

  return (
    <div>
      <div className="cert-actions">
        <span className="muted">This is a verified CodeQuest certificate. Anyone with this link can view it.</span>
        <span style={{ display: "inline-flex", gap: 8, flexWrap: "wrap" }}>
          <a className="btnlike" style={{ fontSize: 13, padding: "7px 16px" }} href={linkedInUrl} target="_blank" rel="noopener noreferrer">Add to LinkedIn</a>
          <button className="btn small" onClick={() => window.print()}>Print / save as PDF</button>
        </span>
      </div>
      <div className="cert-sheet">
        <div className="cert-inner">
          <div className="cert-brand">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="#6c5ce7" aria-hidden="true">
              <path d="M12 1.8l2.4 7.1 7.1 2.4-7.1 2.4L12 20.8l-2.4-7.1-7.1-2.4 7.1-2.4L12 1.8z" />
            </svg>
            CodeQuest
          </div>
          <div className="kicker">Certificate of Completion</div>
          <p className="cert-this">This certifies that</p>
          <p className="cert-name">{cert.displayName}</p>
          <p className="cert-this">has completed every lesson, exercise, and the capstone of the</p>
          <p className="cert-path">{path ? path.title : cert.pathId}</p>
          {path && <p className="cert-capstone">Capstone: {path.capstoneTitle}</p>}
          {cert.projectName && <p className="cert-capstone">Project track: {cert.projectName}</p>}
          <div className="cert-meta">
            <span>Issued {date}</span>
            <span>Certificate ID: {cert.id}</span>
          </div>
        </div>
      </div>
      <p className="muted" style={{ marginTop: 16 }}>
        <Link href="/">Learn on CodeQuest →</Link>
      </p>
    </div>
  );
}
