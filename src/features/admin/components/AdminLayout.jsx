import { useState } from 'react'
import AdminSidebar from './AdminSidebar'
import AdminHeader  from './AdminHeader'

export default function AdminLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--beige)' }}>
      <AdminSidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <main id="main">
        <AdminHeader onMenuToggle={() => setMobileOpen(o => !o)} />
        {children}
      </main>
    </div>
  )
}