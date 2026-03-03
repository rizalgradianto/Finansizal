import { useState } from 'react'
import { Plus, Wallet, AlertCircle, PieChart, MoreVertical, Edit2, Trash2, X } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { useFinance } from '../context/FinanceContext'
import type { Budget, Installment } from '../context/FinanceContext'

const formatIDR = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount)
}

export function Categories() {
    const { budgets, addBudget, editBudget, deleteBudget, installments, addInstallment, editInstallment, deleteInstallment } = useFinance()

    const [openMenuId, setOpenMenuId] = useState<string | null>(null)

    // Budget Modal State
    const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false)
    const [currentBudget, setCurrentBudget] = useState<Partial<Budget>>({ color: 'bg-orange-100 text-orange-600', icon: '🍔', spent: 0 })

    // Installment Modal State
    const [isInstModalOpen, setIsInstModalOpen] = useState(false)
    const [currentInst, setCurrentInst] = useState<Partial<Installment>>({ paidMonths: 0 })

    const handleSaveBudget = (e: React.FormEvent) => {
        e.preventDefault()
        if (currentBudget.id) {
            editBudget(currentBudget as Budget)
        } else {
            addBudget(currentBudget as Omit<Budget, 'id'>)
        }
        setIsBudgetModalOpen(false)
    }

    const handleDeleteBudget = (id: string) => {
        if (confirm('Yakin ingin menghapus budget ini?')) {
            deleteBudget(id)
        }
        setOpenMenuId(null)
    }

    const handleSaveInst = (e: React.FormEvent) => {
        e.preventDefault()
        if (currentInst.id) {
            editInstallment(currentInst as Installment)
        } else {
            addInstallment(currentInst as Omit<Installment, 'id'>)
        }
        setIsInstModalOpen(false)
    }

    const handleDeleteInst = (id: string) => {
        if (confirm('Yakin ingin menghapus cicilan ini?')) {
            deleteInstallment(id)
        }
        setOpenMenuId(null)
    }

    return (
        <div className="space-y-8 pb-10">
            <div>
                <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Kategori & Budget</h2>
                <p className="text-sm text-gray-500 mt-1">Pantau batas pengeluaran dan cicilan aktifmu.</p>
            </div>

            {/* BUDGET SECTION */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <PieChart className="w-5 h-5 text-[#ff6b4a]" />
                        <h3 className="text-lg font-bold text-gray-900">Budget Bulanan</h3>
                    </div>
                    <button
                        onClick={() => { setCurrentBudget({ color: 'bg-orange-100 text-orange-600', icon: '🍔', spent: 0 }); setIsBudgetModalOpen(true) }}
                        className="flex items-center gap-2 text-sm font-medium text-[#ff6b4a] hover:text-[#e85332] transition-colors"
                    >
                        <Plus className="w-4 h-4" /> Tambah Budget
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {budgets.map(budget => {
                        const percentage = (budget.spent / budget.limit) * 100
                        let statusColor = 'bg-[#10b981]' // Green
                        let bgProgress = 'bg-green-100'
                        let textColor = 'text-gray-500'

                        if (percentage > 100) {
                            statusColor = 'bg-red-500'
                            bgProgress = 'bg-red-100'
                            textColor = 'text-red-600 font-medium'
                        } else if (percentage >= 80) {
                            statusColor = 'bg-yellow-500'
                            bgProgress = 'bg-yellow-100'
                            textColor = 'text-yellow-600 font-medium'
                        }

                        return (
                            <Card key={budget.id} className="flex flex-col gap-4 relative">
                                <div className="absolute top-4 right-4 z-10 lg:right-4">
                                    <button
                                        onClick={() => setOpenMenuId(openMenuId === budget.id ? null : budget.id)}
                                        className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                                    >
                                        <MoreVertical className="w-5 h-5" />
                                    </button>
                                    {openMenuId === budget.id && (
                                        <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-20">
                                            <button onClick={() => { setCurrentBudget(budget); setIsBudgetModalOpen(true); setOpenMenuId(null) }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                                                <Edit2 className="w-4 h-4" /> Edit
                                            </button>
                                            <button onClick={() => handleDeleteBudget(budget.id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                                                <Trash2 className="w-4 h-4" /> Delete
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-between items-start pr-8">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className={twMerge(clsx("w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0", !budget.color.startsWith('#') && budget.color))}
                                            style={budget.color.startsWith('#') ? { backgroundColor: `${budget.color}20`, color: budget.color } : undefined}
                                        >
                                            {budget.icon}
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-gray-900 leading-tight">{budget.name}</h4>
                                            <p className="text-xs text-gray-500 mt-0.5">Limit: {formatIDR(budget.limit)}</p>
                                        </div>
                                    </div>
                                    {percentage >= 80 && (
                                        <AlertCircle className={twMerge(clsx("w-5 h-5 shrink-0", percentage > 100 ? "text-red-500" : "text-yellow-500"))} />
                                    )}
                                </div>

                                <div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-gray-900 font-medium">{formatIDR(budget.spent)}</span>
                                        <span className={textColor}>{percentage.toFixed(0)}%</span>
                                    </div>
                                    <div className={twMerge(clsx("w-full h-2.5 rounded-full overflow-hidden", bgProgress))}>
                                        <div
                                            className={twMerge(clsx("h-full rounded-full transition-all duration-500", statusColor))}
                                            style={{ width: `${Math.min(percentage, 100)}%` }}
                                        />
                                    </div>
                                    {percentage > 100 && (
                                        <p className="text-xs text-red-500 mt-2">Melebihi budget sebesar {formatIDR(budget.spent - budget.limit)}</p>
                                    )}
                                    {percentage >= 80 && percentage <= 100 && (
                                        <p className="text-xs text-yellow-600 mt-2">Hampir mencapai limit!</p>
                                    )}
                                </div>
                            </Card>
                        )
                    })}
                </div>
            </section>

            {/* INSTALLMENT SECTION */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Wallet className="w-5 h-5 text-[#ff6b4a]" />
                        <h3 className="text-lg font-bold text-gray-900">Cicilan Aktif</h3>
                    </div>
                    <button
                        onClick={() => { setCurrentInst({ paidMonths: 0 }); setIsInstModalOpen(true) }}
                        className="flex items-center gap-2 text-sm font-medium text-[#ff6b4a] hover:text-[#e85332] transition-colors"
                    >
                        <Plus className="w-4 h-4" /> Tambah Cicilan
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {installments.map(item => {
                        const remainingMonths = item.tenor - item.paidMonths
                        const progress = (item.paidMonths / item.tenor) * 100
                        const remainingDebt = remainingMonths * item.amountPerMonth

                        return (
                            <Card key={item.id} className="flex flex-col gap-4 relative">
                                <div className="absolute top-4 right-4 z-10 lg:right-4">
                                    <button
                                        onClick={() => setOpenMenuId(openMenuId === item.id ? null : item.id)}
                                        className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                                    >
                                        <MoreVertical className="w-5 h-5" />
                                    </button>
                                    {openMenuId === item.id && (
                                        <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-20">
                                            <button onClick={() => { setCurrentInst(item); setIsInstModalOpen(true); setOpenMenuId(null) }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                                                <Edit2 className="w-4 h-4" /> Edit
                                            </button>
                                            <button onClick={() => handleDeleteInst(item.id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                                                <Trash2 className="w-4 h-4" /> Delete
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-between items-start border-b border-gray-100 pb-4 pr-8">
                                    <div>
                                        <h4 className="font-bold text-gray-900 text-lg">{item.name}</h4>
                                        <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md mt-1 inline-block">
                                            Jatuh Tempo: {item.nextDue}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-gray-500">Sisa Utang</p>
                                        <p className="font-bold text-[#ff6b4a] text-lg">{formatIDR(remainingDebt)}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2 text-center text-sm mb-2">
                                    <div className="bg-gray-50 rounded-lg p-2">
                                        <p className="text-xs text-gray-500 mb-1">Total Tenor</p>
                                        <p className="font-semibold text-gray-900">{item.tenor} bln</p>
                                    </div>
                                    <div className="bg-blue-50/50 rounded-lg p-2">
                                        <p className="text-xs text-blue-600/70 mb-1">Sudah Bayar</p>
                                        <p className="font-semibold text-blue-700">{item.paidMonths} bln</p>
                                    </div>
                                    <div className="bg-orange-50/50 rounded-lg p-2">
                                        <p className="text-xs text-[#ff6b4a]/70 mb-1">Sisa</p>
                                        <p className="font-semibold text-[#ff6b4a]">{remainingMonths} bln</p>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                                        <span>Progress Pembayaran</span>
                                        <span className="font-medium text-gray-900">{progress.toFixed(0)}%</span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                                        <div
                                            className="bg-[#10b981] h-full rounded-full transition-all duration-500"
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                    <p className="text-xs text-gray-400 mt-2 text-center">
                                        Cicilan per bulan: <span className="font-medium text-gray-600">{formatIDR(item.amountPerMonth)}</span>
                                    </p>
                                </div>
                            </Card>
                        )
                    })}
                </div>
            </section>

            {/* Budget Modal */}
            {isBudgetModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center p-5 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900">{currentBudget.id ? 'Edit Budget' : 'Tambah Budget'}</h3>
                            <button onClick={() => setIsBudgetModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveBudget} className="p-5 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kategori</label>
                                <input required value={currentBudget.name || ''} onChange={e => setCurrentBudget({ ...currentBudget, name: e.target.value })} type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" placeholder="Contoh: Belanja Online" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Limit Budget (Rp)</label>
                                <input required value={currentBudget.limit || ''} onChange={e => setCurrentBudget({ ...currentBudget, limit: Number(e.target.value) })} type="number" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" placeholder="1000000" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Sudah Terpakai (Bulan Ini) Rp {currentBudget.spent === 0 && "(Opsional)"}</label>
                                <input value={currentBudget.spent || 0} onChange={e => setCurrentBudget({ ...currentBudget, spent: Number(e.target.value) })} type="number" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" placeholder="0" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Ikon (Emoji)</label>
                                    <input required value={currentBudget.icon || ''} onChange={e => setCurrentBudget({ ...currentBudget, icon: e.target.value })} type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" placeholder="🛒" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Warna</label>
                                    <div className="flex items-center gap-3 mt-2">
                                        <input
                                            type="color"
                                            value={currentBudget.color?.startsWith('#') ? currentBudget.color : '#ff6b4a'}
                                            onChange={e => setCurrentBudget({ ...currentBudget, color: e.target.value })}
                                            className="w-10 h-10 p-0 border-0 rounded cursor-pointer shrink-0"
                                        />
                                        <div className="text-sm text-gray-600 py-1.5 px-3 bg-gray-50 border border-gray-200 rounded-lg flex-1">
                                            {currentBudget.color?.startsWith('#') ? currentBudget.color.toUpperCase() : 'Custom'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="pt-2">
                                <button type="submit" className="w-full py-2.5 bg-[#ff6b4a] text-white rounded-lg font-medium hover:bg-[#e85332] transition-colors shadow-sm shadow-[#ff6b4a]/20">
                                    Simpan Budget
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Installment Modal */}
            {isInstModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 mt-10">
                        <div className="flex justify-between items-center p-5 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900">{currentInst.id ? 'Edit Cicilan' : 'Tambah Cicilan'}</h3>
                            <button onClick={() => setIsInstModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="max-h-[80vh] overflow-y-auto">
                            <form onSubmit={handleSaveInst} className="p-5 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Cicilan</label>
                                    <input required value={currentInst.name || ''} onChange={e => setCurrentInst({ ...currentInst, name: e.target.value })} type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" placeholder="Contoh: KPR Rumah" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Total Harga/Utang Asli (Rp)</label>
                                    <input required value={currentInst.total || ''} onChange={e => setCurrentInst({ ...currentInst, total: Number(e.target.value) })} type="number" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" placeholder="0" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Total Tenor (Bulan)</label>
                                        <input required value={currentInst.tenor || ''} onChange={e => setCurrentInst({ ...currentInst, tenor: Number(e.target.value) })} type="number" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" placeholder="12" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Cicilan per bulan (Rp)</label>
                                        <input required value={currentInst.amountPerMonth || ''} onChange={e => setCurrentInst({ ...currentInst, amountPerMonth: Number(e.target.value) })} type="number" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" placeholder="0" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Sudah Bayar (Bulan)</label>
                                        <input required value={currentInst.paidMonths || 0} onChange={e => setCurrentInst({ ...currentInst, paidMonths: Number(e.target.value) })} type="number" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" placeholder="0" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Jatuh Tempo Mendatang</label>
                                        <input required value={currentInst.nextDue || ''} onChange={e => setCurrentInst({ ...currentInst, nextDue: e.target.value })} type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#ff6b4a] focus:border-transparent outline-none transition-all" placeholder="Contoh: 15 Nov 2026" />
                                    </div>
                                </div>
                                <div className="pt-2">
                                    <button type="submit" className="w-full py-2.5 bg-[#ff6b4a] text-white rounded-lg font-medium hover:bg-[#e85332] transition-colors shadow-sm shadow-[#ff6b4a]/20">
                                        Simpan Cicilan
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
