import React, { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./DistributorDashboard.css"
import DistributorSidebar from "../../components/layout/DistributorSidebar"
import DistributorOverview from "./sections/DistributorOverview"
import { User, LogOut, ChevronDown, ChevronUp, Bell } from 'lucide-react'
import AccountProfile from "../../components/shared/AccountProfile"
import { getNotifications } from "../../services/notificationService"
import IncomingOrders from "./sections/IncomingOrders"
import PharmacyRequests from "./sections/PharmacyRequests"
import DeliveryTracking from "./sections/DeliveryTracking"
import DeliveryHistory from "./sections/DeliveryHistory"
import AllInvoices from "./sections/AllInvoices"
import AllPayments from "./sections/PendingPayments"
import DistributorNotifications from "./sections/DistributorNotifications"

const DistributorDashboard = () => {
  const [activePage, setActivePage] = useState("overview")
  const [profileOpen, setProfileOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const dropdownRef = useRef(null)
  const mainRef = useRef(null)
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

  // Hide topbar title on scroll
  useEffect(() => {
    const el = mainRef.current
    if (!el) return
    const handleScroll = () => setScrolled(el.scrollTop > 10)
    el.addEventListener("scroll", handleScroll)
    return () => el.removeEventListener("scroll", handleScroll)
  }, [])

  // Poll for unread distributor notifications every 30s
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const data = await getNotifications("distributor")
        setUnreadCount(data.filter(n => !n.read).length)
      } catch {
        // silent
      }
    }
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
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
      case "overview": return <DistributorOverview setActivePage={setActivePage} />
      case "incoming-orders": return <IncomingOrders />
      case "pharmacy-requests": return <PharmacyRequests />
      case "delivery-tracking": return <DeliveryTracking />
      case "delivery-history": return <DeliveryHistory />
      case "all-invoices": return <AllInvoices />
      case "pending-payments": return <AllPayments />
      case "notifications": return <DistributorNotifications />
      case "profile": return <AccountProfile user={user} />
      default: return (
        <p className="coming-soon">
          {activePage.charAt(0).toUpperCase() + activePage.slice(1).replace(/-/g, " ")} — coming soon
        </p>
      )
    }
  }

  const pageTitle = activePage.charAt(0).toUpperCase() + activePage.slice(1).replace(/-/g, " ")

  return (
    <div className="dist-layout">
      <DistributorSidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />
      
      <div className="dist-main" ref={mainRef}>
        <div className={`dist-topbar${scrolled ? " topbar-scrolled" : ""}`}>
          <div className={`dist-topbar-left${scrolled ? " topbar-left-hidden" : ""}`}>
            <p className="dist-topbar-label">Distributor Dashboard</p>
            <h1 className="dist-topbar-title">{pageTitle}</h1>
          </div>
          
          <div className="dist-topbar-right">
            <div className="dist-topbar-badge">
              <span className="dist-topbar-badge-dot" />
              System Online
            </div>
            
            <div className="dist-topbar-divider" />

            {/* Notification Bell */}
            <button
              className="dist-notif-bell"
              onClick={() => setActivePage("notifications")}
              title="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="dist-notif-count">{unreadCount}</span>
              )}
            </button>

            <div className="dist-topbar-divider" />

            <div className="dist-topbar-profile-wrap" ref={dropdownRef}>
              <button
                className="dist-topbar-profile"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <div className="dist-topbar-avatar">{(user?.name || "D")[0].toUpperCase()}</div>
                <div>
                  <p className="dist-topbar-name">{user?.name || "Distributor"}</p>
                  <p className="dist-topbar-role">Distributor</p>
                </div>
                <span className="dist-topbar-caret">
                  {profileOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </span>
              </button>

              {profileOpen && (
                <div className="dist-profile-dropdown">
                  <div className="dist-profile-dropdown-header">
                    <div className="dist-profile-dropdown-avatar">{(user?.name || "D")[0].toUpperCase()}</div>
                    <div>
                      <p className="dist-profile-dropdown-name">{user?.name || "Distributor"}</p>
                      <p className="dist-profile-dropdown-email">{user?.phone ? `+91 ${user.phone}` : "distributor@pims.io"}</p>
                    </div>
                  </div>
                  
                  <div className="dist-profile-dropdown-divider" />
                  
                  <button className="dist-profile-dropdown-item" onClick={handleProfile}>
                    <User size={16} color="#64748b" /> Account Profile
                  </button>
                  
                  <div className="dist-profile-dropdown-divider" />
                  
                  <button
                    className="dist-profile-dropdown-item dist-profile-dropdown-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="dist-content">
          {renderPage()}
        </div>
      </div>
    </div>
  )
}

export default DistributorDashboard
