import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Coins, LogIn } from 'lucide-react'
import { supabase } from '../lib/supabase'

export function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const navigate = useNavigate()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) {
            setError(error.message)
            setLoading(false)
        } else {
            navigate('/')
        }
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
                    <h2 className="text-2xl font-bold text-gray-900">Masuk ke Akun</h2>
                    <p className="text-sm text-gray-500 mt-2">Masuk untuk mengelola keuanganmu</p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-5">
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
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#ff6b4a] text-white rounded-xl font-medium hover:bg-[#e85332] active:bg-[#d84020] transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed mt-2"
                    >
                        {loading ? 'Memproses...' : (
                            <>
                                <LogIn className="w-5 h-5" />
                                Masuk
                            </>
                        )}
                    </button>
                </form>

                <p className="mt-8 text-center text-sm text-gray-500">
                    Belum punya akun?{' '}
                    <Link to="/register" className="font-semibold text-[#ff6b4a] hover:underline">
                        Daftar sekarang
                    </Link>
                </p>
            </div>
        </div>
    )
}
