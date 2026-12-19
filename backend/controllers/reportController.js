import Invoice from "../models/invoiceModel.js";
import User from "../models/userModel.js";
import { assertPlanFeature, PlanError } from "../services/subscriptionService.js";

function monthKey(dateStr) {
  const d = dateStr ? new Date(dateStr) : new Date();
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function emptyTotals() {
  return { paid: 0, outstanding: 0, draft: 0, taxCollected: 0, total: 0, count: 0 };
}

// GET /api/reports/summary  (Business / Enterprise)
export async function getReportSummary(req, res) {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ success: false, message: "Authentication required" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    try {
      assertPlanFeature(user, "advancedReporting", "Advanced reporting is available on the Business and Enterprise plans.");
    } catch (e) {
      if (e instanceof PlanError) {
        return res.status(e.status).json({ success: false, message: e.message, upgrade: true });
      }
      throw e;
    }

    const invoices = await Invoice.find({ owner: userId }).lean();

    const statusCount = { draft: 0, unpaid: 0, paid: 0, overdue: 0 };

    // Every money figure is kept per currency. Adding EUR to USD produces a
    // number in neither currency, so the plain sums below are only a fallback
    // for single-currency accounts.
    const byCurrency = {};
    const clientTotals = {};

    let totalPaid = 0;
    let totalOutstanding = 0;
    let totalDraft = 0;
    let taxCollected = 0;
    let grandTotal = 0;

    // last 6 months buckets (oldest -> newest)
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
        label: d.toLocaleString("en-US", { month: "short", year: "2-digit" }),
        revenue: 0,
        count: 0,
        byCurrency: {},
      });
    }
    const monthIndex = Object.fromEntries(months.map((m, i) => [m.key, i]));

    for (const inv of invoices) {
      const status = String(inv.status || "draft").toLowerCase();
      if (statusCount[status] !== undefined) statusCount[status] += 1;

      const total = Number(inv.total || 0);
      const tax = Number(inv.tax || 0);
      grandTotal += total;

      const cur = (inv.currency || "USD").toUpperCase();
      if (!byCurrency[cur]) byCurrency[cur] = emptyTotals();
      const bucket = byCurrency[cur];
      bucket.total += total;
      bucket.count += 1;

      if (status === "paid") {
        totalPaid += total;
        taxCollected += tax;
        bucket.paid += total;
        bucket.taxCollected += tax;
      } else if (status === "unpaid" || status === "overdue") {
        totalOutstanding += total;
        bucket.outstanding += total;
      } else {
        totalDraft += total;
        bucket.draft += total;
      }

      const clientName = inv.client?.name?.trim() || "Unknown";
      if (!clientTotals[clientName]) clientTotals[clientName] = { total: 0, byCurrency: {} };
      clientTotals[clientName].total += total;
      clientTotals[clientName].byCurrency[cur] =
        (clientTotals[clientName].byCurrency[cur] || 0) + total;

      const mk = monthKey(inv.issueDate || inv.createdAt);
      if (mk && monthIndex[mk] !== undefined) {
        const month = months[monthIndex[mk]];
        month.count += 1;
        if (status === "paid") {
          month.revenue += total;
          month.byCurrency[cur] = (month.byCurrency[cur] || 0) + total;
        }
      }
    }

    const round = (value) => Math.round(Number(value || 0) * 100) / 100;

    const revenueByCurrency = Object.entries(byCurrency)
      .map(([currency, totals]) => ({
        currency,
        paid: round(totals.paid),
        outstanding: round(totals.outstanding),
        draft: round(totals.draft),
        taxCollected: round(totals.taxCollected),
        total: round(totals.total),
        count: totals.count,
        avgInvoice: totals.count > 0 ? round(totals.total / totals.count) : 0,
      }))
      .sort((a, b) => b.total - a.total);

    const topClients = Object.entries(clientTotals)
      .map(([name, value]) => ({ name, amount: round(value.total), byCurrency: value.byCurrency }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    const count = invoices.length;

    return res.status(200).json({
      success: true,
      data: {
        count,
        currencies: revenueByCurrency.map((c) => c.currency),
        statusCount,
        revenue: {
          paid: totalPaid,
          outstanding: totalOutstanding,
          draft: totalDraft,
          grandTotal,
          taxCollected,
          avgInvoice: count > 0 ? grandTotal / count : 0,
        },
        revenueByCurrency,
        revenueByMonth: months,
        topClients,
        currencyBreakdown: revenueByCurrency.map((c) => ({
          currency: c.currency,
          amount: c.total,
        })),
      },
    });
  } catch (err) {
    console.error("getReportSummary error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}
