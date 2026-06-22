import React, { useState } from "react"
import "./SuperAdminSidebar.css"
import { BarChart3, BriefcaseMedical, Truck, Users, Bell } from 'lucide-react'

const sidebarItems = [
  { title: "Overview", icon: <BarChart3 size={16} />, id: "overview" },
  {
    title: "Pharmacy Management",
    icon: <BriefcaseMedical size={16} />,
    submenu: [
      { title: "All Pharmacies", id: "all-pharmacies" },
      { title: "Add Pharmacy", id: "add-pharmacy" },
      { title: "Pending Approvals", id: "pending-approvals" },
    ],
  },
  {
    title: "Distributor Management",
    icon: <Truck size={16} />,
    submenu: [
      { title: "All Distributors", id: "all-distributors" },
      { title: "Add Distributor", id: "add-distributor" },
    ],
  },
  {
    title: "User Analytics",
    icon: <Users size={16} />,
    submenu: [
      { title: "All Users", id: "all-users" },
      { title: "Role Overview", id: "role-overview" },
      { title: "Activity Logs", id: "activity-logs" },
    ],
  },
  { title: "Notifications", icon: <Bell size={16} />, id: "notifications" }
]

const SuperAdminSidebar = ({ activePage, setActivePage }) => {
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
    <div className="sa-sidebar">

      {/* Logo */}
      <div className="sa-sidebar-logo">
        <div className="sa-sidebar-logo-icon">
          <span className="sa-sidebar-logo-letter">P</span>
        </div>
        <div className="sa-sidebar-logo-text-wrap">
          <span className="sa-sidebar-logo-text">PIMS</span>
          <span className="sa-sidebar-logo-sub">Super Admin</span>
        </div>
      </div>

      <div className="sa-sidebar-section-label">NAVIGATION</div>

      <nav className="sa-sidebar-nav">
        {sidebarItems.map((item, index) => (
          <div key={index} className="sa-sidebar-group">
            <button
              className={`sa-sidebar-item ${isItemActive(item) ? "active" : ""}`}
              onClick={() => handleMenuClick(item)}
            >
              <span className="sa-sidebar-item-icon">{item.icon}</span>
              <span className="sa-sidebar-item-label">{item.title}</span>
              {item.submenu && (
                <span className={`sa-sidebar-chevron ${openMenu === item.title ? "open" : ""}`}>
                  ›
                </span>
              )}
            </button>
            {item.submenu && (
              <div className={`sa-sidebar-submenu ${openMenu === item.title ? "expanded" : ""}`}>
                <div className="sa-sidebar-submenu-inner">
                  {item.submenu.map((subItem, subIndex) => (
                    <button
                      key={subIndex}
                      className={`sa-sidebar-subitem ${activePage === subItem.id ? "active" : ""}`}
                      onClick={() => setActivePage(subItem.id)}
                    >
                      <span className="sa-sidebar-subitem-dot"></span>
                      <span className="sa-sidebar-subitem-label">{subItem.title}</span>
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

export default SuperAdminSidebar