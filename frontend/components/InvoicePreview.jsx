"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { invoicePreviewStyles } from "@/assets/dummyStyles";
import { getNavState, setNavState } from "@/lib/navState";
import API_BASE from "@/lib/apiBase";

const PROFILE_ENDPOINT = `${API_BASE}/api/businessProfile/me`;
const INVOICE_ENDPOINT = (id) => `${API_BASE}/api/invoices/${id}`;

function resolveImageUrl(url) {
  if (!url) return null;
  const s = String(url).trim();
  // data URI -> return directly
  if (s.startsWith("data:")) {
    return s;
  }

  if (/localhost|127\.0\.0\.1/.test(s)) {
    try {
      const parsed = new URL(s);
      const path =
        parsed.pathname + (parsed.search || "") + (parsed.hash || "");
      const resolved = `${API_BASE.replace(/\/+$/, "")}${path}`;
      return resolved;
    } catch (e) {
      // fallback: strip host prefix
      const path = s.replace(/^https?:\/\/[^/]+/, "");
      const resolved = `${API_BASE.replace(/\/+$/, "")}${path}`;
      return resolved;
    }
  }

  // absolute http(s) -> return as-is
  if (/^https?:\/\//i.test(s)) {
    return s;
  }

  // relative path like "/uploads/..." or "uploads/..."
  const resolved = `${API_BASE.replace(/\/+$/, "")}/${s.replace(/^\/+/, "")}`;
  return resolved;
}

function readJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

// Load a (possibly cross-origin) image into a data URL for embedding in a PDF.
function toDataUrl(src) {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    } catch {
      resolve(null);
    }
  });
}
function writeJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}
function getStoredInvoices() {
  return readJSON("invoices_v1", []) || [];
}

const defaultProfile = {
  businessName: "",
  email: "",
  address: "",
  phone: "",
  gst: "",
  stampDataUrl: null,
  signatureDataUrl: null,
  logoDataUrl: null,
  defaultTaxPercent: 0,
  signatureName: "",
  signatureTitle: "",
};

