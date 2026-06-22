import React, { useEffect, useState, useRef } from "react";
import { FileText, CreditCard, X, Download, Shield, Smartphone, Building2, CheckCircle2, Lock, XCircle } from "lucide-react";
import { toast } from "sonner";
import "./Orders.css";
import "../../../components/ui/FormStyles.css";
import { createOrder, getOrders, updateOrder } from "../../../services/orderService";
import { getDistributors } from "../../../services/distributorService";
import { getMedicines } from "../../../services/inventoryService";
import { getInvoices, updatePaymentStatus } from "../../../services/invoiceService";

const statusClasses = {
  Pending:   "status-pending",
  Approved:  "status-approved",
  Shipped:   "status-shipped",
  Delivered: "status-delivered",
  Cancelled: "status-cancelled",
};

const Orders = () => {
  const [search, setSearch] = useState("");
  const [orders, setOrders] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [distributors, setDistributors] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [form, setForm] = useState({ distributor: "", medicineName: "", quantity: "", purchasePrice: "" });
  const [creating, setCreating] = useState(false);

  // Invoice modal
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  // Payment modal
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [paymentStep, setPaymentStep] = useState("form"); // "form" | "otp" | "processing" | "success"
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardDetails, setCardDetails] = useState({ number: "", name: "", expiry: "", cvv: "" });
  const [cardFlipped, setCardFlipped] = useState(false);
  const [upiId, setUpiId] = useState("");
  const [netbankingBank, setNetbankingBank] = useState("SBI");
  const [netbankingUser, setNetbankingUser] = useState("");
  const [netbankingPass, setNetbankingPass] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [txnId, setTxnId] = useState("");
  const otpRefs = useRef([]);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [distData, medData, ordersData] = await Promise.all([
        getDistributors(),
        getMedicines(),
        getOrders(),
      ]);
      setDistributors(distData);
      setMedicines(medData);
      setOrders(ordersData);
    } catch (error) {
      console.error(error);
    }
  };

  const filteredOrders = orders.filter(
    (item) =>
      item.distributor?.company?.toLowerCase().includes(search.toLowerCase()) ||
      item.orderId?.toLowerCase().includes(search.toLowerCase())
  );

  const selectedMed = medicines.find((m) => m.name === form.medicineName);
  const purchasePrice = Number(form.purchasePrice) || 0;
  const qty = Number(form.quantity) || 0;
  const orderTotal = purchasePrice * qty;
  const orderGst = parseFloat((orderTotal * 0.18).toFixed(2));
  const orderTotalWithGst = parseFloat((orderTotal + orderGst).toFixed(2));

  const paySubtotal = paymentOrder?.totalAmount ?? 0;
  const payGst = parseFloat((paySubtotal * 0.18).toFixed(2));
  const payTotal = parseFloat((paySubtotal + payGst).toFixed(2));

  const handleCreateOrder = async () => {
    if (!form.distributor) { toast.error("Please select a distributor."); return; }
    if (!form.medicineName) { toast.error("Please select a medicine."); return; }
    if (!qty || qty < 1) { toast.error("Quantity must be at least 1."); return; }
    if (!purchasePrice || purchasePrice <= 0) { toast.error("Please enter the purchase price (what you are paying the distributor)."); return; }
    setCreating(true);
    try {
      await createOrder({
        distributor: form.distributor,
        medicines: [{ medicineName: form.medicineName, quantity: qty, unitPrice: purchasePrice }],
      });
      toast.success("Order placed! Invoice created for distributor.");
      await fetchAll();
      setShowModal(false);
      setForm({ distributor: "", medicineName: "", quantity: "", purchasePrice: "" });
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to place order. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  // ── CANCEL ORDER ────────────────────────────────────────────────────────────
  const handleCancelOrder = async (order) => {
    if (!window.confirm(`Cancel order ${order.orderId}? This cannot be undone.`)) return;
    try {
      await updateOrder(order._id || order.id, { status: "Cancelled" });
      setOrders((prev) =>
        prev.map((o) => (o._id || o.id) === (order._id || order.id) ? { ...o, status: "Cancelled" } : o)
      );
      toast.success("Order cancelled.");
    } catch {
      toast.error("Failed to cancel order.");
    }
  };

  // ── INVOICE ─────────────────────────────────────────────────────────────────
  const handlePrintInvoice = () => {
    window.print();
  };

  // ── PAYMENT ─────────────────────────────────────────────────────────────────
  const openPayment = (order) => {
    setPaymentOrder(order);
    setPaymentStep("form");
    setPaymentMethod("card");
    setCardDetails({ number: "", name: "", expiry: "", cvv: "" });
    setCardFlipped(false);
    setUpiId("");
    setNetbankingBank("SBI");
    setNetbankingUser("");
    setNetbankingPass("");
    setOtp(["", "", "", "", "", ""]);
    setOtpError("");
    setTxnId("");
  };

  const handlePaymentSubmit = () => {
    if (paymentMethod === "card") {
      if (!cardDetails.number || cardDetails.number.replace(/\s/g, "").length < 16) {
        toast.error("Enter a valid 16-digit card number."); return;
      }
      if (!cardDetails.name.trim()) { toast.error("Enter cardholder name."); return; }
      if (!cardDetails.expiry || !/^\d{2}\/\d{2}$/.test(cardDetails.expiry)) {
        toast.error("Enter expiry in MM/YY format."); return;
      }
      if (!cardDetails.cvv || cardDetails.cvv.length < 3) { toast.error("Enter a valid CVV."); return; }
    } else if (paymentMethod === "upi") {
      if (!upiId || !upiId.includes("@")) { toast.error("Enter a valid UPI ID (e.g. name@upi)."); return; }
    } else if (paymentMethod === "netbanking") {
      if (!netbankingUser.trim()) { toast.error("Enter your User ID."); return; }
      if (!netbankingPass.trim()) { toast.error("Enter your Password."); return; }
    }
    setPaymentStep("otp");
    setOtp(["", "", "", "", "", ""]);
    setOtpError("");
    setTimeout(() => otpRefs.current[0]?.focus(), 100);
  };

  const handleOtpChange = (idx, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    setOtpError("");
    if (val && idx < 5) otpRefs.current[idx + 1]?.focus();
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) otpRefs.current[idx - 1]?.focus();
  };

  const handleOtpSubmit = async () => {
    const code = otp.join("");
    if (code.length < 6) { setOtpError("Enter the 6-digit OTP."); return; }
    // Demo: accept any 6-digit code
    setPaymentStep("processing");
    await new Promise((r) => setTimeout(r, 2200));
    try {
      const orderId = paymentOrder._id || paymentOrder.id;
      await updateOrder(orderId, { paymentStatus: "Paid" });
      try {
        const linkedInvoices = await getInvoices({ order: orderId });
        if (linkedInvoices?.length > 0) {
          await updatePaymentStatus(linkedInvoices[0]._id, "Paid");
        }
      } catch (_) {}
      setOrders((prev) =>
        prev.map((o) =>
          (o._id || o.id) === orderId ? { ...o, paymentStatus: "Paid" } : o
        )
      );
      const id = "TXN" + Date.now().toString().slice(-10).toUpperCase();
      setTxnId(id);
      setPaymentStep("success");
    } catch {
      setPaymentStep("form");
      toast.error("Payment failed. Please try again.");
    }
  };

  // ── FORMAT CARD NUMBER ────────────────────────────────────────────────────
  const formatCard = (val) =>
    val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) return digits.slice(0, 2) + "/" + digits.slice(2);
    return digits;
  };

  const cardNetwork = () => {
    const num = cardDetails.number.replace(/\s/g, "");
    if (num.startsWith("4")) return "VISA";
    if (num.startsWith("5")) return "MC";
    if (num.startsWith("6")) return "RUPAY";
    if (num.startsWith("3")) return "AMEX";
    return "";
  };

  return (
    <div className="orders-page">
      {/* PAGE HEADER */}
      <div className="orders-page-header">
        <div>
          <p className="page-label">ORDER MANAGEMENT</p>
          <p className="orders-subtitle">Manage distributor purchase orders</p>
        </div>
        <button className="orders-add-btn" onClick={() => setShowModal(true)}>
          + Order item
        </button>

        {/* CREATE ORDER MODAL */}
        {showModal && (
          <div className="modal-overlay" onClick={() => !creating && setShowModal(false)}>
            <div className="order-modal order-modal-lg" onClick={(e) => e.stopPropagation()}>
              <div className="order-modal-header">
                <div>
                  <h3 className="order-modal-title">Place New Order</h3>
                  <p className="order-modal-sub">Order medicines from a linked distributor. An invoice will be created automatically.</p>
                </div>
                <button className="invoice-close" onClick={() => setShowModal(false)}><X size={16} /></button>
              </div>

              <div className="order-form-group">
                <label className="order-form-label">Distributor <span className="required">*</span></label>
                <select
                  className="order-form-select"
                  value={form.distributor}
                  onChange={(e) => setForm({ ...form, distributor: e.target.value })}
                >
                  <option value="">— Choose a distributor —</option>
                  {distributors.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.company}{d.status === "Inactive" ? " (Inactive)" : ""}
                    </option>
                  ))}
                </select>
                <p className="order-form-hint">Select the supplier you want to order from.</p>
              </div>

              <div className="order-form-group">
                <label className="order-form-label">Medicine <span className="required">*</span></label>
                <input
                  type="text"
                  list="medicine-list"
                  className="order-form-input"
                  placeholder="Type any medicine name (existing or new)"
                  value={form.medicineName}
                  onChange={(e) => {
                    const name = e.target.value;
                    const match = medicines.find((m) => m.name === name);
                    setForm({
                      ...form,
                      medicineName: name,
                      purchasePrice: match?.costPrice ? String(match.costPrice) : form.purchasePrice,
                    });
                  }}
                />
                <datalist id="medicine-list">
                  {medicines.map((m) => (
                    <option key={m._id} value={m.name}>
                      {m.name} (Stock: {m.stock})
                    </option>
                  ))}
                </datalist>
                {form.medicineName && !selectedMed && (
                  <p className="order-form-hint order-new-med-note">
                    "{form.medicineName}" is not in your inventory — it will be added automatically when the order is delivered.
                  </p>
                )}
                {selectedMed && (
                  <div className="order-med-info">
                    <span className="order-med-badge">{selectedMed.category}</span>
                    <span className={`order-med-stock ${selectedMed.status === "In Stock" ? "stock-ok" : "stock-low"}`}>
                      {selectedMed.status} · {selectedMed.stock} units available
                    </span>
                    {selectedMed.status !== "In Stock" && (
                      <span className="order-med-note">You can still order — stock will update on delivery.</span>
                    )}
                  </div>
                )}
              </div>

              <div className="order-form-group">
                <label className="order-form-label">
                  Quantity <span className="required">*</span>
                  <span className="order-form-unit">(number of units / tablets / vials)</span>
                </label>
                <div className="order-qty-row">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    placeholder="e.g. 50"
                    className="order-form-input order-qty-input"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  />
                  <span className="order-qty-label">units</span>
                </div>
                <p className="order-form-hint">Enter how many individual units (tablets, vials, strips) you need.</p>
              </div>

              <div className="order-form-group">
                <label className="order-form-label">
                  Purchase Price (₹) <span className="required">*</span>
                  <span className="order-form-unit">per unit — what the distributor charges you</span>
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="e.g. 8.50"
                  className="order-form-input order-qty-input"
                  value={form.purchasePrice}
                  onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
                />
                <p className="order-form-hint">This is your cost price — the selling price will be set automatically with markup on delivery.</p>
              </div>

              {/* Order Summary Preview */}
              {form.medicineName && qty > 0 && purchasePrice > 0 && (
                <div className="order-summary-box">
                  <div className="order-summary-row">
                    <span>Medicine</span><strong>{form.medicineName}</strong>
                  </div>
                  <div className="order-summary-row">
                    <span>Quantity</span><strong>{qty} units</strong>
                  </div>
                  <div className="order-summary-row">
                    <span>Purchase Price (per unit)</span><strong>₹{purchasePrice.toLocaleString("en-IN")}</strong>
                  </div>
                  <div className="order-summary-row">
                    <span>Subtotal (excl. GST)</span>
                    <strong>₹{orderTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
                  </div>
                  <div className="order-summary-row">
                    <span>GST (18%)</span>
                    <strong>₹{orderGst.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
                  </div>
                  <div className="order-summary-row order-summary-total">
                    <span>Total Payable (incl. GST)</span>
                    <strong>₹{orderTotalWithGst.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
                  </div>
                  <p className="order-summary-note">Invoice will be sent to the distributor automatically.</p>
                </div>
              )}

              <div className="modal-actions">
                <button className="form-btn-cancel" onClick={() => { setShowModal(false); setForm({ distributor: "", medicineName: "", quantity: "", purchasePrice: "" }); }} disabled={creating}>Cancel</button>
                <button className="form-btn-submit" onClick={handleCreateOrder} disabled={creating}>
                  {creating ? "Placing Order..." : "Place Order"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* STATS */}
      <div className="orders-stats-grid">
        <div className="orders-stat-card">
          <p className="orders-stat-label">Total Orders</p>
          <h2 className="orders-stat-value">{orders.length}</h2>
          <p className="orders-stat-sub">All pharmacy orders</p>
        </div>
        <div className="orders-stat-card">
          <p className="orders-stat-label">Pending Orders</p>
          <h2 className="orders-stat-value orange">{orders.filter((o) => o.status === "Pending").length}</h2>
          <p className="orders-stat-sub">Awaiting delivery</p>
        </div>
        <div className="orders-stat-card">
          <p className="orders-stat-label">Delivered Orders</p>
          <h2 className="orders-stat-value green">{orders.filter((o) => o.status === "Delivered").length}</h2>
          <p className="orders-stat-sub">Successfully completed</p>
        </div>
        <div className="orders-stat-card">
          <p className="orders-stat-label">Unpaid</p>
          <h2 className="orders-stat-value red">
            {orders.filter((o) => o.status === "Delivered" && o.paymentStatus !== "Paid").length}
          </h2>
          <p className="orders-stat-sub">Pending payment</p>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="orders-toolbar">
        <input type="text" placeholder="Search orders..." className="orders-search"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* TABLE */}
      <div className="orders-table-wrapper">
        <table className="orders-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Order ID</th>
              <th>Distributor</th>
              <th>Items</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length > 0 ? (
              filteredOrders.map((item, index) => (
                <tr key={item._id || item.id}>
                  <td className="td-muted">{index + 1}</td>
                  <td className="td-order">{item.orderId}</td>
                  <td className="td-name">{item.distributor?.company}</td>
                  <td className="td-muted">{item.medicines?.length || 0}</td>
                  <td className="td-amount">₹{item.totalAmount ?? 0}</td>
                  <td>
                    <span className={`orders-status ${statusClasses[item.status]}`}>{item.status}</span>
                  </td>
                  <td>
                    <span className={`orders-status ${item.paymentStatus === "Paid" ? "status-approved" : "status-pending"}`}>
                      {item.paymentStatus || "Unpaid"}
                    </span>
                  </td>
                  <td className="td-muted">{new Date(item.createdAt).toLocaleDateString("en-IN")}</td>
                  <td>
                    <div className="orders-actions">
                      <button className="orders-btn" title="View Invoice" onClick={() => setInvoiceOrder(item)}>
                        <FileText size={14} />
                      </button>
                      {item.paymentStatus !== "Paid" && item.status !== "Cancelled" && (
                        <button className="orders-btn orders-btn-pay" title="Pay Now" onClick={() => openPayment(item)}>
                          <CreditCard size={14} />
                        </button>
                      )}
                      {item.status === "Pending" && item.paymentStatus !== "Paid" && (
                        <button className="orders-btn orders-btn-cancel" title="Cancel Order" onClick={() => handleCancelOrder(item)}>
                          <XCircle size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="9" className="td-empty">No orders found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="orders-footer">
        <p>Showing {filteredOrders.length} of {orders.length} orders</p>
      </div>

      {/* ── INVOICE MODAL ─────────────────────────────────────────────────── */}
      {invoiceOrder && (
        <div className="modal-overlay" onClick={() => setInvoiceOrder(null)}>
          <div className="invoice-modal" onClick={(e) => e.stopPropagation()}>
            <div className="invoice-header">
              <div>
                <h2 className="invoice-title">INVOICE</h2>
                <p className="invoice-id">#{invoiceOrder.orderId}</p>
              </div>
              <button className="invoice-close" onClick={() => setInvoiceOrder(null)}><X size={16} /></button>
            </div>

            <div className="invoice-meta">
              <div>
                <p className="invoice-meta-label">Bill To</p>
                <p className="invoice-meta-val">Pharmacy Admin</p>
                <p className="invoice-meta-sub">PIMS</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p className="invoice-meta-label">Distributor</p>
                <p className="invoice-meta-val">{invoiceOrder.distributor?.company || "—"}</p>
                <p className="invoice-meta-sub">{invoiceOrder.distributor?.email || ""}</p>
              </div>
            </div>

            <div className="invoice-date-row">
              <span>Invoice Date: <strong>{new Date(invoiceOrder.createdAt).toLocaleDateString("en-IN")}</strong></span>
              <span>Status: <strong>{invoiceOrder.status}</strong></span>
              {invoiceOrder.expectedDeliveryDate && (
                <span>Expected: <strong>{new Date(invoiceOrder.expectedDeliveryDate).toLocaleDateString("en-IN")}</strong></span>
              )}
            </div>

            <table className="invoice-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Medicine</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {(invoiceOrder.medicines || []).map((m, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{m.medicineName || m.name}</td>
                    <td>{m.quantity}</td>
                    <td>₹{m.unitPrice ?? 0}</td>
                    <td>₹{(m.quantity * (m.unitPrice ?? 0)).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="invoice-total-row">
              <span className="invoice-total-label">Total Amount</span>
              <span className="invoice-total-val">₹{invoiceOrder.totalAmount ?? 0}</span>
            </div>

            <div className="invoice-payment-status">
              Payment Status:{" "}
              <span className={invoiceOrder.paymentStatus === "Paid" ? "paid" : "unpaid"}>
                {invoiceOrder.paymentStatus || "Unpaid"}
              </span>
            </div>

            <div className="invoice-actions">
              <button className="invoice-print-btn" onClick={handlePrintInvoice}>
                <Download size={14} /> Download / Print
              </button>
              {invoiceOrder.paymentStatus !== "Paid" && invoiceOrder.status !== "Cancelled" && (
                <button className="invoice-pay-btn" onClick={() => { setInvoiceOrder(null); openPayment(invoiceOrder); }}>
                  <CreditCard size={14} /> Pay Now
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── PAYMENT MODAL ─────────────────────────────────────────────────── */}
      {paymentOrder && (
        <div className="modal-overlay" onClick={() => { if (paymentStep !== "processing") setPaymentOrder(null); }}>
          <div className="payment-modal" onClick={(e) => e.stopPropagation()}>

            {/* ── SUCCESS ── */}
            {paymentStep === "success" ? (
              <div className="payment-success">
                <div className="payment-success-ring">
                  <CheckCircle2 size={40} color="#16a34a" strokeWidth={2} />
                </div>
                <h3>Payment Successful!</h3>
                <p className="pay-success-sub">Transaction completed securely</p>
                <div className="pay-success-amount">₹{payTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</div>
                <div className="pay-txn-card">
                  <div className="pay-txn-row">
                    <span>Order ID</span><strong>{paymentOrder.orderId}</strong>
                  </div>
                  <div className="pay-txn-row">
                    <span>Transaction ID</span><strong>{txnId}</strong>
                  </div>
                  <div className="pay-txn-row">
                    <span>Distributor</span><strong>{paymentOrder.distributor?.company}</strong>
                  </div>
                  <div className="pay-txn-row">
                    <span>Method</span>
                    <strong>{paymentMethod === "card" ? "Debit / Credit Card" : paymentMethod === "upi" ? "UPI" : "Net Banking"}</strong>
                  </div>
                  <div className="pay-txn-row">
                    <span>Date & Time</span><strong>{new Date().toLocaleString("en-IN")}</strong>
                  </div>
                </div>
                <button className="form-btn-submit pay-done-btn" onClick={() => setPaymentOrder(null)}>Done</button>
              </div>

            ) : paymentStep === "processing" ? (
              <div className="payment-processing">
                <div className="pay-processing-ring">
                  <div className="payment-spinner" />
                </div>
                <p className="pay-processing-title">Authenticating Payment…</p>
                <p className="pay-processing-sub">Please wait, do not refresh</p>
                <div className="pay-processing-steps">
                  <span className="pay-proc-step done">Verifying OTP</span>
                  <span className="pay-proc-sep">→</span>
                  <span className="pay-proc-step active">Authorising</span>
                  <span className="pay-proc-sep">→</span>
                  <span className="pay-proc-step">Confirming</span>
                </div>
              </div>

            ) : paymentStep === "otp" ? (
              <>
                <div className="payment-modal-header">
                  <div className="pay-header-left">
                    <div className="pay-secure-dot" />
                    <h3>Verify OTP</h3>
                  </div>
                  <button className="invoice-close" onClick={() => setPaymentStep("form")}><X size={16} /></button>
                </div>
                <div className="otp-section">
                  <div className="otp-icon"><Smartphone size={28} color="#0d9488" /></div>
                  <p className="otp-title">OTP sent to your registered mobile</p>
                  <p className="otp-hint">Enter the 6-digit OTP (use any 6 digits for demo)</p>
                  <div className="otp-inputs">
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => (otpRefs.current[i] = el)}
                        className={`otp-box ${otpError ? "otp-error" : ""}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      />
                    ))}
                  </div>
                  {otpError && <p className="otp-err-msg">{otpError}</p>}
                  <div className="otp-amount-row">
                    <Lock size={13} color="#64748b" />
                    <span>Authorising payment of</span>
                    <strong>₹{payTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
                  </div>
                  <button className="form-btn-submit pay-otp-btn" onClick={handleOtpSubmit}>
                    Confirm Payment
                  </button>
                  <button className="pay-resend-btn" onClick={() => toast.info("OTP resent (demo mode)")}>
                    Resend OTP
                  </button>
                </div>
              </>

            ) : (
              /* ── FORM STEP ── */
              <>
                <div className="payment-modal-header">
                  <div className="pay-header-left">
                    <div className="pay-secure-dot" />
                    <h3>Secure Payment</h3>
                  </div>
                  <div className="pay-header-right">
                    <span className="pay-demo-badge">DEMO</span>
                    <button className="invoice-close" onClick={() => setPaymentOrder(null)}><X size={16} /></button>
                  </div>
                </div>

                {/* Amount Banner */}
                <div className="payment-amount-banner">
                  <div>
                    <p className="pay-banner-label">Total Amount Due (incl. GST)</p>
                    <p className="pay-banner-amount">₹{payTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</p>
                    <p className="pay-banner-breakdown">
                      ₹{paySubtotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })} subtotal + ₹{payGst.toLocaleString("en-IN", { maximumFractionDigits: 2 })} GST (18%)
                    </p>
                  </div>
                  <div className="pay-banner-meta">
                    <p className="pay-banner-order">{paymentOrder.orderId}</p>
                    <p className="pay-banner-dist">{paymentOrder.distributor?.company}</p>
                  </div>
                </div>

                {/* Method Tabs */}
                <div className="payment-method-tabs">
                  <button className={`payment-method-tab ${paymentMethod === "card" ? "active" : ""}`} onClick={() => setPaymentMethod("card")}>
                    <CreditCard size={14} /> Card
                  </button>
                  <button className={`payment-method-tab ${paymentMethod === "upi" ? "active" : ""}`} onClick={() => setPaymentMethod("upi")}>
                    <Smartphone size={14} /> UPI
                  </button>
                  <button className={`payment-method-tab ${paymentMethod === "netbanking" ? "active" : ""}`} onClick={() => setPaymentMethod("netbanking")}>
                    <Building2 size={14} /> Net Banking
                  </button>
                </div>

                {/* ── CARD FORM ── */}
                {paymentMethod === "card" && (
                  <div className="payment-card-form">
                    {/* Visual Card Preview */}
                    <div className={`card-preview ${cardFlipped ? "flipped" : ""}`} onClick={() => setCardFlipped(!cardFlipped)}>
                      <div className="card-front">
                        <div className="card-top-row">
                          <div className="card-chip">
                            <div className="card-chip-line" />
                            <div className="card-chip-line" />
                          </div>
                          <span className="card-network">{cardNetwork() || "CARD"}</span>
                        </div>
                        <div className="card-number-display">
                          {(cardDetails.number || "•••• •••• •••• ••••").padEnd(19, "•")}
                        </div>
                        <div className="card-bottom-row">
                          <div>
                            <p className="card-field-label">Card Holder</p>
                            <p className="card-field-val">{cardDetails.name || "YOUR NAME"}</p>
                          </div>
                          <div>
                            <p className="card-field-label">Expires</p>
                            <p className="card-field-val">{cardDetails.expiry || "MM/YY"}</p>
                          </div>
                        </div>
                      </div>
                      <div className="card-back">
                        <div className="card-back-stripe" />
                        <div className="card-cvv-row">
                          <span className="card-cvv-label">CVV</span>
                          <span className="card-cvv-val">{cardDetails.cvv ? "•".repeat(cardDetails.cvv.length) : "•••"}</span>
                        </div>
                        <p className="card-flip-hint">Click to flip</p>
                      </div>
                    </div>

                    <div className="pay-form-group">
                      <label>Card Number</label>
                      <input
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        value={cardDetails.number}
                        onChange={(e) => setCardDetails({ ...cardDetails, number: formatCard(e.target.value) })}
                        onFocus={() => setCardFlipped(false)}
                      />
                    </div>
                    <div className="pay-form-group">
                      <label>Cardholder Name</label>
                      <input
                        placeholder="Name on card"
                        value={cardDetails.name}
                        onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value.toUpperCase() })}
                        onFocus={() => setCardFlipped(false)}
                      />
                    </div>
                    <div className="pay-form-row">
                      <div className="pay-form-group">
                        <label>Expiry (MM/YY)</label>
                        <input
                          placeholder="MM/YY"
                          maxLength={5}
                          value={cardDetails.expiry}
                          onChange={(e) => setCardDetails({ ...cardDetails, expiry: formatExpiry(e.target.value) })}
                          onFocus={() => setCardFlipped(false)}
                        />
                      </div>
                      <div className="pay-form-group">
                        <label>CVV</label>
                        <input
                          placeholder="•••"
                          maxLength={4}
                          type="password"
                          value={cardDetails.cvv}
                          onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, "") })}
                          onFocus={() => setCardFlipped(true)}
                          onBlur={() => setCardFlipped(false)}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* ── UPI FORM ── */}
                {paymentMethod === "upi" && (
                  <div className="payment-card-form">
                    <div className="upi-apps-row">
                      {[
                        { name: "GPay", color: "#4285F4" },
                        { name: "PhonePe", color: "#5F259F" },
                        { name: "Paytm", color: "#00B9F1" },
                        { name: "BHIM", color: "#FF671F" },
                      ].map((app) => (
                        <button
                          key={app.name}
                          className={`upi-app-btn ${upiId.endsWith("@" + app.name.toLowerCase()) ? "selected" : ""}`}
                          style={{ "--app-color": app.color }}
                          onClick={() => setUpiId((prev) => prev.split("@")[0] + "@" + app.name.toLowerCase())}
                        >
                          <span className="upi-app-dot" style={{ background: app.color }} />
                          {app.name}
                        </button>
                      ))}
                    </div>
                    <div className="pay-form-group">
                      <label>UPI ID</label>
                      <input
                        placeholder="yourname@upi"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                      />
                      <p className="pay-hint">e.g. 9876543210@okicici, name@paytm</p>
                    </div>
                    <div className="upi-secure-note">
                      <Shield size={12} color="#16a34a" />
                      <span>Your UPI credentials are never stored or shared</span>
                    </div>
                  </div>
                )}

                {/* ── NET BANKING FORM ── */}
                {paymentMethod === "netbanking" && (
                  <div className="payment-card-form">
                    <div className="bank-grid">
                      {[
                        { id: "SBI", name: "SBI", color: "#1a237e" },
                        { id: "HDFC", name: "HDFC", color: "#004c8c" },
                        { id: "ICICI", name: "ICICI", color: "#b71c1c" },
                        { id: "AXIS", name: "Axis", color: "#800000" },
                        { id: "KOTAK", name: "Kotak", color: "#d32f2f" },
                        { id: "OTHER", name: "Other", color: "#455a64" },
                      ].map((b) => (
                        <button
                          key={b.id}
                          className={`bank-tile ${netbankingBank === b.id ? "selected" : ""}`}
                          style={{ "--bk-color": b.color }}
                          onClick={() => setNetbankingBank(b.id)}
                        >
                          <span className="bank-tile-dot" style={{ background: b.color }} />
                          {b.name}
                        </button>
                      ))}
                    </div>
                    <div className="pay-form-group">
                      <label>User ID / Customer ID</label>
                      <input
                        placeholder="Enter your net banking user ID"
                        value={netbankingUser}
                        onChange={(e) => setNetbankingUser(e.target.value)}
                      />
                    </div>
                    <div className="pay-form-group">
                      <label>Password</label>
                      <input
                        type="password"
                        placeholder="Enter your net banking password"
                        value={netbankingPass}
                        onChange={(e) => setNetbankingPass(e.target.value)}
                      />
                    </div>
                    <div className="upi-secure-note">
                      <Lock size={12} color="#16a34a" />
                      <span>256-bit SSL encrypted · Demo mode only</span>
                    </div>
                  </div>
                )}

                <button className="pay-submit-btn" onClick={handlePaymentSubmit}>
                  <Lock size={14} />
                  Pay ₹{payTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })} Securely
                </button>
                <p className="pay-footer-note">
                  <Shield size={11} /> Secured by PIMS Pay · 256-bit encryption
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
