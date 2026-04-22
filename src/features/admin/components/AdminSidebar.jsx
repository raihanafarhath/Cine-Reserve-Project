import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'

const NAV = [
  {
    section: 'OVERVIEW',
    items: [
      { label: 'Dashboard', icon: 'bi-grid-1x2-fill', to: '/admin/dashboard' },
    ],
  },
  {
    section: 'MANAGEMENT',
    items: [
      {
        label: 'City Management',
        icon: 'bi-geo-alt-fill',
        to: '/admin/cities',
      },
      {
        label: 'Theatre Management',
        icon: 'bi-building',
        to: '/admin/theatres',
      },
      {
        label: 'Screen Management',
        icon: 'bi-display',
        to: '/admin/screens',
      },
      {
        label: 'Show Management',
        icon: 'bi-collection-play-fill',
        to: '/admin/shows',
      },
      {
        label: 'Movie Management',
        icon: 'bi-film',
        to: '/admin/movies',
      },
      {
        label: 'User Management',
        icon: 'bi-people-fill',
        to: '/admin/users',
      },
      {
        label: 'Payment Management',
        icon: 'bi-credit-card-fill',
        to: '/admin/payments',
      },
      {
        label: 'Coupon Management',
        icon: 'bi-ticket-perforated-fill',
        to: '/admin/coupons',
      },
    ],
  },
  {
    section: 'ACCOUNT',
    items: [
      { label: 'Logout', icon: 'bi-box-arrow-left', to: null, isLogout: true },
    ],
  },
]

export default function AdminSidebar({ mobileOpen, onMobileClose }) {
  const { logout } = useAuth()
  const navigate   = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          onClick={onMobileClose}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 199,
            display: 'none',
          }}
          className="sb-backdrop"
        />
      )}

      <aside
        id="sidebar"
        className={mobileOpen ? 'open' : ''}
        style={{ zIndex: 200 }}
      >
        {/* Logo */}
        <NavLink to="/admin/dashboard" className="sb-logo">
          <div className="sb-logo-mark">CR</div>
          <div>
            <div className="sb-logo-text">CINE RESERVE</div>
            <div className="sb-logo-sub">Admin Panel</div>
          </div>
        </NavLink>

        {/* Nav */}
        <nav className="sb-nav">
          {NAV.map((group) => (
            <div key={group.section}>
              <div className="sb-section">{group.section}</div>
              {group.items.map((item) => {
                if (item.isLogout) {
                  return (
                    <div
                      key="logout"
                      className="sb-item"
                      onClick={handleLogout}
                    >
                      <i className={`bi ${item.icon}`}></i>
                      {item.label}
                    </div>
                  )
                }
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `sb-item${isActive ? ' active' : ''}`
                    }
                    onClick={onMobileClose}
                  >
                    <i className={`bi ${item.icon}`}></i>
                    {item.label}
                  </NavLink>
                )
              })}
            </div>
          ))}
        </nav>
      </aside>
    </>
  )
}