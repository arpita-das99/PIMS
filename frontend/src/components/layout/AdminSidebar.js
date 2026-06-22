import React, { useState } from "react"
import "./AdminSidebar.css"
import { BarChart3, Pill, Sparkles, Users, Truck, Bell } from 'lucide-react'

const sidebarItems = [
  { title: "Dashboard", icon: <BarChart3 size={16} />, id: "overview" },
  {
    title: "Inventory",
    icon: <Pill size={16} />,
    submenu: [
      { title: "All Medicines", id: "all-medicines" },
      { title: "Stock History", id: "stock-history" },
    ],
  },
  {
    title: "AI Analytics",
    icon: <Sparkles size={16} />,
    submenu: [
      { title: "Business Growth", id: "business-growth" },
      { title: "Financial Analysis", id: "financial-analysis" },
      { title: "Demand Forecast", id: "demand-forecast" },
    ],
  },
  {
    title: "Staff",
    icon: <Users size={16} />,
    submenu: [
      { title: "All Staff", id: "all-staff" },
      { title: "Add Staff", id: "add-staff" },
    ],
  },
  {
    title: "Distributors",
    icon: <Truck size={16} />,
    submenu: [
      { title: "Linked Distributors", id: "linked-distributors" },
      { title: "Orders", id: "orders-page" },
    ],
  },
  { title: "Notifications", icon: <Bell size={16} />, id: "notifications" },
]

const AdminSidebar = ({ activePage, setActivePage }) => {
  const [openMenu, setOpenMenu] = useState(null)

  const handleMenuClick = (item) => {
    if (item.submenu) {
      setOpenMenu(openMenu === item.title ? null : item.title)
    } else {
      setActivePage(item.id)
    }
  }

  const isItemActive = (item) => {
    if (item.id) return activePage === item.id
    if (item.submenu) return item.submenu.some((sub) => activePage === sub.id)
    return false
  }

  return (
    <div className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <span className="sidebar-logo-letter">P</span>
        </div>
        <div className="sidebar-logo-text-wrap">
          <span className="sidebar-logo-text">PIMS</span>
          <span className="sidebar-logo-sub">Pharmacy Manager</span>
        </div>
      </div>

      <div className="sidebar-section-label">NAVIGATION</div>

      {/* Nav */}
      <nav className="sidebar-nav">
        {sidebarItems.map((item, index) => (
          <div key={index} className="sidebar-group">
            <button
              className={`sidebar-item ${isItemActive(item) ? "active" : ""}`}
              onClick={() => handleMenuClick(item)}
            >
              <span className="sidebar-item-icon">{item.icon}</span>
              <span className="sidebar-item-label">{item.title}</span>
              {item.submenu && (
                <span className={`sidebar-chevron ${openMenu === item.title ? "open" : ""}`}>
                  ›
                </span>
              )}
            </button>

            {item.submenu && (
              <div className={`sidebar-submenu ${openMenu === item.title ? "expanded" : ""}`}>
                <div className="sidebar-submenu-inner">
                  {item.submenu.map((subItem, subIndex) => (
                    <button
                      key={subIndex}
                      className={`sidebar-subitem ${activePage === subItem.id ? "active" : ""}`}
                      onClick={() => setActivePage(subItem.id)}
                    >
                      <span className="sidebar-subitem-dot"></span>
                      <span className="sidebar-subitem-label">{subItem.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </nav>
    </div>
  )
}

export default AdminSidebar
