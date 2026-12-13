import LoginForm from '@/components/admin/LoginForm'
import { getAdmin, pruneExpiredSessions } from '@/lib/auth'
import { redirect } from 'next/navigation'

export const metadata = { title: 'Sign in' }

export default async function LoginPage() {
  if (await getAdmin()) redirect('/admin')
  await pruneExpiredSessions()

  return (
    <div className="grid min-h-screen place-items-center px-5">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <img src="/images/logo-mark.png" alt="" className="mx-auto h-20 w-auto" />
          <h1 className="mt-6 font-display text-[1.7rem] text-plum-800">Shop manager</h1>
          <p className="mt-1 text-[0.9rem] text-muted">Sign in to manage the shop.</p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
