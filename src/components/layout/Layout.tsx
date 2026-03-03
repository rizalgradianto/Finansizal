import { Outlet, useLocation, Link } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Coins, LayoutDashboard, Receipt, PieChart, User } from 'lucide-react'
import { clsx } from 'clsx'

const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Transaksi', path: '/transactions', icon: Receipt },
    { name: 'Kategori', path: '/categories', icon: PieChart },
    { name: 'Profil', path: '/profile', icon: User },
]

export function Layout() {
    const location = useLocation()

    return (
        <div className="flex h-screen bg-[#f0f2f5] overflow-hidden font-sans flex-col md:flex-row">
            {/* Mobile Header */}
            <header className="md:hidden bg-white h-16 border-b border-gray-200 flex items-center px-4 shrink-0 justify-between">
                <Link to="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#ff6b4a] rounded-lg flex items-center justify-center text-white">
                        <Coins className="w-5 h-5" />
                    </div>
                    <span className="text-lg font-bold text-gray-900 tracking-tight">Finansizal</span>
                </Link>
            </header>

            <Sidebar />

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                <main className="flex-1 overflow-auto p-4 md:p-6 pb-24 md:pb-6">
                    <Outlet />
                </main>
            </div>

            {/* Mobile Bottom Navigation */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-bottom pb-safe flex justify-around items-center h-16 z-50 px-2 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))
                    const Icon = item.icon
                    return (
                        <Link
                            key={item.name}
                            to={item.path}
                            className={clsx(
                                "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
                                isActive ? "text-[#ff6b4a]" : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            <Icon className={clsx("w-5 h-5", isActive && "fill-current/20")} />
                            <span className="text-[10px] font-medium">{item.name}</span>
                        </Link>
                    )
                })}
            </nav>
        </div>
    )
}
