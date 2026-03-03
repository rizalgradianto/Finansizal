import { useState, useMemo } from 'react'
import { Plus, Search, MoreVertical, Edit2, Trash2, ArrowUpRight, ArrowDownRight, X, ChevronDown } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { useFinance } from '../context/FinanceContext'
import type { Transaction } from '../context/FinanceContext'

const formatIDR = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount)
}

export function Transactions() {
    const { transactions, addTransaction, editTransaction, deleteTransaction, budgets, installments } = useFinance()

    const [search, setSearch] = useState('')
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [currentTx, setCurrentTx] = useState<Partial<Transaction>>({ type: 'spending' })
    const [openMenuId, setOpenMenuId] = useState<string | null>(null)

    const currentMonthStr = format(new Date(), 'yyyy-MM')
    const [selectedMonth, setSelectedMonth] = useState(currentMonthStr)
    const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'spending'>('all')
    const [expenseMode, setExpenseMode] = useState<'biasa' | 'cicilan'>('biasa')

    const saldoAwal = 0

    const filteredTransactions = useMemo(() => {
        return transactions.filter(t => {
            const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase())
            const matchesMonth = t.date.startsWith(selectedMonth)
            const matchesType = typeFilter === 'all' || t.type === typeFilter
            return matchesSearch && matchesMonth && matchesType
        }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    }, [transactions, search, selectedMonth, typeFilter])

    const monthTx = transactions.filter(t => t.date.startsWith(selectedMonth))
    const monthIncome = monthTx.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0)
    const monthExpense = monthTx.filter(t => t.type === 'spending').reduce((acc, curr) => acc + curr.amount, 0)

    // Balance up to the selected month's end to realistically represent "Total Saldo" at that point in time
    const monthBalance = saldoAwal + transactions
        .filter(t => t.date <= selectedMonth + '-31')
        .reduce((acc, curr) => curr.type === 'income' ? acc + curr.amount : acc - curr.amount, 0)

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault()
        if (currentTx.id) {
            editTransaction(currentTx as Transaction)
        } else {
            addTransaction(currentTx as Omit<Transaction, 'id'>)
        }
        setIsModalOpen(false)
        setCurrentTx({ type: 'spending' })
    }

    const handleDelete = (id: string) => {
        if (confirm('Yakin ingin menghapus transaksi ini?')) {
            deleteTransaction(id)
        }
        setOpenMenuId(null)
    }

    const openEdit = (tx: Transaction) => {
        setCurrentTx(tx)
        setIsModalOpen(true)
        setOpenMenuId(null)
    }

    const availableCategories = useMemo(() => {
        if (currentTx.type === 'income') {
            return ['Gaji', 'Sampingan', 'Investasi', 'Lainnya']
        } else {
            if (expenseMode === 'biasa') {
                return budgets.map(b => b.name)
            } else {
                return installments.map(i => i.name)
            }
        }
    }, [currentTx.type, expenseMode, budgets, installments])

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Transaksi</h2>
                    <p className="text-sm text-gray-500 mt-1">Kelola pemasukkan dan pengeluaran.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="px-3 py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 outline-none focus:ring-2 focus:ring-[#ff6b4a]"
                    />
                    <button
                        onClick={() => { setCurrentTx({ type: 'spending', date: new Date().toISOString().split('T')[0] }); setIsModalOpen(true) }}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-[#ff6b4a] text-white rounded-xl font-medium hover:bg-[#e85332] transition-colors shadow-sm shadow-[#ff6b4a]/20"
                    >
                        <Plus className="w-5 h-5" />
                        Tambah Transaksi
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="flex flex-col gap-2 bg-[#111827] text-white border-transparent">
                    <p className="text-sm font-medium text-gray-400">Total Saldo</p>
                    <h3 className="text-2xl font-bold text-white">{formatIDR(monthBalance)}</h3>
                </Card>
                <Card className="flex flex-col gap-2">
                    <p className="text-sm font-medium text-gray-500">Total Pemasukkan</p>
                    <h3 className="text-2xl font-bold text-green-600">{formatIDR(monthIncome)}</h3>
                </Card>
                <Card className="flex flex-col gap-2">
                    <p className="text-sm font-medium text-gray-500">Total Pengeluaran</p>
                    <h3 className="text-2xl font-bold text-red-600">{formatIDR(monthExpense)}</h3>
                </Card>
            </div>

            <Card className="flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Cari transaksi..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent bg-gray-50"
                        />
                    </div>
                    <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg self-start sm:self-auto">
                        <button onClick={() => setTypeFilter('all')} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${typeFilter === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Semua</button>
                        <button onClick={() => setTypeFilter('income')} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${typeFilter === 'income' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Pemasukkan</button>
                        <button onClick={() => setTypeFilter('spending')} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${typeFilter === 'spending' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Pengeluaran</button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="text-gray-500 font-medium border-b border-gray-100">
                            <tr>
                                <th className="pb-3 px-4 font-medium">Tanggal</th>
                                <th className="pb-3 px-4 font-medium">Nama Item</th>
                                <th className="pb-3 px-4 font-medium">Kategori</th>
                                <th className="pb-3 px-4 font-medium text-right">Amount</th>
                                <th className="pb-3 px-4 font-medium text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredTransactions.map(tx => (
                                <tr key={tx.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="py-4 px-4 text-gray-500">
                                        {format(new Date(tx.date), 'dd MMM yyyy', { locale: idLocale })}
                                    </td>
                                    <td className="py-4 px-4 font-medium text-gray-900">
                                        <div className="flex flex-col">
                                            <span>{tx.name}</span>
                                            <span className="text-xs text-gray-400 font-normal">{tx.note}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 text-gray-500">
                                        <span className="bg-gray-100 px-2.5 py-1 rounded-full text-xs font-medium">
                                            {tx.category}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-right">
                                        <span className={`inline-flex items-center gap-1 font-semibold ${tx.type === 'income' ? 'text-green-600' : 'text-gray-900'}`}>
                                            {tx.type === 'income' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4 text-red-500" />}
                                            {tx.type === 'income' ? '+' : '-'}{formatIDR(tx.amount)}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-center relative">
                                        <button
                                            onClick={() => setOpenMenuId(openMenuId === tx.id ? null : tx.id)}
                                            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                                        >
                                            <MoreVertical className="w-4 h-4" />
                                        </button>

                                        {openMenuId === tx.id && (
                                            <div className="absolute right-10 top-1/2 -translate-y-1/2 w-32 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-10">
                                                <button onClick={() => openEdit(tx)} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                                                    <Edit2 className="w-4 h-4" /> Edit
                                                </button>
                                                <button onClick={() => handleDelete(tx.id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                                                    <Trash2 className="w-4 h-4" /> Delete
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {filteredTransactions.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-gray-500">
                                        Tidak ada transaksi ditemukan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center p-5 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900">{currentTx.id ? 'Edit Transaksi' : 'Tambah Transaksi'}</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSave} className="p-5 space-y-4">
                            <div className="grid grid-cols-2 gap-3 p-1 bg-gray-100 rounded-lg">
                                <button
                                    type="button"
                                    onClick={() => setCurrentTx({ ...currentTx, type: 'spending' })}
                                    className={`py-2 text-sm font-medium rounded-md transition-all ${currentTx.type === 'spending' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    Pengeluaran (-)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setCurrentTx({ ...currentTx, type: 'income' })}
                                    className={`py-2 text-sm font-medium rounded-md transition-all ${currentTx.type === 'income' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    Pemasukan (+)
                                </button>
                            </div>

                            {currentTx.type === 'spending' && (
                                <div className="grid grid-cols-2 gap-3 p-1 bg-gray-50 rounded-lg border border-gray-100">
                                    <button
                                        type="button"
                                        onClick={() => setExpenseMode('biasa')}
                                        className={`py-1.5 text-xs font-medium rounded-md transition-all ${expenseMode === 'biasa' ? 'bg-white text-gray-900 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-700'}`}
                                    >
                                        Biasa
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setExpenseMode('cicilan')}
                                        className={`py-1.5 text-xs font-medium rounded-md transition-all ${expenseMode === 'cicilan' ? 'bg-white text-gray-900 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-700'}`}
                                    >
                                        Cicilan
                                    </button>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Item</label>
                                <input required value={currentTx.name || ''} onChange={e => setCurrentTx({ ...currentTx, name: e.target.value })} type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" placeholder="Contoh: Beli Bensin" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nominal (Rp)</label>
                                    <input required value={currentTx.amount || ''} onChange={e => setCurrentTx({ ...currentTx, amount: Number(e.target.value) })} type="number" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" placeholder="0" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
                                    <input required value={currentTx.date || ''} onChange={e => setCurrentTx({ ...currentTx, date: e.target.value })} type="date" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                                <div className="relative">
                                    <select
                                        required
                                        value={currentTx.category || ''}
                                        onChange={e => setCurrentTx({ ...currentTx, category: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all appearance-none bg-white"
                                    >
                                        <option value="" disabled>Pilih Kategori</option>
                                        {availableCategories.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Catatan</label>
                                <textarea value={currentTx.note || ''} onChange={e => setCurrentTx({ ...currentTx, note: e.target.value })} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all resize-none" placeholder="Opsional..."></textarea>
                            </div>

                            <div className="pt-2">
                                <button type="submit" className="w-full py-2.5 bg-[#ff6b4a] text-white rounded-lg font-medium hover:bg-[#e85332] transition-colors shadow-sm shadow-[#ff6b4a]/20">
                                    Simpan Transaksi
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
