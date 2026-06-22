import React, { useState } from "react"
import "../../../components/ui/FormStyles.css"
import "./StockEntry.css"
import { createMedicine } from "../../../services/inventoryService"
import { toast } from "sonner"

const today = new Date().toISOString().split("T")[0]

const StockEntry = () => {
  const [formData, setFormData] = useState({
    name: "",
    category: "Tablet",
    batch: "",
    stock: "",
    costPrice: "",
    price: "",
    expiry: "",
    supplier: "",
  })

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      await createMedicine({
        ...formData,
        stock: Number(formData.stock),
        costPrice: Number(formData.costPrice || 1),
        price: Number(formData.price || 1),
        by: "Staff",
      })
      toast.success("Stock added successfully. If this medicine already exists, its stock has been increased.")
      setFormData({
        name: "",
        category: "Tablet",
        batch: "",
        stock: "",
        costPrice: "",
        price: "",
        expiry: "",
        supplier: "",
      })
    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || "Error adding stock")
    }
  }

  return (
    <div className="stock-entry">

      <div className="se-header">
        <div>
          <h2 className="se-title">Stock Entry</h2>
          <p className="se-subtitle">
            Add new stock into inventory
          </p>
        </div>
      </div>

      <form className="se-form" onSubmit={handleSubmit}>

        <div className="form-row">

          <div className="form-group">
            <label className="form-label">Medicine Name <span className="required">*</span></label>
            <input
              type="text"
              name="name"
              className="form-input"
              placeholder="Enter medicine name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category <span className="required">*</span></label>
            <select name="category" className="form-input" value={formData.category} onChange={handleChange} required>
              <option value="Tablet">Tablet</option>
              <option value="Capsule">Capsule</option>
              <option value="Syrup">Syrup</option>
              <option value="Injection">Injection</option>
              <option value="Ointment">Ointment</option>
              <option value="Drop">Drop</option>
              <option value="Other">Other</option>
            </select>
          </div>

        </div>

        <div className="form-row">

          <div className="form-group">
            <label className="form-label">Batch Number <span className="required">*</span></label>
            <input
              type="text"
              name="batch"
              className="form-input"
              placeholder="Enter batch number"
              value={formData.batch}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Quantity <span className="required">*</span></label>
            <input
              type="number"
              name="stock"
              className="form-input"
              placeholder="Enter quantity"
              min="1"
              value={formData.stock}
              onChange={handleChange}
              required
            />
          </div>

        </div>

        <div className="form-row">

          <div className="form-group">
            <label className="form-label">Expiry Date <span className="required">*</span></label>
            <input
              type="date"
              name="expiry"
              className="form-input"
              min={today}
              value={formData.expiry}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Supplier <span className="required">*</span></label>
            <input
              type="text"
              name="supplier"
              className="form-input"
              placeholder="Enter supplier"
              value={formData.supplier}
              onChange={handleChange}
              required
            />
          </div>

        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Cost Price (₹) <span className="required">*</span></label>
            <input
              type="number"
              name="costPrice"
              className="form-input"
              placeholder="What pharmacy paid"
              min="1"
              step="1.01"
              value={formData.costPrice}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Selling Price (₹) <span className="required">*</span></label>
            <input
              type="number"
              name="price"
              className="form-input"
              placeholder="Enter unit selling price"
              min="1"
              step="1.01"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="form-btn-cancel">
            Cancel
          </button>

          <button type="submit" className="form-btn-submit">
            Add Stock
          </button>
        </div>

      </form>

    </div>
  )
}

export default StockEntry
