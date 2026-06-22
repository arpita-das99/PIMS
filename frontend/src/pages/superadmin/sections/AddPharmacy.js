import React, { useState } from "react"
import "../../../components/ui/FormStyles.css"
import "./AddPharmacy.css"
import { createPharmacy } from "../../../services/superAdminService"
import { toast } from "sonner"

const AddPharmacy = () => {
  const [formData, setFormData] = useState({
    name: "",
    owner: "",
    email: "",
    phone: "",
    location: "",
    licenseNumber: "",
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
      await createPharmacy(formData)
      toast.success("Pharmacy added successfully")
      setFormData({
        name: "",
        owner: "",
        email: "",
        phone: "",
        location: "",
        licenseNumber: "",
      })
    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || "Error adding pharmacy")
    }
  }

  return (
    <div className="add-pharmacy">

      <div className="addp-header">
        <div>
          <h2 className="addp-title">Add Pharmacy</h2>
          <p className="addp-subtitle">
            Register a new pharmacy into the system
          </p>
        </div>
      </div>

      <form className="addp-form" onSubmit={handleSubmit}>

        <div className="form-row">

          <div className="form-group">
            <label className="form-label">Pharmacy Name</label>
            <input
              type="text"
              name="name"
              className="form-input"
              placeholder="Enter pharmacy name"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Owner Name</label>
            <input
              type="text"
              name="owner"
              className="form-input"
              placeholder="Enter owner name"
              value={formData.owner}
              onChange={handleChange}
            />
          </div>

        </div>

        <div className="form-row">

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              className="form-input"
              placeholder="Enter email"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone</label>
            <input
              type="text"
              name="phone"
              className="form-input"
              placeholder="Enter phone"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

        </div>

        <div className="form-row">

          <div className="form-group">
            <label className="form-label">Location</label>
            <input
              type="text"
              name="location"
              className="form-input"
              placeholder="Enter location"
              value={formData.location}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">License Number</label>
            <input
              type="text"
              name="licenseNumber"
              className="form-input"
              placeholder="Enter license number"
              value={formData.licenseNumber}
              onChange={handleChange}
            />
          </div>

        </div>

        <div className="form-actions">

          <button type="button" className="form-btn-cancel">
            Cancel
          </button>

          <button type="submit" className="form-btn-submit">
            Add Pharmacy
          </button>

        </div>

      </form>

    </div>
  )
}

export default AddPharmacy