function currencyFmt(amount = 0, currency = "USD") {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${Number(amount || 0).toFixed(2)}`;
  }
}

function formatDate(dateInput) {
  if (!dateInput) return "—";
  const d = dateInput instanceof Date ? dateInput : new Date(String(dateInput));
  if (Number.isNaN(d.getTime())) return "—";
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

function normalizeClient(raw) {
  if (!raw) return { name: "", email: "", address: "", phone: "" };
  if (typeof raw === "string")
    return { name: raw, email: "", address: "", phone: "" };
  if (typeof raw === "object") {
    return {
      name: raw.name ?? raw.company ?? raw.client ?? "",
      email: raw.email ?? raw.emailAddress ?? "",
      address: raw.address ?? raw.addr ?? raw.clientAddress ?? "",
      phone: raw.phone ?? raw.contact ?? raw.mobile ?? "",
    };
  }
  return { name: "", email: "", address: "", phone: "" };
}

/* ----------------- icons ----------------- */
const PrintIcon = ({ className = "w-4 h-4" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <path d="M6 14h12v8H6z" />
  </svg>
);
const EditIcon = ({ className = "w-4 h-4" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);
const ArrowLeftIcon = ({ className = "w-4 h-4" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

/* ----------------- component ----------------- */
export default function InvoicePreview() {
  const { id } = useParams();
  const router = useRouter();

  const { getToken } = useAuth();

  // Next's router has no equivalent of react-router's `navigate(to, { state })`;
  // a freshly-created/edited invoice handed off from another page is bridged via
  // sessionStorage, keyed by the id in the URL (read once, then falls back to a
  // server fetch on subsequent visits).
  //
  // Read the handoff state exactly once per mount. getNavState() deletes the entry
  // on read, so calling it on every render breaks under React StrictMode (dev double
  // render): the 2nd render would see null and wrongly fall back to a server fetch
  // using the client-side UUID, producing a 404. Caching in a ref keeps it stable.
  const [invoiceFromState] = useState(() => id ? getNavState(id) : null);
  const [invoice, setInvoice] = useState(() =>
    invoiceFromState ? invoiceFromState : null
  );
  const [loadingInvoice, setLoadingInvoice] = useState(
    !invoiceFromState && Boolean(id)
  );
  const [invoiceError, setInvoiceError] = useState(null);

  const [profile, setProfile] = useState(
    () => readJSON("business_profile", defaultProfile) || defaultProfile
  );
  const [profileLoading, setProfileLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const prevTitleRef = useRef(
    typeof document !== "undefined" ? document.title : ""
  );

  const obtainToken = useCallback(async () => {
    if (typeof getToken !== "function") return null;
    try {
      let token = await getToken({ template: "default" }).catch(() => null);
      if (!token)
        token = await getToken({ forceRefresh: true }).catch(() => null);
      return token;
    } catch {
      return null;
    }
  }, [getToken]);


  useEffect(() => {
    let mounted = true;
    async function fetchInvoice() {
      if (!id || invoiceFromState) return;
      // Only fetch ids the server can resolve (Mongo ObjectId or an INV- number).
      // A client-side UUID (unsaved draft) must come from navState/local, never the API.
      const isServerId =
        /^[0-9a-fA-F]{24}$/.test(id) || /^INV-/i.test(String(id));
      if (!isServerId) {
        setLoadingInvoice(false);
        return;
      }
      setLoadingInvoice(true);
      setInvoiceError(null);
      try {
        const token = await obtainToken();
        const headers = { Accept: "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(INVOICE_ENDPOINT(id), {
          method: "GET",
          headers,
        });
        if (res.ok) {
          const json = await res.json().catch(() => null);
          const data = json?.data ?? json ?? null;
          if (mounted && data) {
            const normalized = {
              ...data,
              id: data._id ?? data.id ?? id,
              items: Array.isArray(data.items)
                ? data.items
                : data.items
                ? [...data.items]
                : [],
              invoiceNumber: data.invoiceNumber ?? data.invoiceNumber ?? "",
              currency: data.currency || "USD",
            };
            setInvoice(normalized);
            return;
          }
        } else {
          console.warn("Failed to fetch invoice from server:", res.status);
        }
      } catch (err) {
        console.warn("Error fetching invoice:", err);
      } finally {
        if (!mounted) return;
        const all = getStoredInvoices();
        const found = all.find(
          (x) => x && (x.id === id || x._id === id || x.invoiceNumber === id)
        );
        if (found) setInvoice(found);
        else setInvoiceError("Invoice not found");
        setLoadingInvoice(false);
      }
    }
    fetchInvoice();
    return () => {
      mounted = false;
    };
  }, [id, invoiceFromState, obtainToken]);


  useEffect(() => {
    let mounted = true;
    async function fetchProfile() {
      setProfileLoading(true);
      try {
        const token = await obtainToken();
        const headers = { Accept: "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(PROFILE_ENDPOINT, { method: "GET", headers });
        if (!res.ok) {
          console.warn("Profile fetch returned non-ok:", res.status);
          setProfileLoading(false);
          return;
        }
        const json = await res.json().catch(() => null);
        const data = json?.data ?? json ?? null;
        if (mounted && data && typeof data === "object") {
          const normalized = {
            businessName:
              data.businessName ?? data.name ?? defaultProfile.businessName,
            email: data.email ?? defaultProfile.email,
            address: data.address ?? defaultProfile.address,
            phone: data.phone ?? defaultProfile.phone,
            gst: data.gst ?? defaultProfile.gst,
            stampDataUrl:
              data.stampUrl ?? data.stampDataUrl ?? defaultProfile.stampDataUrl,
            signatureDataUrl:
              data.signatureUrl ??
              data.signatureDataUrl ??
              defaultProfile.signatureDataUrl,
            logoDataUrl:
              data.logoUrl ?? data.logoDataUrl ?? defaultProfile.logoDataUrl,
            defaultTaxPercent: Number.isFinite(Number(data.defaultTaxPercent))
              ? Number(data.defaultTaxPercent)
              : defaultProfile.defaultTaxPercent,
            signatureName:
              data.signatureOwnerName ??
              data.signatureName ??
              defaultProfile.signatureName,
            signatureTitle:
              data.signatureOwnerTitle ??
              data.signatureTitle ??
              defaultProfile.signatureTitle,
          };
          setProfile(normalized);
          try {
            writeJSON("business_profile", normalized);
          } catch {}
        }
      } catch (err) {
        console.warn("Error fetching profile:", err);
      } finally {
        if (mounted) setProfileLoading(false);
      }
    }

    const stored = readJSON("business_profile", null);
    if (!stored) fetchProfile();
    return () => {
      mounted = false;
    };
  }, [obtainToken]);


  useEffect(() => {
    if (!invoice) return;
    const invoiceNumber =
      invoice.invoiceNumber || invoice.id || `invoice-${Date.now()}`;
    const safe = `Invoice-${String(invoiceNumber).replace(
      /[^\w\-_.() ]/g,
      "_"
    )}`;
    const prev = prevTitleRef.current ?? document.title;
    if (document.title !== safe) document.title = safe;
    return () => {
      try {
        document.title = prev;
      } catch {}
    };
  }, [invoice]);


  const handlePrint = useCallback(() => {
    const invoiceNumber =
      (invoice && (invoice.invoiceNumber || invoice.id)) ||
      `invoice-${Date.now()}`;
    const safe = `Invoice-${String(invoiceNumber).replace(
      /[^\w\-_.() ]/g,
      "_"
    )}`;

    const prevTitle = document.title;
    document.title = safe;
    window.print();

    // Restore title after a delay
    setTimeout(() => {
      document.title = prevTitle;
    }, 500);
  }, [invoice]);

  const handleDownloadPdf = useCallback(async () => {
    if (!invoice) return;
    setPdfLoading(true);
    try {
      const { jsPDF } = await import("jspdf");

      const items = Array.isArray(invoice.items) ? invoice.items : [];
      const subtotal = items.reduce(
        (s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0),
        0
      );
      const taxPercent = Number(invoice.taxPercent ?? profile.defaultTaxPercent ?? 0);
      const tax = (subtotal * taxPercent) / 100;
      const total = subtotal + tax;
      const client = normalizeClient(invoice.client);
      const currency = invoice.currency || "USD";

      const doc = new jsPDF();
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 16;
      let y = margin;

      const fmt = (n) => {
        try {
          return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency,
          }).format(Number(n || 0));
        } catch {
          return `${currency} ${Number(n || 0).toFixed(2)}`;
        }
      };

      // Logo (optional)
      const logoSrc = resolveImageUrl(invoice.logoDataUrl ?? profile.logoDataUrl ?? null);
      if (logoSrc) {
        try {
          const dataUrl = await toDataUrl(logoSrc);
          if (dataUrl) doc.addImage(dataUrl, "PNG", margin, y, 22, 22);
        } catch {
          /* ignore logo errors */
        }
      }

      // From / business block
      const fromName = invoice.fromBusinessName || profile.businessName || "—";
      const fromAddress = invoice.fromAddress || profile.address || "";
      const fromEmail = invoice.fromEmail || profile.email || "";
      const fromPhone = invoice.fromPhone || profile.phone || "";
      const fromTax = invoice.fromTaxId || invoice.fromGst || profile.taxId || profile.gst || "";

      doc.setFontSize(18);
      doc.setFont(undefined, "bold");
      doc.text(fromName, logoSrc ? margin + 26 : margin, y + 8);
      doc.setFontSize(10);
      doc.setFont(undefined, "normal");
      let fy = y + 16;
      if (fromAddress) {
        doc.text(doc.splitTextToSize(fromAddress, 80), logoSrc ? margin + 26 : margin, fy);
        fy += 8;
      }
      if (fromEmail) {
        doc.text(`Email: ${fromEmail}`, logoSrc ? margin + 26 : margin, fy);
        fy += 6;
      }
      if (fromPhone) {
        doc.text(`Phone: ${fromPhone}`, logoSrc ? margin + 26 : margin, fy);
        fy += 6;
      }
      if (fromTax) {
        doc.text(`Tax ID: ${fromTax}`, logoSrc ? margin + 26 : margin, fy);
        fy += 6;
      }

      // Invoice title / number / dates (right side)
      const rightX = pageW - margin;
      doc.setFont(undefined, "bold");
      doc.setFontSize(22);
      doc.text("INVOICE", rightX, y + 8, { align: "right" });
      doc.setFontSize(11);
      doc.text(`#${invoice.invoiceNumber || invoice.id || ""}`, rightX, y + 16, { align: "right" });
      doc.setFont(undefined, "normal");
      doc.setFontSize(10);
      doc.text(`Invoice Date: ${invoice.issueDate ? formatDate(invoice.issueDate) : "—"}`, rightX, y + 24, { align: "right" });
      doc.text(`Due Date: ${invoice.dueDate ? formatDate(invoice.dueDate) : "—"}`, rightX, y + 30, { align: "right" });
      doc.text(`Status: ${invoice.status ? invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1) : "Draft"}`, rightX, y + 36, { align: "right" });

      y = Math.max(fy, y + 44) + 6;

      // Bill to
      doc.setFont(undefined, "bold");
      doc.setFontSize(10);
      doc.text("Bill To", margin, y);
      doc.setFont(undefined, "normal");
      doc.setFontSize(11);
      let by = y + 7;
      doc.text(client.name || "Client Name", margin, by);
      by += 6;
      if (client.address) {
        doc.setFontSize(10);
        doc.text(doc.splitTextToSize(client.address, 90), margin, by);
        by += 8;
      }
      if (client.email) {
        doc.text(client.email, margin, by);
        by += 6;
      }
      if (client.phone) {
        doc.text(client.phone, margin, by);
        by += 6;
      }
      y = by + 6;

      // Items table header
      const colX = [margin, margin + 82, margin + 112, pageW - margin];
      const rowH = 8;
      doc.setFillColor(240, 240, 240);
      doc.rect(margin, y - 4, pageW - margin * 2, rowH, "F");
      doc.setFont(undefined, "bold");
      doc.setFontSize(10);
      doc.text("Description", colX[0] + 2, y + 2);
      doc.text("Qty", colX[1], y + 2, { align: "right" });
      doc.text("Unit Price", colX[2], y + 2, { align: "right" });
      doc.text("Total", colX[3], y + 2, { align: "right" });
      y += rowH + 2;

      doc.setFont(undefined, "normal");
      items.forEach((it) => {
        const descLines = doc.splitTextToSize(String(it.description || "Item"), 78);
        const lineH = Math.max(6, descLines.length * 5);
        doc.text(descLines, colX[0] + 2, y + 2);
        doc.text(String(it.qty ?? 0), colX[1], y + 2, { align: "right" });
        doc.text(fmt(it.unitPrice), colX[2], y + 2, { align: "right" });
        doc.text(fmt(Number(it.qty || 0) * Number(it.unitPrice || 0)), colX[3], y + 2, { align: "right" });
        y += lineH + 2;
        if (y > pageH - 60) {
          doc.addPage();
          y = margin;
        }
      });

      y += 6;

      // Totals (right aligned block)
      const boxW = 70;
      const boxX = pageW - margin - boxW;
      doc.setFillColor(248, 248, 248);
      doc.rect(boxX, y - 4, boxW, 30, "F");
      doc.setFontSize(10);
      doc.text("Subtotal", boxX + 4, y + 4);
      doc.text(fmt(subtotal), pageW - margin - 4, y + 4, { align: "right" });
      doc.text(`Tax (${taxPercent}%)`, boxX + 4, y + 12);
      doc.text(fmt(tax), pageW - margin - 4, y + 12, { align: "right" });
      doc.setFont(undefined, "bold");
      doc.setFontSize(12);
      doc.text("Total", boxX + 4, y + 22);
      doc.text(fmt(total), pageW - margin - 4, y + 22, { align: "right" });
      y += 34;

      // Notes
      if (invoice.notes) {
        doc.setFont(undefined, "normal");
        doc.setFontSize(10);
        const noteLines = doc.splitTextToSize(`Notes: ${invoice.notes}`, pageW - margin * 2);
        doc.text(noteLines, margin, y);
        y += noteLines.length * 5 + 6;
      }

      // Signature / stamp (optional)
      const sigSrc = resolveImageUrl(invoice.signatureDataUrl ?? profile.signatureDataUrl ?? null);
      const stampSrc = resolveImageUrl(invoice.stampDataUrl ?? profile.stampDataUrl ?? null);
      if (sigSrc || stampSrc) {
        if (y > pageH - 50) {
          doc.addPage();
          y = margin;
        }
        if (sigSrc) {
          try {
            const d = await toDataUrl(sigSrc);
            if (d) {
              doc.addImage(d, "PNG", margin, y, 40, 18);
              doc.setFontSize(9);
              const nm = invoice.signatureName ?? profile.signatureName ?? "";
              const tt = invoice.signatureTitle ?? profile.signatureTitle ?? "";
              if (nm) doc.text(nm, margin, y + 22);
              if (tt) doc.text(tt, margin, y + 27);
            }
          } catch {
            /* ignore */
          }
        }
        if (stampSrc) {
          try {
            const d = await toDataUrl(stampSrc);
            if (d) doc.addImage(d, "PNG", pageW / 2 - 20, y, 40, 18);
          } catch {
            /* ignore */
          }
        }
      }

      // Footer on every page
      const pageCount = doc.internal.getNumberOfPages();
      for (let p = 1; p <= pageCount; p++) {
        doc.setPage(p);
        doc.setFont(undefined, "normal");
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(
          "Thank you for your business. Generated by PromptToInvoice",
          pageW / 2,
          pageH - 10,
          { align: "center" }
        );
        doc.text(`Page ${p}/${pageCount}`, pageW - margin, pageH - 10, { align: "right" });
        doc.setTextColor(0);
      }

      const invoiceNumber = invoice.invoiceNumber || invoice.id || `invoice-${Date.now()}`;
      const safe = `Invoice-${String(invoiceNumber).replace(/[^\w\-_.() ]/g, "_")}`;
      doc.save(`${safe}.pdf`);
    } catch (err) {
      console.error("PDF export failed:", err);
      alert("Failed to generate PDF. Try the Print / Save as PDF option instead.");
    } finally {
      setPdfLoading(false);
    }
  }, [invoice, profile]);

  if (!invoice && (loadingInvoice || profileLoading)) {
    return <div className="p-6">Loading…</div>;
  }
  if (!invoice) {
    return (
      <div className={invoicePreviewStyles.pageContainer}>
        <div className={invoicePreviewStyles.emptyStateContainer}>
          <div className={invoicePreviewStyles.emptyStateCard}>
            <div className={invoicePreviewStyles.emptyStateIconContainer}>
              <svg
                className={invoicePreviewStyles.emptyStateIcon}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <h3 className={invoicePreviewStyles.emptyStateTitle}>
              Invoice Not Found
            </h3>
            <p className={invoicePreviewStyles.emptyStateMessage}>
              The invoice you're looking for doesn't exist or may have been
              deleted.
            </p>
            <div className="mt-6">
              <button
                onClick={() => router.back()}
                className={invoicePreviewStyles.emptyStateButton}
              >
                <ArrowLeftIcon className="w-4 h-4" /> Back to Invoices
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const items = (
    invoice.items && Array.isArray(invoice.items) ? invoice.items : []
  ).filter(Boolean);
  const subtotal = items.reduce(
    (s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0),
    0
  );
  const taxPercent = Number(
    invoice.taxPercent ?? profile.defaultTaxPercent ?? 18
  );
  const tax = (subtotal * taxPercent) / 100;
  const total = subtotal + tax;

  const logo = resolveImageUrl(
    invoice.logoDataUrl ?? profile.logoDataUrl ?? null
  );
  const stamp = resolveImageUrl(
    invoice.stampDataUrl ?? profile.stampDataUrl ?? null
  );
  const signature = resolveImageUrl(
    invoice.signatureDataUrl ?? profile.signatureDataUrl ?? null
  );

  const signatureName = invoice.signatureName ?? profile.signatureName ?? "";
  const signatureTitle = invoice.signatureTitle ?? profile.signatureTitle ?? "";

  const client = normalizeClient(invoice.client);
  const invoiceCurrency = invoice.currency || "USD";

  function goToEdit() {
    setNavState(invoice.id, invoice);
    router.push(`/app/invoices/${invoice.id}/edit`);
  }

  return (
    <div className={invoicePreviewStyles.pageContainer}>
      <div className={invoicePreviewStyles.container}>
        {/* Header Actions */}
        <div
          className={`${invoicePreviewStyles.headerContainer} ${invoicePreviewStyles.noPrint}`}
        >
          <div>
            <h1 className={invoicePreviewStyles.headerTitle}>
              #{invoice.invoiceNumber || invoice.id}
            </h1>
            <p className={invoicePreviewStyles.headerSubtitle}>
              {invoice.client?.name
                ? `Issued for ${invoice.client.name}`
                : "Issued invoice"}
              {" · "}
              <span className={invoicePreviewStyles.headerInvoiceNumber}>
                {(() => {
                  if (!invoice.issueDate) return "no issue date";
                  const parsed = new Date(invoice.issueDate);
                  return Number.isNaN(parsed.getTime())
                    ? invoice.issueDate
                    : parsed.toLocaleDateString("en-US");
                })()}
              </span>
            </p>
          </div>

          <div className={invoicePreviewStyles.headerActions}>
            <button
              onClick={goToEdit}
              className={invoicePreviewStyles.editInvoiceButton}
            >
              <EditIcon className="w-4 h-4" /> Edit invoice
            </button>

            <button
              onClick={handlePrint}
              className={invoicePreviewStyles.printButton}
            >
              <PrintIcon className="w-4 h-4" /> Print
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={pdfLoading}
              className={invoicePreviewStyles.downloadButton}
            >
              <PrintIcon className="w-4 h-4" /> {pdfLoading ? "Preparing…" : "Download PDF"}
            </button>
          </div>
        </div>

        {/* Printable invoice area */}
        <div id="print-area" className={invoicePreviewStyles.printArea}>
          <div className={invoicePreviewStyles.printHeader}>
            <div className={invoicePreviewStyles.companyInfo}>
              {logo && (
                <img
                  src={logo}
                  alt="Company Logo"
                  className={invoicePreviewStyles.logo}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
              <div>
                <div className={invoicePreviewStyles.invoiceFromLabel}>
                  Invoice From
                </div>
                <div className={invoicePreviewStyles.companyName}>
                  {invoice.fromBusinessName || profile.businessName || "—"}
                </div>
                <div className={invoicePreviewStyles.companyAddress}>
                  {invoice.fromAddress || profile.address || "—"}
                </div>
                <div className={invoicePreviewStyles.companyContact}>
                  {invoice.fromEmail || profile.email ? (
                    <div>
                      <strong>Email:</strong>{" "}
                      {invoice.fromEmail || profile.email}
                    </div>
                  ) : null}
                  {invoice.fromPhone || profile.phone ? (
                    <div>
                      <strong>Phone:</strong>{" "}
                      {invoice.fromPhone || profile.phone}
                    </div>
                  ) : null}
                  {invoice.fromTaxId || invoice.fromGst || profile.taxId || profile.gst ? (
                    <div>
                      <strong>Tax ID:</strong> {invoice.fromTaxId || invoice.fromGst || profile.taxId || profile.gst}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className={invoicePreviewStyles.invoiceInfo}>
              <div className={invoicePreviewStyles.invoiceTitle}>INVOICE</div>
              <div className={invoicePreviewStyles.invoiceNumber}>
                #{invoice.invoiceNumber || invoice.id}
              </div>

              <div className={invoicePreviewStyles.invoiceDetails}>
                <div className={invoicePreviewStyles.invoiceDetailRow}>
                  <span className={invoicePreviewStyles.invoiceDetailLabel}>
                    Invoice Date:
                  </span>
                  <span className={invoicePreviewStyles.invoiceDetailValue}>
                    {invoice.issueDate ? formatDate(invoice.issueDate) : "—"}
                  </span>
                </div>
                <div className={invoicePreviewStyles.invoiceDetailRow}>
                  <span className={invoicePreviewStyles.invoiceDetailLabel}>
                    Due Date:
                  </span>
                  <span className={invoicePreviewStyles.invoiceDetailValue}>
                    {invoice.dueDate ? formatDate(invoice.dueDate) : "—"}
                  </span>
                </div>
                <div className={invoicePreviewStyles.invoiceDetailRow}>
                  <span className={invoicePreviewStyles.invoiceDetailLabel}>
                    Status:
                  </span>
                  <span
                    className={`${invoicePreviewStyles.invoiceDetailValue} ${
                      invoice.status === "paid"
                        ? invoicePreviewStyles.statusPaid
                        : invoice.status === "unpaid"
                        ? invoicePreviewStyles.statusUnpaid
                        : invoice.status === "overdue"
                        ? invoicePreviewStyles.statusOverdue
                        : invoicePreviewStyles.statusDraft
                    }`}
                  >
                    {invoice.status
                      ? invoice.status.charAt(0).toUpperCase() +
                        invoice.status.slice(1)
                      : "Draft"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Client & Payment Details */}
          <div className={invoicePreviewStyles.section}>
            <div className={invoicePreviewStyles.flexContainer}>
              <div className="flex-1">
                <div className={invoicePreviewStyles.billToLabel}>Bill To</div>
                <div className={invoicePreviewStyles.clientDetails}>
                  <div className={invoicePreviewStyles.clientName}>
                    {client.name || "Client Name"}
                  </div>
                  {client.address && (
                    <div className={invoicePreviewStyles.clientText}>
                      {client.address}
                    </div>
                  )}
                  {client.email && (
                    <div className={invoicePreviewStyles.clientText}>
                      {client.email}
                    </div>
                  )}
                  {client.phone && (
                    <div className={invoicePreviewStyles.clientText}>
                      {client.phone}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1">
                <div className={invoicePreviewStyles.paymentDetailsLabel}>
                  Payment Details
                </div>
                <div className={invoicePreviewStyles.paymentDetails}>
                  <div className={invoicePreviewStyles.paymentDetailRow}>
                    <span className={invoicePreviewStyles.paymentDetailLabel}>
                      Currency:
                    </span>
                    <span className={invoicePreviewStyles.paymentDetailValue}>
                      {invoiceCurrency}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className={invoicePreviewStyles.section}>
            <div className="overflow-x-auto">
              <table className={invoicePreviewStyles.table}>
                <thead>
                  <tr>
                    <th style={{ width: "50%", minWidth: "150px" }}>
                      Description
                    </th>
                    <th
                      style={{
                        width: "15%",
                        textAlign: "right",
                        minWidth: "70px",
                      }}
                    >
                      Quantity
                    </th>
                    <th
                      style={{
                        width: "20%",
                        textAlign: "right",
                        minWidth: "90px",
                      }}
                    >
                      Unit Price
                    </th>
                    <th
                      style={{
                        width: "15%",
                        textAlign: "right",
                        minWidth: "80px",
                      }}
                    >
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.length ? (
                    items.map((it, idx) => (
                      <tr key={it.id || idx}>
                        <td className={invoicePreviewStyles.tableCell}>
                          {it.description || "Item Description"}
                        </td>
                        <td style={{ textAlign: "right" }}>{it.qty || 0}</td>
                        <td style={{ textAlign: "right" }}>
                          {currencyFmt(it.unitPrice, invoiceCurrency)}
                        </td>
                        <td style={{ textAlign: "right", fontWeight: "600" }}>
                          {currencyFmt(
                            Number(it.qty || 0) * Number(it.unitPrice || 0),
                            invoiceCurrency
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="4"
                        style={{
                          textAlign: "center",
                          padding: "20px",
                          color: "#6b7280",
                        }}
                      >
                        No items added to this invoice
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div className={invoicePreviewStyles.section}>
              <div className={invoicePreviewStyles.notesLabel}>Notes</div>
              <div className={invoicePreviewStyles.notesContent}>
                {invoice.notes}
              </div>
            </div>
          )}

          {/* Totals, Signature, Stamp */}
          <div className={invoicePreviewStyles.section}>
            <div className={invoicePreviewStyles.flexContainer}>
              <div className="flex-1">
                <div className={invoicePreviewStyles.signatureLabel}>
                  Authorized Signature
                </div>
                {signature ? (
                  <div className={invoicePreviewStyles.signatureContainer}>
                    <img
                      src={signature}
                      alt="Authorized Signature"
                      className={invoicePreviewStyles.signatureImage}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    {(signatureName || signatureTitle) && (
                      <div className="mt-2 text-sm text-gray-700">
                        <div className={invoicePreviewStyles.signatureName}>
                          {signatureName}
                        </div>
                        {signatureTitle && (
                          <div className={invoicePreviewStyles.signatureTitle}>
                            {signatureTitle}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className={invoicePreviewStyles.placeholderContainer}>
                    No Signature
                  </div>
                )}
              </div>

              <div className="flex-1 text-center">
                <div className={invoicePreviewStyles.stampLabel}>
                  Company Stamp
                </div>
                {stamp ? (
                  <img
                    src={stamp}
                    alt="Company Stamp"
                    className={invoicePreviewStyles.stampImage}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className={invoicePreviewStyles.placeholderContainer}>
                    No Stamp
                  </div>
                )}
              </div>

              <div className="flex-1">
                <div className={invoicePreviewStyles.totalsContainer}>
                  <div className="space-y-2">
                    <div className={invoicePreviewStyles.totalsRow}>
                      <span className={invoicePreviewStyles.totalsLabel}>
                        Subtotal
                      </span>
                      <span className={invoicePreviewStyles.totalsValue}>
                        {currencyFmt(subtotal, invoiceCurrency)}
                      </span>
                    </div>
                    <div className={invoicePreviewStyles.totalsRow}>
                      <span className={invoicePreviewStyles.totalsLabel}>
                        Tax ({taxPercent}%)
                      </span>
                      <span className={invoicePreviewStyles.totalsValue}>
                        {currencyFmt(tax, invoiceCurrency)}
                      </span>
                    </div>
                    <div className={invoicePreviewStyles.totalDivider}>
                      <div className={invoicePreviewStyles.totalsRow}>
                        <span className={invoicePreviewStyles.totalAmountLabel}>
                          Total Amount
                        </span>
                        <span className={invoicePreviewStyles.totalAmountValue}>
                          {currencyFmt(total, invoiceCurrency)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className={invoicePreviewStyles.footer}>
            <div className={invoicePreviewStyles.footerText}>
              {invoice.terms ||
                invoice.footnote ||
                "Thank you for your business. We appreciate your trust in our services."}
            </div>
            <div className={invoicePreviewStyles.footerSubText}>
              Invoice generated by PromptToInvoice • {formatDate(new Date())}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
