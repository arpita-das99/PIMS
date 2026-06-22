import React, { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./StaffDashboard.css"
import api from "../../services/api"
import StaffSidebar from "../../components/layout/StaffSidebar"
import StaffOverview from "./sections/StaffOverview"
import { User, LogOut, ChevronDown, ChevronUp, Bell } from 'lucide-react'
import AccountProfile from "../../components/shared/AccountProfile"
import { getNotifications } from "../../services/notificationService"
import ViewMedicines from "./sections/ViewMedicines"
import StockEntry from "./sections/StockEntry"
import NewBill from "./sections/NewBill"
import SalesHistory from "./sections/SalesHistory"
import LowStockAlerts from "./sections/LowStockAlerts"
import ExpiryAlerts from "./sections/ExpiryAlerts"
import StaffNotifications from "./sections/StaffNotifications"

const StaffDashboard = () => {
  const [activePage, setActivePage] = useState("overview")
  const [profileOpen, setProfileOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const dropdownRef = useRef(null)
  const mainRef = useRef(null)
  const navigate = useNavigate()

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (e) {
        console.error("Error parsing user:", e)
      }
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

  // Hide topbar title on scroll
  useEffect(() => {
    const el = mainRef.current
    if (!el) return
    const handleScroll = () => setScrolled(el.scrollTop > 10)
    el.addEventListener("scroll", handleScroll)
    return () => el.removeEventListener("scroll", handleScroll)
  }, [])

  // Poll for unread staff notifications every 30s
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const data = await getNotifications("staff")
        setUnreadCount(data.filter(n => !n.read).length)
      } catch {
        // silent
      }
    }
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout")
    } catch {
      // proceed with logout even if request fails
    }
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
      case "overview": return <StaffOverview setActivePage={setActivePage} user={user} />
      case "view-medicines": return <ViewMedicines />
      case "stock-entry": return <StockEntry />
      case "new-bill": return <NewBill />
      case "sales-history": return <SalesHistory />
      case "low-stock": return <LowStockAlerts />
      case "expiry-alerts": return <ExpiryAlerts />
      case "notifications": return <StaffNotifications />
      case "profile": return <AccountProfile user={user} />
      default: return (
        <p className="coming-soon">
          {activePage.charAt(0).toUpperCase() + activePage.slice(1).replace(/-/g, " ")} — coming soon
        </p>
      )
    }
  }

  const displayName = user?.name || "Staff Member"
  const displayEmail = user?.phone ? `+91 ${user.phone}` : "staff@emedhub.io"
  const avatarInitials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

 const pageTitle = activePage.charAt(0).toUpperCase() + activePage.slice(1).replace(/-/g, " ")

  return (
    <div className="staff-layout">
      <StaffSidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />
      <div className="staff-main" ref={mainRef}>
        <div className={`staff-topbar${scrolled ? " topbar-scrolled" : ""}`}>
          <div className={`staff-topbar-left${scrolled ? " topbar-left-hidden" : ""}`}>
            <p className="staff-topbar-label">Staff Dashboard</p>
            <h1 className="staff-topbar-title">{pageTitle}</h1>
          </div>
          <div className="staff-topbar-right">
            <div className="staff-topbar-badge">
              <span className="staff-topbar-badge-dot" />
              System Online
            </div>
            <div className="staff-topbar-divider" />

            {/* Notification Bell */}
            <button
              className="staff-notif-bell"
              onClick={() => setActivePage("notifications")}
              title="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="staff-notif-count">{unreadCount}</span>
              )}
            </button>

            <div className="staff-topbar-divider" />
            <div className="staff-topbar-profile-wrap" ref={dropdownRef}>
              <button
                className="staff-topbar-profile"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <div>
                  <p className="staff-topbar-name">{displayName}</p>
                  <p className="staff-topbar-role">Pharmacy Staff</p>
                </div>
                <div className="staff-topbar-avatar">{avatarInitials}</div>
                <span className="staff-topbar-caret">
                  {profileOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </span>
              </button>
              {profileOpen && (
                <div className="staff-profile-dropdown">
                  <div className="staff-profile-dropdown-header">
                    <div className="staff-profile-dropdown-avatar">{avatarInitials}</div>
                    <div>
                      <p className="staff-profile-dropdown-name">{displayName}</p>
                      <p className="staff-profile-dropdown-email">{displayEmail}</p>
                    </div>
                  </div>
                  <div className="staff-profile-dropdown-divider" />
                  
                  <button className="staff-profile-dropdown-item" onClick={handleProfile}>
                    <User size={16} color="#64748b" /> Account Profile
                  </button>
                  
                  <div className="staff-profile-dropdown-divider" />
                  <button
                    className="staff-profile-dropdown-item staff-profile-dropdown-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="staff-content">
          {renderPage()}
        </div>
      </div>
    </div>
  )
}

export default StaffDashboard
