import React, { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./AdminDashboard.css"
import AdminSidebar from "../../components/layout/AdminSidebar"
import Overview from "./sections/Overview"
import Inventory from "./sections/Inventory"
import StockHistory from "./sections/StockHistory"
import AllStaff from "./sections/AllStaff"
import AddStaff from "./sections/AddStaff"
import LinkedDistributors from "./sections/LinkedDistributors"
import Orders from "./sections/Orders"
import Notifications from "./sections/Notifications"
import { User, LogOut, ChevronDown, ChevronUp, Bell } from 'lucide-react'
import AccountProfile from "../../components/shared/AccountProfile"
import BusinessGrowth from "./sections/BusinessGrowth"
import FinancialAnalysis from "./sections/FinancialAnalysis"
import DemandForecast from "./sections/DemandForecast"
import { getNotifications } from "../../services/notificationService.js"

const AdminDashboard = () => {
  const [activePage, setActivePage] = useState("overview")
  const [profileOpen, setProfileOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [user, setUser] = useState(null)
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

  // Poll for unread notifications every 30s
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const data = await getNotifications()
        setUnreadCount(data.filter((n) => !n.read).length)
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
      case "overview": return <Overview setActivePage={setActivePage} user={user} />
      case "all-medicines": return <Inventory />
      case "stock-history": return <StockHistory />
      case "all-staff": return <AllStaff />
      case "add-staff": return <AddStaff />
      case "linked-distributors": return <LinkedDistributors />
      case "orders-page": return <Orders />
      case "notifications": return <Notifications />
      case "business-growth": return <BusinessGrowth />
      case "financial-analysis": return <FinancialAnalysis />
      case "demand-forecast": return <DemandForecast />
      case "profile": return <AccountProfile user={user} />
      default: return (
        <div className="coming-soon">
          <p>{activePage.charAt(0).toUpperCase() + activePage.slice(1).replace(/-/g, " ")} module is currently under setup.</p>
        </div>
      )
    }
  }

  const displayName = user?.name || "Admin"
  const displayEmail = user?.phone ? `+91 ${user.phone}` : "admin@emedhub.io"
  const avatarInitials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

const pageTitle = activePage.charAt(0).toUpperCase() + activePage.slice(1).replace(/-/g, " ")

  return (
    <div className="admin-layout">
      <AdminSidebar activePage={activePage} setActivePage={setActivePage} />
      
      <div className="admin-main" ref={mainRef}>
        <div className={`admin-topbar${scrolled ? " topbar-scrolled" : ""}`}>
          <div className={`admin-topbar-left${scrolled ? " topbar-left-hidden" : ""}`}>
            <p className="admin-topbar-label">Admin Dashboard</p>
            <h1 className="admin-topbar-title">{pageTitle}</h1>
          </div>
          
          <div className="admin-topbar-right">
            <div className="admin-topbar-badge">
              <span className="admin-topbar-badge-dot" />
              System Online
            </div>
            
            <div className="admin-topbar-divider" />

            {/* Notification Bell */}
            <button
              className="admin-notif-bell"
              onClick={() => setActivePage("notifications")}
              title="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="admin-notif-count">{unreadCount}</span>
              )}
            </button>

            <div className="admin-topbar-divider" />

            {/* Profile Wrap */}
            <div className="admin-topbar-profile-wrap" ref={dropdownRef}>
              <button
                className="admin-topbar-profile"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <div>
                  <p className="admin-topbar-name">{displayName}</p>
                  <p className="admin-topbar-role">Pharmacist Admin</p>
                </div>
                <div className="admin-topbar-avatar">{avatarInitials}</div>
                <span className="admin-topbar-caret">
                  {profileOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </span>
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-header">
                    <div className="profile-dropdown-avatar">{avatarInitials}</div>
                    <div>
                      <p className="profile-dropdown-name">{displayName}</p>
                      <p className="profile-dropdown-email">{displayEmail}</p>
                    </div>
                  </div>
                  <div className="profile-dropdown-divider" />
                  <button className="profile-dropdown-item" onClick={handleProfile}>
                    <User size={16} color="#64748b" /> Account Profile
                  </button>
                  <div className="profile-dropdown-divider" />
                  <button className="profile-dropdown-item profile-dropdown-logout" onClick={handleLogout}>
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="admin-content">
          {renderPage()}
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
