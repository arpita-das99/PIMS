import React, { useState } from "react"
import "./DistributorSidebar.css"
import { BarChart3, Package, Truck, Receipt, Bell } from 'lucide-react'

const sidebarItems = [
  { title: "Overview", icon: <BarChart3 size={16} />, id: "overview" },
  {
    title: "Orders / Requests",
    icon: <Package size={16} />,
    submenu: [
      { title: "Incoming Orders", id: "incoming-orders" },
      { title: "Pharmacy Requests", id: "pharmacy-requests" },
    ],
  },
  {
    title: "Deliveries",
    icon: <Truck size={16} />,
    submenu: [
      { title: "Delivery Tracking", id: "delivery-tracking" },
      { title: "Delivery History", id: "delivery-history" },
    ],
  },
  {
    title: "Invoices",
    icon: <Receipt size={16} />,
    submenu: [
      { title: "All Invoices", id: "all-invoices" },
      { title: "Pending Payments", id: "pending-payments" },
    ],
  },
  { title: "Notifications", icon: <Bell size={16} />, id: "notifications" },
]

const DistributorSidebar = ({ activePage, setActivePage }) => {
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
    <div className="dist-sidebar">

      {/* Logo */}
      <div className="dist-sidebar-logo">
        <div className="dist-sidebar-logo-icon">
          <span className="dist-sidebar-logo-letter">P</span>
        </div>
        <div className="dist-sidebar-logo-text-wrap">
          <span className="dist-sidebar-logo-text">PIMS</span>
          <span className="dist-sidebar-logo-sub">Distributor Portal</span>
        </div>
      </div>

      <div className="dist-sidebar-section-label">NAVIGATION</div>

      <nav className="dist-sidebar-nav">
        {sidebarItems.map((item, index) => (
          <div key={index} className="dist-sidebar-group">
            <button
              className={`dist-sidebar-item ${isItemActive(item) ? "active" : ""}`}
              onClick={() => handleMenuClick(item)}
            >
              <span className="dist-sidebar-item-icon">{item.icon}</span>
              <span className="dist-sidebar-item-label">{item.title}</span>
              {item.submenu && (
                <span className={`dist-sidebar-chevron ${openMenu === item.title ? "open" : ""}`}>
                  ›
                </span>
              )}
            </button>
            {item.submenu && (
              <div className={`dist-sidebar-submenu ${openMenu === item.title ? "expanded" : ""}`}>
                <div className="dist-sidebar-submenu-inner">
                  {item.submenu.map((subItem, subIndex) => (
                    <button
                      key={subIndex}
                      className={`dist-sidebar-subitem ${activePage === subItem.id ? "active" : ""}`}
                      onClick={() => setActivePage(subItem.id)}
                    >
                      <span className="dist-sidebar-subitem-dot"></span>
                      <span className="dist-sidebar-subitem-label">{subItem.title}</span>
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

export default DistributorSidebar