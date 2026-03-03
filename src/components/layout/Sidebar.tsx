import { Link, useLocation } from 'react-router-dom'
import { Coins, LayoutDashboard, Receipt, PieChart, User } from 'lucide-react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Transaksi', path: '/transactions', icon: Receipt },
    { name: 'Kategori', path: '/categories', icon: PieChart },
    { name: 'Profil', path: '/profile', icon: User },
]

export function Sidebar() {
    const location = useLocation()

    return (
        <aside className="w-64 bg-white border-r border-[#e5e7eb] hidden md:flex flex-col">
            <div className="h-16 flex items-center px-6">
                <Link to="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#ff6b4a] rounded-lg flex items-center justify-center text-white">
                        <Coins className="w-5 h-5" />
                    </div>
                    <span className="text-xl font-bold text-gray-900 tracking-tight">Finansizal</span>
                </Link>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-1">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))
                    const Icon = item.icon

                    return (
                        <Link
                            key={item.name}
                            to={item.path}
                            className={twMerge(
                                clsx(
                                    'flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors duration-200',
                                    isActive
                                        ? 'bg-[#ffebe6] text-[#ff6b4a]'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                                )
                            )}
                        >
                            <Icon className={clsx("w-5 h-5", isActive ? "text-[#ff6b4a]" : "text-gray-400")} />
                            {item.name}
                        </Link>
                    )
                })}
            </nav>

            <div className="p-4">
                {/* Optional footer content in sidebar */}
            </div>
        </aside>
    )
}
