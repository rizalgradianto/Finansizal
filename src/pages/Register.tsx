import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Coins, UserPlus } from 'lucide-react'
import { supabase } from '../lib/supabase'

export function Register() {
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)
    const navigate = useNavigate()

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)
        setSuccessMessage(null)

        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    avatar_url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='12' fill='%231d4ed8'/%3E%3Cpath d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z' fill='%23ffffff'/%3E%3C/svg%3E",
                }
            }
        })

        if (error) {
            setError(error.message)
        } else {
            setSuccessMessage("Pendaftaran berhasil! Silakan periksa email Anda untuk verifikasi, atau langsung masuk jika auto-confirm aktif.")
            setTimeout(() => navigate('/login'), 5000)
        }
        setLoading(false)
    }

    return (
        <div className="min-h-screen flex flex-col justify-center items-center bg-[#f0f2f5] p-4">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden p-8">
                <div className="flex justify-center mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-[#ff6b4a] rounded-xl flex items-center justify-center text-white shadow-md shadow-[#ff6b4a]/20">
                            <Coins className="w-7 h-7" />
                        </div>
                        <span className="text-3xl font-bold text-gray-900 tracking-tight">Finansizal</span>
                    </div>
                </div>

                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">Buat Akun Baru</h2>
                    <p className="text-sm text-gray-500 mt-2">Mulai kelola keuanganmu menjadi lebih baik</p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm text-center">
                        {error}
                    </div>
                )}
                {successMessage && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-100 text-green-700 rounded-xl text-sm text-center">
                        {successMessage}
                    </div>
                )}

                <form onSubmit={handleRegister} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Lengkap</label>
                        <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all"
                            placeholder="Rizal Gradianto"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all"
                            placeholder="nama@email.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Kata Sandi</label>
                        <input
                            type="password"
                            required
                            minLength={6}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all"
                            placeholder="Minimal 6 karakter"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#ff6b4a] text-white rounded-xl font-medium hover:bg-[#e85332] active:bg-[#d84020] transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed mt-2"
                    >
                        {loading ? 'Memproses...' : (
                            <>
                                <UserPlus className="w-5 h-5" />
                                Daftar Akun
                            </>
                        )}
                    </button>
                </form>

                <p className="mt-8 text-center text-sm text-gray-500">
                    Sudah punya akun?{' '}
                    <Link to="/login" className="font-semibold text-[#ff6b4a] hover:underline">
                        Masuk di sini
                    </Link>
                </p>
            </div>
        </div>
    )
}
