import React, { useState } from 'react'
import { User, Phone, Shield, Save, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import api from '../../services/api'
import './AccountProfile.css'

const ROLE_LABELS = {
  admin: 'Pharmacist Admin',
  staff: 'Pharmacy Staff',
  cashier: 'Cashier',
  inventory_staff: 'Inventory Staff',
  distributor: 'Distributor',
  superadmin: 'Super Admin',
}

const AccountProfile = ({ user }) => {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)

  const displayName = user?.name || 'User'
  const avatarInitials = displayName
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const roleLabel = ROLE_LABELS[user?.role] || user?.role || 'User'

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.')
      return
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.')
      return
    }
    setLoading(true)
    try {
      await api.put('/auth/change-password', { currentPassword, newPassword })
      toast.success('Password updated successfully.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="ap-page">
      <div className="ap-hero">
        <div className="ap-hero-avatar">{avatarInitials}</div>
        <div className="ap-hero-info">
          <h2 className="ap-hero-name">{displayName}</h2>
          <span className="ap-role-badge">{roleLabel}</span>
        </div>
      </div>

      <div className="ap-grid">
        <div className="ap-card">
          <h3 className="ap-card-title">Account Information</h3>
          <div className="ap-fields">
            <div className="ap-field-row">
              <div className="ap-field-icon"><User size={16} /></div>
              <div>
                <p className="ap-field-label">Full Name</p>
                <p className="ap-field-value">{displayName}</p>
              </div>
            </div>
            <div className="ap-field-row">
              <div className="ap-field-icon"><Phone size={16} /></div>
              <div>
                <p className="ap-field-label">Phone Number</p>
                <p className="ap-field-value">+91 {user?.phone || '—'}</p>
              </div>
            </div>
            <div className="ap-field-row">
              <div className="ap-field-icon"><Shield size={16} /></div>
              <div>
                <p className="ap-field-label">Role</p>
                <p className="ap-field-value">{roleLabel}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="ap-card">
          <h3 className="ap-card-title">Change Password</h3>
          <form onSubmit={handleChangePassword} className="ap-pw-form">
            <div className="ap-pw-field">
              <label>Current Password</label>
              <div className="ap-pw-input-wrap">
                <input
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  required
                />
                <button type="button" className="ap-pw-toggle" onClick={() => setShowCurrent(v => !v)}>
                  {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div className="ap-pw-field">
              <label>New Password</label>
              <div className="ap-pw-input-wrap">
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  required
                />
                <button type="button" className="ap-pw-toggle" onClick={() => setShowNew(v => !v)}>
                  {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div className="ap-pw-field">
              <label>Confirm New Password</label>
              <div className="ap-pw-input-wrap">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                />
                <button type="button" className="ap-pw-toggle" onClick={() => setShowConfirm(v => !v)}>
                  {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <button type="submit" className="ap-save-btn" disabled={loading}>
              <Save size={15} />
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AccountProfile
