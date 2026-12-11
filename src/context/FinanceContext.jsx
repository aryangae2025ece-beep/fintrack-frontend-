import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';

const FinanceContext = createContext(null);

const initialFinance = {
    transactions: [],
    budgets: {
        Housing: 22000,
        Food: 10000,
        Transport: 5000,
        Entertainment: 4000,
        Health: 5000,
        Shopping: 6000,
    },
    preferences: { name: 'Aryanga E', currency: 'INR' },
};

export function FinanceProvider({ children }) {
    const [finance, setFinance] = useState(initialFinance);
    const [loading, setLoading] = useState(true);
    const [storageError, setStorageError] = useState('');

    useEffect(() => {
        let active = true;
        apiRequest('/finance')
            .then((data) => {
                if (active) setFinance(data);
            })
            .catch((error) => {
                if (active) setStorageError(error.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, []);

    const addTransaction = async (transaction) => {
        try {
            const saved = await apiRequest('/finance/transactions', {
                method: 'POST',
                body: JSON.stringify(transaction),
            });
            setFinance((current) => ({ ...current, transactions: [saved, ...current.transactions] }));
            setStorageError('');
            return true;
        } catch (error) {
            setStorageError(error.message);
            return false;
        }
    };

    const deleteTransaction = async (id) => {
        try {
            await apiRequest(`/finance/transactions/${encodeURIComponent(id)}`, { method: 'DELETE' });
            setFinance((current) => ({
                ...current,
                transactions: current.transactions.filter((transaction) => transaction.id !== id),
            }));
            setStorageError('');
            return true;
        } catch (error) {
            setStorageError(error.message);
            return false;
        }
    };

    const updateBudgets = async (budgets) => {
        try {
            const result = await apiRequest('/finance/budgets', {
                method: 'PUT',
                body: JSON.stringify({ budgets }),
            });
            setFinance((current) => ({ ...current, budgets: result.budgets }));
            setStorageError('');
            return true;
        } catch (error) {
            setStorageError(error.message);
            return false;
        }
    };

    const updatePreferences = async (preferences) => {
        try {
            const result = await apiRequest('/finance/preferences', {
                method: 'PATCH',
                body: JSON.stringify(preferences),
            });
            setFinance((current) => ({ ...current, preferences: result.preferences }));
            setStorageError('');
            return true;
        } catch (error) {
            setStorageError(error.message);
            return false;
        }
    };

    const resetData = async () => {
        try {
            const result = await apiRequest('/finance/reset', { method: 'DELETE' });
            setFinance(result);
            setStorageError('');
            return true;
        } catch (error) {
            setStorageError(error.message);
            return false;
        }
    };

    const value = useMemo(() => ({
        ...finance,
        loading,
        storageError,
        addTransaction,
        deleteTransaction,
        updateBudgets,
        updatePreferences,
        resetData,
    }), [finance, loading, storageError]);

    return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
    const context = useContext(FinanceContext);
    if (!context) throw new Error('useFinance must be used within a FinanceProvider.');
    return context;
}

export function formatCurrency(amount, currency = 'INR') {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
    }).format(amount || 0);
}
