import React, { useState } from "react"
import "./StaffSidebar.css"
import { BarChart3, Pill, Receipt, Search, Bell } from 'lucide-react'

const sidebarItems = [
  { title: "Overview", icon: <BarChart3 size={16} />, id: "overview" },
  {
    title: "Inventory",
    icon: <Pill size={16} />,
    submenu: [
      { title: "View Medicines", id: "view-medicines" },
      { title: "Stock Entry", id: "stock-entry" },
    ],
  },
  {
    title: "Billing / Sales",
    icon: <Receipt size={16} />,
    submenu: [
      { title: "New Bill", id: "new-bill" },
      { title: "Sales History", id: "sales-history" },
    ],
  },
  {
    title: "Alerts",
    icon: <Search size={16} />,
    submenu: [
      { title: "Low Stock Alerts", id: "low-stock" },
      { title: "Expiry Alerts", id: "expiry-alerts" },
    ],
  },
  { title: "Notifications", icon: <Bell size={16} />, id: "notifications" },
]

const StaffSidebar = ({ activePage, setActivePage }) => {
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
    <div className="staff-sidebar">

      {/* Logo */}
      <div className="staff-sidebar-logo">
        <div className="staff-sidebar-logo-icon">
          <span className="staff-sidebar-logo-letter">P</span>
        </div>
        <div className="staff-sidebar-logo-text-wrap">
          <span className="staff-sidebar-logo-text">PIMS</span>
          <span className="staff-sidebar-logo-sub">Staff Portal</span>
        </div>
      </div>

      <div className="staff-sidebar-section-label">NAVIGATION</div>

      <nav className="staff-sidebar-nav">
        {sidebarItems.map((item, index) => (
          <div key={index} className="staff-sidebar-group">
            <button
              className={`staff-sidebar-item ${isItemActive(item) ? "active" : ""}`}
              onClick={() => handleMenuClick(item)}
            >
              <span className="staff-sidebar-item-icon">{item.icon}</span>
              <span className="staff-sidebar-item-label">{item.title}</span>
              {item.submenu && (
                <span className={`staff-sidebar-chevron ${openMenu === item.title ? "open" : ""}`}>
                  ›
                </span>
              )}
            </button>
            {item.submenu && (
              <div className={`staff-sidebar-submenu ${openMenu === item.title ? "expanded" : ""}`}>
                <div className="staff-sidebar-submenu-inner">
                  {item.submenu.map((subItem, subIndex) => (
                    <button
                      key={subIndex}
                      className={`staff-sidebar-subitem ${activePage === subItem.id ? "active" : ""}`}
                      onClick={() => setActivePage(subItem.id)}
                    >
                      <span className="staff-sidebar-subitem-dot"></span>
                      <span className="staff-sidebar-subitem-label">{subItem.title}</span>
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

export default StaffSidebar