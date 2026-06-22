import React, { useEffect, useState } from "react"
import {  RefreshCw, CheckCircle } from "lucide-react"
import "./PendingPayments.css"
import { getInvoices, updatePaymentStatus } from "../../../services/invoiceService"
import { toast } from "sonner";

const AllPayments = () => {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState("All")

  const fetchAll = async () => {
    setLoading(true)
    try {
      const data = await getInvoices()
      setInvoices(data)
    } catch (err) {
      console.error(err)
      toast.error("Unable to load invoices. Please refresh and try again.");
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAll() }, [])

  const handleMarkPaid = async (id) => {
    try {
      const updated = await updatePaymentStatus(id, "Paid")
      setInvoices(prev => prev.map(inv => inv._id === id ? updated : inv))
      toast.success("Payment marked as paid");
    } catch (err) {
      console.error(err);
      toast.error("Couldn't update the payment status. Please try again.");
    }
  }

  const filtered = tab === "All" ? invoices : invoices.filter(i => i.paymentStatus === tab)


  return (
    <div className="pending-payments">
      <div className="pp-header">
        <p className="pp-subtitle">Track payment status across all invoices</p>
        <button className="pp-refresh-btn" onClick={fetchAll}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>


      {/* Filter Tabs */}
      <div className="pp-tabs">
        {["All", "Unpaid", "Overdue", "Partial", "Paid"].map(t => (
          <button key={t} className={`pp-tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
            {t}
            {t !== "All" && t !== "Paid" && (
              <span className="pp-tab-count">{invoices.filter(i => i.paymentStatus === t).length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="pp-table-wrapper">
        <table className="pp-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Invoice ID</th>
              <th>Pharmacy</th>
              <th>Amount (₹)</th>
              <th>Due Date</th>
              <th>Paid On</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="pp-empty">Loading payments...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={8} className="pp-empty">No payments in this category.</td></tr>
            ) : filtered.map((inv, i) => {
              const isOverdue = inv.paymentStatus === "Overdue" ||
                (inv.paymentStatus === "Unpaid" && inv.dueDate && new Date(inv.dueDate) < new Date())
              return (
                <tr key={inv._id} className={isOverdue ? "pp-row-overdue" : ""}>
                  <td className="td-muted">{i + 1}</td>
                  <td className="td-id">{inv.invoiceId}</td>
                  <td>{inv.pharmacyName}</td>
                  <td className="td-amount">₹{inv.totalAmount?.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
                  <td className={isOverdue ? "td-overdue" : "td-muted"}>
                    {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString("en-IN") : "—"}
                    {isOverdue && <span className="pp-overdue-flag"> ⚠</span>}
                  </td>
                  <td className="td-muted">
                    {inv.paidOn ? new Date(inv.paidOn).toLocaleDateString("en-IN") : "—"}
                  </td>
                  <td>
                    <span className={`pp-status ${inv.paymentStatus?.toLowerCase()}`}>
                      {inv.paymentStatus}
                    </span>
                  </td>
                  <td>
                    {inv.paymentStatus !== "Paid" ? (
                      <button className="pp-mark-paid-btn" onClick={() => handleMarkPaid(inv._id)}>
                        <CheckCircle size={13} /> Mark Paid
                      </button>
                    ) : (
                      <span className="pp-paid-label">✓ Settled</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AllPayments
