import React, { useEffect, useState } from "react";
import "./NewBill.css";
import { getMedicines } from "../../../services/inventoryService";
import { createBill } from "../../../services/billService";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

const NewBill = () => {
  const [medicines, setMedicines] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [customer, setCustomer] = useState("");
  const [cart, setCart] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const currentUser = (() => {
    try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
  })();

  const selectedMedicine = medicines.find((item) => item._id === selectedId);

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const data = await getMedicines();
        setMedicines(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchMedicines();
  }, []);

  const handleAddToCart = () => {
    if (!selectedMedicine) {
      toast.error("Please select a medicine");
      return;
    }
    const qty = Number(quantity);
    if (qty < 1) { toast.error("Quantity must be at least 1"); return; }
    if (selectedMedicine.stock < qty) {
      toast.error(`Only ${selectedMedicine.stock} units available`);
      return;
    }

    setCart(prev => {
      const existing = prev.find(i => i._id === selectedMedicine._id);
      if (existing) {
        return prev.map(i =>
          i._id === selectedMedicine._id
            ? { ...i, quantity: i.quantity + qty, total: (i.quantity + qty) * i.price }
            : i
        );
      }
      return [...prev, {
        _id: selectedMedicine._id,
        name: selectedMedicine.name,
        price: Number(selectedMedicine.price || 0),
        quantity: qty,
        total: qty * Number(selectedMedicine.price || 0),
      }];
    });

    setSelectedId("");
    setQuantity(1);
  };

  const handleRemoveFromCart = (id) => {
    setCart(prev => prev.filter(i => i._id !== id));
  };

  const cartTotal = cart.reduce((sum, i) => sum + i.total, 0);

  const handleGenerateBill = async () => {
    if (!customer.trim()) { toast.error("Please enter customer name"); return; }
    if (cart.length === 0) { toast.error("Please add at least one medicine to the bill"); return; }

    setSubmitting(true);
    try {
      await Promise.all(
        cart.map(item =>
          createBill({ customer, medicineId: item._id, quantity: item.quantity, createdBy: currentUser?._id || null })
        )
      );
      toast.success(`Bill generated successfully for ${customer} — ₹${cartTotal}`);
      setCustomer("");
      setCart([]);
      setSelectedId("");
      setQuantity(1);
      const data = await getMedicines();
      setMedicines(data);
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Error generating bill");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="new-bill">
      <div className="bill-header">
        <div>
          <h2 className="bill-title">New Bill</h2>
          <p className="bill-subtitle">Create and generate customer bill</p>
        </div>
      </div>

      <div className="bill-container">
        <div className="bill-search-box">
          <input
            type="text"
            placeholder="Customer name"
            className="bill-search"
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
          />

          <select
            className="bill-search"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            <option value="">Select medicine</option>
            {medicines.map((medicine) => (
              <option key={medicine._id} value={medicine._id}>
                {medicine.name} — ₹{medicine.price} (Stock: {medicine.stock})
              </option>
            ))}
          </select>

          <input
            type="number"
            min="1"
            className="bill-search"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            style={{ maxWidth: 100 }}
          />

          <button className="bill-add-btn" onClick={handleAddToCart}>
            Add Item
          </button>
        </div>

        <div className="bill-table-wrapper">
          <table className="bill-table">
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {cart.length > 0 ? (
                cart.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.quantity}</td>
                    <td>₹{item.price}</td>
                    <td>₹{item.total}</td>
                    <td>
                      <button
                        onClick={() => handleRemoveFromCart(item._id)}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "#f43f5e" }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", color: "#94a3b8", padding: "20px" }}>
                    No items added yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="bill-summary">
          <div className="bill-total">
            <span>Total Amount</span>
            <h3>₹{cartTotal}</h3>
          </div>

          <button
            className="generate-btn"
            onClick={handleGenerateBill}
            disabled={submitting || cart.length === 0}
          >
            {submitting ? "Generating..." : "Generate Bill"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewBill;
