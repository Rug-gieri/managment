import Link from 'next/link'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import AdminSidebar from '@/components/AdminSidebar'
import { getAdminTokenFromCookieStore } from '@/lib/server/admin-api'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const token = getAdminTokenFromCookieStore(await cookies())

  if (!token) {
    redirect('/login')
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <main className="flex-1 md:pt-0 pt-14">{children}</main>
    </div>
  )
}
