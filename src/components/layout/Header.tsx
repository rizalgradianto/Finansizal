import { Bell, Search, Menu } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export function Header() {
    const { user } = useAuth()
    const { full_name, avatar_url } = user?.user_metadata || {}
    return (
        <header className="h-16 bg-white border-b border-[#e5e7eb] flex items-center justify-between px-4 md:px-6 sticky top-0 z-10 w-full">
            <div className="flex items-center gap-4">
                <button className="md:hidden text-gray-500 hover:text-gray-900 transition-colors">
                    <Menu className="w-6 h-6" />
                </button>
                <h1 className="text-xl font-semibold text-gray-900 hidden md:block">
                    {/* We can set this dynamically based on route later */}
                </h1>
            </div>

            <div className="flex items-center gap-4">
                <div className="relative hidden md:block">
                    <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent w-64 bg-gray-50 transition-all placeholder:text-gray-400"
                    />
                </div>

                <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                </button>

                <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 border border-gray-200 overflow-hidden flex-shrink-0">
                        <img src={avatar_url || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='12' fill='%231d4ed8'/%3E%3Cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z' fill='%23ffffff'/%3E%3C/svg%3E"} alt="User Avatar" className="w-full h-full object-cover" />
                    </div>
                    <div className="hidden sm:block overflow-hidden">
                        <p className="text-sm font-medium text-gray-900 truncate max-w-[150px]">{full_name || 'User'}</p>
                        <p className="text-xs text-gray-500 truncate max-w-[150px]">{user?.email || ''}</p>
                    </div>
                </div>
            </div>
        </header>
    )
}
