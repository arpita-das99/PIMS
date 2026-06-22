import React, { useEffect, useState } from "react"
import "./RoleOverview.css"
import { getRoleOverview } from "../../../services/superAdminService"

const RoleOverview = () => {
  const [roles, setRoles] = useState({
    admins: 0,
    staff: 0,
    distributors: 0,
    pharmacies: 0,
  })

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const data = await getRoleOverview()
        setRoles(data)
      } catch (error) {
        console.error(error)
      }
    }

    fetchRoles()
  }, [])

  return (
    <div className="role-overview">

      <div className="ro-header">
        <div>
          <h2 className="ro-title">Role Overview</h2>
          <p className="ro-subtitle">
            Overview of platform user roles
          </p>
        </div>
      </div>

      <div className="ro-grid">

        <div className="ro-card">
          <h3>Admins</h3>
          <p className="ro-count">{roles.admins}</p>
        </div>

        <div className="ro-card">
          <h3>Staff</h3>
          <p className="ro-count">{roles.staff}</p>
        </div>

        <div className="ro-card">
          <h3>Distributors</h3>
          <p className="ro-count">{roles.distributors}</p>
        </div>

        <div className="ro-card">
          <h3>Pharmacies</h3>
          <p className="ro-count">{roles.pharmacies}</p>
        </div>

      </div>

    </div>
  )
}

export default RoleOverview
