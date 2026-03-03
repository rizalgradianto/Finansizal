import { useState } from 'react'
import { Download, LogOut, X } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export function Profile() {
    const { user, signOut } = useAuth()
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [editForm, setEditForm] = useState({
        name: user?.user_metadata?.full_name || 'Rizal Gradianto',
        email: user?.email || 'akun.premium@rizal.dev',
        phone: '081234567890',
        avatar_url: user?.user_metadata?.avatar_url || ''
    })

    const handleExport = (format: 'CSV' | 'PDF', period: string) => {
        alert(`Mengekspor data sebagai ${format} untuk periode ${period}...`)
    }

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault()
        if (user) {
            const { error } = await supabase.from('profiles').update({
                full_name: editForm.name,
                avatar_url: editForm.avatar_url
            }).eq('id', user.id)

            if (!error) {
                await supabase.auth.updateUser({
                    data: { full_name: editForm.name, avatar_url: editForm.avatar_url }
                })
                // Usually we'd show a toast here, but for now just close modal
            } else {
                console.error("Profile update error:", error)
            }
        }
        setIsEditModalOpen(false)
    }

    const { full_name, avatar_url } = user?.user_metadata || {}

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Profil & Pengaturan</h2>
                <p className="text-sm text-gray-500 mt-1">Kelola preferensi akun dan unduh riwayat keuanganmu.</p>
            </div>

            <Card className="flex flex-col md:flex-row items-center md:items-start gap-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-[#ff6b4a] to-[#ff8c73] opacity-10"></div>
                <div className="w-24 h-24 rounded-full bg-white border-4 border-white shadow-lg relative z-10 overflow-hidden shrink-0 mt-4 md:mt-0">
                    <img src={avatar_url || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='12' fill='%231d4ed8'/%3E%3Cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z' fill='%23ffffff'/%3E%3C/svg%3E"} alt={full_name || 'User'} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 text-center md:text-left pt-2 relative z-10">
                    <h3 className="text-2xl font-bold text-gray-900">{full_name || 'User Name'}</h3>
                    <p className="text-[#ff6b4a] font-medium text-sm">{user?.email || 'email@email.com'}</p>
                    <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full border border-gray-200">
                            Mata Uang: IDR (Rp)
                        </span>
                    </div>
                </div>
                <div className="relative z-10 hidden md:block">
                    <button
                        onClick={() => setIsEditModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                        <Edit className="w-4 h-4" /> Edit Profil
                    </button>
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="flex flex-col justify-between h-full">
                    <div>
                        <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <Download className="w-4 h-4 text-[#ff6b4a]" /> Export Data
                        </h4>
                        <p className="text-xs text-gray-500 mb-6">Unduh laporan keuangan kamu untuk keperluan rekap.</p>

                        <div className="space-y-5 text-sm font-medium">
                            <div>
                                <p className="text-gray-900 mb-2">Bulan Ini</p>
                                <div className="grid grid-cols-2 gap-3">
                                    <button onClick={() => handleExport('CSV', 'Bulan Ini')} className="py-2.5 px-3 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors text-gray-700">
                                        CSV
                                    </button>
                                    <button onClick={() => handleExport('PDF', 'Bulan Ini')} className="py-2.5 px-3 bg-[#ff6b4a] text-white rounded-lg hover:bg-[#e85332] shadow-sm shadow-[#ff6b4a]/20 transition-colors">
                                        PDF
                                    </button>
                                </div>
                            </div>
                            <div>
                                <p className="text-gray-900 mb-2">Tahun {new Date().getFullYear()}</p>
                                <div className="grid grid-cols-2 gap-3">
                                    <button onClick={() => handleExport('CSV', 'Tahun Ini')} className="py-2.5 px-3 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors text-gray-700">
                                        CSV
                                    </button>
                                    <button onClick={() => handleExport('PDF', 'Tahun Ini')} className="py-2.5 px-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-sm">
                                        PDF
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>

                <Card className="border-red-100 bg-white flex flex-col items-center justify-center p-8 text-center">
                    <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
                        <LogOut className="w-8 h-8 text-red-500" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Keluar Aplikasi</h3>
                    <p className="text-sm text-gray-500 mb-6">Anda harus masuk kembali untuk melihat data keuangan.</p>
                    <button onClick={signOut} className="w-full max-w-xs flex items-center justify-center gap-2 py-3 bg-red-50 text-red-600 font-bold hover:bg-red-100 rounded-xl transition-colors">
                        Keluar Akun
                    </button>
                </Card>
            </div>

            {/* Edit Profile Modal */}
            {isEditModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center p-5 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900">Edit Profil</h3>
                            <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveProfile} className="p-5 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                                <input required value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input required value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} type="email" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Avatar Image URL</label>
                                <input value={editForm.avatar_url} onChange={e => setEditForm({ ...editForm, avatar_url: e.target.value })} type="url" placeholder="https://..." className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Telepon</label>
                                <input value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} type="tel" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" />
                            </div>
                            <div className="pt-4">
                                <button type="submit" className="w-full py-2.5 bg-[#ff6b4a] text-white rounded-lg font-medium hover:bg-[#e85332] transition-colors shadow-sm">
                                    Simpan Perubahan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    )
}

function Edit(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
    )
}
