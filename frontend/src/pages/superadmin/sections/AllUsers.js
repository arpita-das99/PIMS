import React, { useEffect, useState } from "react"
import "./AllUsers.css"
import { getAllUsers } from "../../../services/superAdminService"

const statusClasses = {
  Active: "status-active",
  Inactive: "status-inactive"
}

const AllUsers = () => {
  const [search, setSearch] = useState("")
  const [users, setUsers] = useState([])

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getAllUsers()
        setUsers(data)
      } catch (error) {
        console.error(error)
      }
    }

    fetchUsers()
  }, [])

  const filtered = users.filter((item) =>
    item.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="all-users">

      <div className="au-header">
        <div>
          <h2 className="au-title">All Users</h2>
          <p className="au-subtitle">
            Manage all platform users
          </p>
        </div>
      </div>

      <div className="au-toolbar">

        <input
          type="text"
          placeholder="Search users..."
          className="au-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>

      <div className="au-table-wrapper">

        <table className="au-table">

          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Role</th>
              <th>Email</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((item, index) => (
              <tr key={item._id || item.id}>

                <td className="td-muted">
                  {index + 1}
                </td>

                <td className="td-name">
                  {item.name}
                </td>

                <td className="td-muted">
                  {item.role}
                </td>

                <td>
                  {item.email}
                </td>

                <td>
                  <span className={`au-status ${statusClasses[item.status]}`}>
                    {item.status}
                  </span>
                </td>

              </tr>
            ))}
          </tbody>

        </table>

      </div>

    </div>
  )
}

export default AllUsers
