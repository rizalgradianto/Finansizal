import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

export type TransactionType = 'income' | 'spending'
export type SpendingType = 'biasa' | 'cicilan'

export interface Transaction {
    id: string
    name: string
    amount: number
    date: string
    type: TransactionType
    category: string
    note: string
    spending_type?: SpendingType
}

export interface Budget {
    id: string
    name: string
    limit: number
    spent: number
    icon: string
    color: string
}

export interface Installment {
    id: string
    name: string
    total: number
    tenor: number
    paidMonths: number
    nextDue: string
    amountPerMonth: number
}

interface FinanceContextType {
    transactions: Transaction[]
    addTransaction: (tx: Omit<Transaction, 'id'>) => Promise<void>
    editTransaction: (tx: Transaction) => Promise<void>
    deleteTransaction: (id: string) => Promise<void>

    budgets: Budget[]
    addBudget: (budget: Omit<Budget, 'id'>) => Promise<void>
    editBudget: (budget: Budget) => Promise<void>
    deleteBudget: (id: string) => Promise<void>

    installments: Installment[]
    addInstallment: (inst: Omit<Installment, 'id'>) => Promise<void>
    editInstallment: (inst: Installment) => Promise<void>
    deleteInstallment: (id: string) => Promise<void>

    isLoading: boolean
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined)

