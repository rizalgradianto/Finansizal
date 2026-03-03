import { useState, useMemo } from 'react'
import { Eye, EyeOff, TrendingUp, TrendingDown, Wallet } from 'lucide-react'
import { Card } from '../components/ui/Card'
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts'
import { useFinance } from '../context/FinanceContext'
import { format, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'

const formatIDR = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount)
}

const COLORS = ['#FF8042', '#00C49F', '#FFBB28', '#0088FE', '#8B5CF6', '#EC4899', '#14B8A6']

export function Dashboard() {
    const { transactions, installments } = useFinance()
    const [showAset, setShowAset] = useState(false)
    const [showPemasukan, setShowPemasukan] = useState(true)
    const [showPengeluaran, setShowPengeluaran] = useState(true)

    const totalAset = useMemo(() => {
        return transactions.reduce((acc, curr) => curr.type === 'income' ? acc + curr.amount : acc - curr.amount, 0)
    }, [transactions])

    // Compute metrics
    const { currentIncome, currentExpense } = useMemo(() => {
        const now = new Date()
        const currentMonth = now.getMonth()
        const currentYear = now.getFullYear()

        return transactions.reduce(
            (acc, curr) => {
                const date = parseISO(curr.date)
                if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
                    if (curr.type === 'income') acc.currentIncome += curr.amount
                    if (curr.type === 'spending') acc.currentExpense += curr.amount
                }
                return acc
            },
            { currentIncome: 0, currentExpense: 0 }
        )
    }, [transactions])

    // Compute trend data for past 6 months
    const trendData = useMemo(() => {
        const monthsData: { [key: string]: { income: number, expense: number, dateKey: string } } = {}
        const now = new Date()

        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
            const monthStr = format(d, 'MMM', { locale: id })
            monthsData[monthStr] = { income: 0, expense: 0, dateKey: monthStr }
        }

        transactions.forEach(t => {
            const d = parseISO(t.date)
            // Only aggregate if within the last 6 months window logically
            // We just use exact month match for simplicity of the UI trend map.
            const monthStr = format(d, 'MMM', { locale: id })
            if (monthsData[monthStr]) {
                if (t.type === 'income') monthsData[monthStr].income += t.amount
                if (t.type === 'spending') monthsData[monthStr].expense += t.amount
            }
        })

        return Object.values(monthsData)
    }, [transactions])

    // Compute category expenses
    const categoryData = useMemo(() => {
        const expenses = transactions.filter(t => t.type === 'spending')
        const grouped: { [key: string]: number } = {}
        expenses.forEach(t => {
            grouped[t.category] = (grouped[t.category] || 0) + t.amount
        })
        return Object.entries(grouped)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
    }, [transactions])

    const renderValue = (amount: number, isVisible: boolean) => {
        return isVisible ? formatIDR(amount) : 'Rp •••••••'
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard Overview</h2>
                    <p className="text-sm text-gray-500 mt-1">Halo Rizal, ini ringkasan keuanganmu.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="flex flex-col gap-4 relative isolate">
                    <button onClick={() => setShowAset(!showAset)} className="absolute top-4 right-4 z-10 text-gray-400 hover:text-gray-600 transition-colors">
                        {showAset ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                    </button>
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                                <Wallet className="w-6 h-6" />
                            </div>
                        </div>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500 mb-1">Total Aset Tabungan</p>
                        <div className="flex items-center gap-3">
                            <h3 className="text-2xl font-bold text-gray-900">{renderValue(totalAset, showAset)}</h3>
                            <span className="inline-flex items-center gap-1 text-sm font-medium text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                                <TrendingUp className="w-3 h-3" /> +2.5%
                            </span>
                        </div>
                    </div>
                </Card>

                <Card className="flex flex-col gap-4 relative isolate">
                    <button onClick={() => setShowPemasukan(!showPemasukan)} className="absolute top-4 right-4 z-10 text-gray-400 hover:text-gray-600 transition-colors">
                        {showPemasukan ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                    </button>
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                        </div>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500 mb-1">Total Pemasukkan (Bulan Ini)</p>
                        <h3 className="text-2xl font-bold text-gray-900">{renderValue(currentIncome, showPemasukan)}</h3>
                    </div>
                </Card>

                <Card className="flex flex-col gap-4 relative isolate">
                    <button onClick={() => setShowPengeluaran(!showPengeluaran)} className="absolute top-4 right-4 z-10 text-gray-400 hover:text-gray-600 transition-colors">
                        {showPengeluaran ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                    </button>
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-red-50 text-red-600 rounded-xl">
                                <TrendingDown className="w-6 h-6" />
                            </div>
                        </div>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500 mb-1">Total Pengeluaran (Bulan Ini)</p>
                        <h3 className="text-2xl font-bold text-gray-900">{renderValue(currentExpense, showPengeluaran)}</h3>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 flex flex-col h-[400px]">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Trend Bulanan</h3>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={trendData} margin={{ top: 0, right: 0, left: 10, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="dateKey" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} tickFormatter={(value) => `Rp${value / 1000000}M`} />
                                <RechartsTooltip
                                    cursor={{ fill: '#f9fafb' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    formatter={(value: number | undefined) => formatIDR(value || 0)}
                                />
                                <Bar dataKey="income" name="Pemasukkan" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                <Bar dataKey="expense" name="Pengeluaran" fill="#ff6b4a" radius={[4, 4, 0, 0]} maxBarSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="flex flex-col h-[400px]">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Pengeluaran per Kategori</h3>
                    <div className="flex-1 w-full min-h-0">
                        {categoryData.length === 0 ? (
                            <div className="flex h-full items-center justify-center text-sm text-gray-400">Belum ada pengeluaran</div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {categoryData.map((_entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        formatter={(value: number | undefined) => formatIDR(value || 0)}
                                    />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </Card>
            </div>

            <Card className="mb-8">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Ringkasan Cicilan Aktif</h3>
                <div className="space-y-6">
                    {installments.length === 0 ? (
                        <div className="text-sm text-gray-400 py-4">Belum ada cicilan aktif.</div>
                    ) : (installments.map((item, idx) => {
                        const progress = (item.paidMonths / item.tenor) * 100
                        const remaining = item.tenor - item.paidMonths

                        return (
                            <div key={idx} className="flex flex-col gap-2">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="font-semibold text-gray-900">{item.name}</span>
                                    <span className="text-gray-500 text-xs bg-gray-100 px-2 py-1 rounded-md">Jatuh Tempo: {item.nextDue}</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                                    <div className="bg-[#ff6b4a] h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                                </div>
                                <div className="flex justify-between items-center text-xs text-gray-500">
                                    <span>Sisa {remaining} dari {item.tenor} bulan</span>
                                    <span>{progress.toFixed(0)}% lunas</span>
                                </div>
                            </div>
                        )
                    }))}
                </div>
            </Card>
        </div>
    )
}
