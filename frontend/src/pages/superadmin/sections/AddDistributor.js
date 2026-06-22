import React, { useState } from "react"
import "../../../components/ui/FormStyles.css"
import "./AddDistributor.css"
import { createDistributor } from "../../../services/distributorService"
import { toast } from "sonner"

const AddDistributor = () => {
  const [formData, setFormData] = useState({
    company: "",
    contact: "",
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
      await createDistributor(formData)
      toast.success("Distributor added successfully")
      setFormData({
        company: "",
        contact: "",
        email: "",
        phone: "",
        location: "",
        licenseNumber: "",
      })
    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || "Error adding distributor")
    }
  }

  return (
    <div className="add-distributor">

      <div className="addd-header">
        <div>
          <h2 className="addd-title">Add Distributor</h2>
          <p className="addd-subtitle">
            Register a new distributor into the platform
          </p>
        </div>
      </div>

      <form className="addd-form" onSubmit={handleSubmit}>

        <div className="form-row">

          <div className="form-group">
            <label className="form-label">
              Company Name
            </label>

            <input
              type="text"
              name="company"
              className="form-input"
              placeholder="Enter company name"
              value={formData.company}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Owner Name
            </label>

            <input
              type="text"
              name="contact"
              className="form-input"
              placeholder="Enter owner name"
              value={formData.contact}
              onChange={handleChange}
            />
          </div>

        </div>

        <div className="form-row">

          <div className="form-group">
            <label className="form-label">
              Email
            </label>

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
            <label className="form-label">
              Phone
            </label>

            <input
              type="text"
              name="phone"
              className="form-input"
              placeholder="Enter phone number"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

        </div>

        <div className="form-row">

          <div className="form-group">
            <label className="form-label">
              Location
            </label>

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
            <label className="form-label">
              License Number
            </label>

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
            Add Distributor
          </button>

        </div>

      </form>

    </div>
  )
}

export default AddDistributor