export function FinanceProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth()
    const [transactions, setTransactions] = useState<Transaction[]>([])
    const [budgets, setBudgets] = useState<Budget[]>([])
    const [installments, setInstallments] = useState<Installment[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const fetchData = async () => {
        if (!user) {
            setTransactions([])
            setBudgets([])
            setInstallments([])
            setIsLoading(false)
            return
        }

        setIsLoading(true)

        const [txRes, bRes, iRes] = await Promise.all([
            supabase.from('transactions').select('*').eq('user_id', user.id).order('date', { ascending: false }),
            supabase.from('budgets').select('*').eq('user_id', user.id).order('created_at', { ascending: true }),
            supabase.from('installments').select('*').eq('user_id', user.id).order('created_at', { ascending: true })
        ])

        if (txRes.data) {
            setTransactions(txRes.data.map(t => ({
                id: t.id,
                name: t.note || t.category_name, // fallback name if note empty
                amount: t.amount,
                date: t.date,
                type: t.type,
                category: t.category_name,
                note: t.note || '',
                spending_type: t.spending_type
            })))
        }

        if (bRes.data) {
            setBudgets(bRes.data.map(b => ({
                id: b.id,
                name: b.name,
                limit: b.limit_amount,
                spent: b.spent_amount,
                icon: b.icon || '💰',
                color: b.color || 'bg-blue-100 text-blue-600'
            })))
        }

        if (iRes.data) {
            setInstallments(iRes.data.map(i => ({
                id: i.id,
                name: i.name,
                total: i.total_amount,
                tenor: i.total_months,
                paidMonths: i.progress,
                nextDue: i.next_due,
                amountPerMonth: i.amount_per_month
            })))
        }

        setIsLoading(false)
    }

    useEffect(() => {
        fetchData()
    }, [user])

    // --- Transactions ---
    const addTransaction = async (tx: Omit<Transaction, 'id'>) => {
        if (!user) return
        const { data, error } = await supabase.from('transactions').insert({
            user_id: user.id,
            type: tx.type,
            amount: tx.amount,
            category_name: tx.category,
            date: tx.date,
            note: tx.note,
            spending_type: tx.spending_type
        }).select().single()

        if (data && !error) {
            setTransactions(prev => [{
                id: data.id, name: data.note || data.category_name, amount: data.amount, date: data.date,
                type: data.type, category: data.category_name, note: data.note || '', spending_type: data.spending_type
            }, ...prev])
        } else if (error) {
            console.error('Add transaction error:', error)
        }
    }

    const editTransaction = async (tx: Transaction) => {
        if (!user) return
        const { error } = await supabase.from('transactions').update({
            type: tx.type, amount: tx.amount, category_name: tx.category, date: tx.date, note: tx.note, spending_type: tx.spending_type
        }).eq('id', tx.id).eq('user_id', user.id)

        if (!error) {
            setTransactions(prev => prev.map(t => t.id === tx.id ? tx : t))
        } else {
            console.error('Edit transaction error:', error)
        }
    }

    const deleteTransaction = async (id: string) => {
        if (!user) return
        const { error } = await supabase.from('transactions').delete().eq('id', id).eq('user_id', user.id)
        if (!error) {
            setTransactions(prev => prev.filter(t => t.id !== id))
        }
    }

    // --- Budgets ---
    const addBudget = async (budget: Omit<Budget, 'id'>) => {
        if (!user) return

        const limit = budget.limit || 0
        const spent = budget.spent || 0

        const { data, error } = await supabase.from('budgets').insert({
            user_id: user.id,
            name: budget.name,
            limit_amount: limit,
            spent_amount: spent,
            icon: budget.icon || '💰',
            color: budget.color || 'bg-blue-100 text-blue-600'
        }).select().single()

        if (data && !error) {
            setBudgets(prev => [...prev, {
                id: data.id, name: data.name, limit: data.limit_amount, spent: data.spent_amount,
                icon: data.icon, color: data.color
            }])
        } else if (error) {
            console.error('Add budget error:', error)
            alert(`Gagal menambah budget: ${error.message}`)
        }
    }

    const editBudget = async (budget: Budget) => {
        if (!user) return

        const limit = budget.limit || 0
        const spent = budget.spent || 0

        const { error } = await supabase.from('budgets').update({
            name: budget.name, limit_amount: limit, spent_amount: spent,
            icon: budget.icon || '💰', color: budget.color || 'bg-blue-100 text-blue-600'
        }).eq('id', budget.id).eq('user_id', user.id)

        if (!error) {
            setBudgets(prev => prev.map(b => b.id === budget.id ? budget : b))
        } else {
            console.error('Edit budget error:', error)
            alert(`Gagal mengedit budget: ${error.message}`)
        }
    }

    const deleteBudget = async (id: string) => {
        if (!user) return
        const { error } = await supabase.from('budgets').delete().eq('id', id).eq('user_id', user.id)
        if (!error) {
            setBudgets(prev => prev.filter(b => b.id !== id))
        }
    }

    // --- Installments ---
    const addInstallment = async (inst: Omit<Installment, 'id'>) => {
        if (!user) return

        const total = inst.total || 0
        const amountPerMonth = inst.amountPerMonth || 0
        const tenor = inst.tenor || 0
        const paidMonths = inst.paidMonths || 0
        const remainingMonths = Math.max(0, tenor - paidMonths)

        const { data, error } = await supabase.from('installments').insert({
            user_id: user.id,
            name: inst.name,
            total_amount: total,
            amount_per_month: amountPerMonth,
            total_months: tenor,
            remaining_months: remainingMonths,
            next_due: inst.nextDue || '',
            progress: paidMonths
        }).select().single()

        if (data && !error) {
            setInstallments(prev => [...prev, {
                id: data.id, name: data.name, total: data.total_amount, tenor: data.total_months,
                paidMonths: data.progress, nextDue: data.next_due, amountPerMonth: data.amount_per_month
            }])
        } else if (error) {
            console.error('Add installment error:', error)
            alert(`Gagal menambah cicilan: ${error.message}`)
        }
    }

    const editInstallment = async (inst: Installment) => {
        if (!user) return

        const total = inst.total || 0
        const amountPerMonth = inst.amountPerMonth || 0
        const tenor = inst.tenor || 0
        const paidMonths = inst.paidMonths || 0
        const remainingMonths = Math.max(0, tenor - paidMonths)

        const { error } = await supabase.from('installments').update({
            name: inst.name, total_amount: total, amount_per_month: amountPerMonth,
            total_months: tenor, remaining_months: remainingMonths,
            next_due: inst.nextDue || '', progress: paidMonths
        }).eq('id', inst.id).eq('user_id', user.id)

        if (!error) {
            setInstallments(prev => prev.map(i => i.id === inst.id ? inst : i))
        } else {
            console.error('Edit installment error:', error)
            alert(`Gagal mengedit cicilan: ${error.message}`)
        }
    }

    const deleteInstallment = async (id: string) => {
        if (!user) return
        const { error } = await supabase.from('installments').delete().eq('id', id).eq('user_id', user.id)
        if (!error) {
            setInstallments(prev => prev.filter(i => i.id !== id))
        }
    }

    return (
        <FinanceContext.Provider value={{
            transactions, addTransaction, editTransaction, deleteTransaction,
            budgets, addBudget, editBudget, deleteBudget,
            installments, addInstallment, editInstallment, deleteInstallment,
            isLoading
        }}>
            {children}
        </FinanceContext.Provider>
    )
}

export function useFinance() {
    const context = useContext(FinanceContext)
    if (context === undefined) {
        throw new Error('useFinance must be used within a FinanceProvider')
    }
    return context
}
