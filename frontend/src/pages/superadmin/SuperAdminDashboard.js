import React, { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./SuperAdminDashboard.css"
import SuperAdminSidebar from "../../components/layout/SuperAdminSidebar"
import SuperAdminOverview from "./sections/SuperAdminOverview"
import AllPharmacies from "./sections/AllPharmacies"
import PendingApprovals from "./sections/PendingApprovals"
import AddPharmacy from "./sections/AddPharmacy"
import AllDistributors from "./sections/AllDistributors"
import AddDistributor from "./sections/AddDistributor"
import AllUsers from "./sections/AllUsers"
import RoleOverview from "./sections/RoleOverview"
import ActivityLogs from "./sections/ActivityLogs"
import AccountProfile from "../../components/shared/AccountProfile"
import { User, LogOut, ChevronDown, ChevronUp, Bell } from 'lucide-react'

const SuperAdminDashboard = () => {
  const [activePage, setActivePage] = useState("overview")
  const [profileOpen, setProfileOpen] = useState(false)
  const [user, setUser] = useState(null)
  const dropdownRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      try { setUser(JSON.parse(storedUser)) } catch (e) { console.error(e) }
    }
  }, [])

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("user")
    localStorage.removeItem("token")
    setProfileOpen(false)
    navigate("/login")
  }

  const handleProfile = () => {
    setProfileOpen(false)
    setActivePage("profile")
  }

  const renderPage = () => {
    switch (activePage) {
      case "overview": return <SuperAdminOverview />
      case "all-pharmacies": return <AllPharmacies />
      case "add-pharmacy": return <AddPharmacy />
      case "pending-approvals": return <PendingApprovals />
      case "all-distributors": return <AllDistributors />
      case "add-distributor": return <AddDistributor />
      case "all-users": return <AllUsers />
      case "role-overview": return <RoleOverview />
      case "activity-logs": return <ActivityLogs />
      case "profile": return <AccountProfile user={user} />
      default: return (
        <p className="coming-soon">
          {activePage.charAt(0).toUpperCase() + activePage.slice(1).replace(/-/g, " ")} — coming soon
        </p>
      )
    }
  }

  const pageTitle = activePage.charAt(0).toUpperCase() + activePage.slice(1).replace(/-/g, " ")
  const displayName = user?.name || "Super Admin"
  const displayPhone = user?.phone ? `+91 ${user.phone}` : "superadmin@emedhub.io"
  const avatarInitials = displayName
    .split(" ")
    .map(w => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="sa-layout">
      <SuperAdminSidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />
      <div className="sa-main">
        <div className="sa-topbar">
          <div className="sa-topbar-left">
            <p className="sa-topbar-label">Super Admin Dashboard</p>
            <h1 className="sa-topbar-title">{pageTitle}</h1>
          </div>
          <div className="sa-topbar-right">
            <div className="sa-topbar-badge">
              <span className="sa-topbar-badge-dot" />
              System Online
            </div>
            <div className="sa-topbar-divider" />

            {/* Notification Bell */}
            <button
              className="sa-notif-bell"
              onClick={() => setActivePage("notifications")}
              title="Notifications"
            >
              <Bell size={18} />
            </button>

            <div className="sa-topbar-divider" />

            <div className="sa-topbar-profile-wrap" ref={dropdownRef}>
              <button
                className="sa-topbar-profile"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <div>
                  <p className="sa-topbar-name">{displayName}</p>
                  <p className="sa-topbar-role">Platform Owner</p>
                </div>
                <div className="sa-topbar-avatar">{avatarInitials}</div>
                <span className="sa-topbar-caret">
                  {profileOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </span>
              </button>
              {profileOpen && (
                <div className="sa-profile-dropdown">
                  <div className="sa-profile-dropdown-header">
                    <div className="sa-profile-dropdown-avatar">{avatarInitials}</div>
                    <div>
                      <p className="sa-profile-dropdown-name">{displayName}</p>
                      <p className="sa-profile-dropdown-email">{displayPhone}</p>
                    </div>
                  </div>
                  <div className="sa-profile-dropdown-divider" />
                  <button className="sa-profile-dropdown-item" onClick={handleProfile}>
                    <User size={16} color="#64748b" /> Account Profile
                  </button>
                  <div className="sa-profile-dropdown-divider" />
                  <button
                    className="sa-profile-dropdown-item sa-profile-dropdown-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="sa-content">
          {renderPage()}
        </div>
      </div>
    </div>
  )
}

export default SuperAdminDashboard
