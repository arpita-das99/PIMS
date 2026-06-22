import React, { useCallback, useEffect, useState } from "react"
import { FileText, RefreshCw, CheckCircle, Trash2 } from "lucide-react"
import "./AllInvoices.css"
import { getInvoices, updatePaymentStatus, deleteInvoice  } from "../../../services/invoiceService"
import { toast } from "sonner";

const statusClasses = {
  Paid: "inv-status-paid",
  Unpaid: "inv-status-unpaid",
  Overdue: "inv-status-overdue",
  Partial: "inv-status-partial",
}

const AllInvoices = () => {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)

  const [filter, setFilter] = useState("All")
  const [search, setSearch] = useState("")
  const fetchInvoices = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (filter !== "All") params.paymentStatus = filter
      if (search) params.search = search
      const data = await getInvoices(params)
      setInvoices(data)
    } catch (err) {
      console.error(err)
      toast.error("Unable to load invoices. Please refresh and try again.");
    } finally {
      setLoading(false)
    }
  }, [filter, search])

  useEffect(() => { fetchInvoices() }, [fetchInvoices])

  const handleMarkPaid = async (id) => {
    try {
      const updated = await updatePaymentStatus(id, "Paid")
      setInvoices(prev => prev.map(inv => inv._id === id ? updated : inv))
      toast.success("Invoice marked as paid");
    } catch (err) {
      console.error(err);
      toast.error("Couldn't update the payment status. Please try again.");
    }
  }

  const handleDelete = (id) => {
    toast("Delete this invoice?", {
      description: "This action cannot be undone.",
      action: {
        label: "Delete",
        onClick: async () => {
          try {
            await deleteInvoice(id)
            setInvoices(prev => prev.filter(inv => inv._id !== id))
            toast.success("Invoice deleted");
          } catch (err) {
            console.error(err);
            toast.error("Couldn't delete the invoice. Please try again.");
          }
        },
      },
      cancel: {
        label: "Cancel",
        onClick: () => {},
      },
    });
  }


  return (
    <div className="all-invoices">
      <div className="inv-header">
        <div>
          <p className="inv-subtitle">Manage all issued invoices and payment records</p>
        </div>
        <div className="inv-header-actions">
          <button className="inv-btn-secondary" onClick={fetchInvoices}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="inv-toolbar">
        <input
          className="inv-search"
          placeholder="Search invoice or pharmacy..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === "Enter" && fetchInvoices()}
        />
        <div className="inv-tabs">
          {["All", "Paid", "Unpaid", "Overdue", "Partial"].map(tab => (
            <button
              key={tab}
              className={`inv-tab ${filter === tab ? "active" : ""}`}
              onClick={() => setFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="inv-table-wrapper">
        <table className="inv-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Invoice ID</th>
              <th>Pharmacy</th>
              <th>Items</th>
              <th>Subtotal</th>
              <th>GST</th>
              <th>Total</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={10} className="inv-empty">Loading invoices...</td></tr>
            ) : invoices.length === 0 ? (
              <tr><td colSpan={10} className="inv-empty">
                <FileText size={32} color="#cbd5e1" />
                <p>No invoices found.</p>
              </td></tr>
            ) : (
              invoices.map((inv, index) => (
                <tr key={inv._id}>
                  <td className="td-muted">{index + 1}</td>
                  <td className="td-name">{inv.invoiceId}</td>
                  <td>{inv.pharmacyName}</td>
                  <td className="td-muted">{inv.medicines?.length || 0} items</td>
                  <td>₹{inv.subtotal?.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
                  <td className="td-muted">{inv.tax}%</td>
                  <td className="td-bold">₹{inv.totalAmount?.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
                  <td className="td-muted">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString("en-IN") : "—"}</td>
                  <td>
                    <span className={`inv-status-badge ${statusClasses[inv.paymentStatus] || ""}`}>
                      {inv.paymentStatus}
                    </span>
                  </td>
                  <td>
                    <div className="inv-actions">
                      {inv.paymentStatus !== "Paid" && (
                        <button className="inv-action-btn inv-mark-paid" title="Mark as Paid" onClick={() => handleMarkPaid(inv._id)}>
                          <CheckCircle size={14} />
                        </button>
                      )}
                      <button className="inv-action-btn inv-delete" title="Delete" onClick={() => handleDelete(inv._id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AllInvoices
