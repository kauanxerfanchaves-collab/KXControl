/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Plus, 
  Minus, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  LayoutDashboard,
  History,
  Target,
  Home, 
  Utensils, 
  Car, 
  Gamepad2, 
  Pill, 
  GraduationCap, 
  Coins, 
  Briefcase, 
  MoreHorizontal,
  ShoppingBag,
  Heart,
  Coffee,
  Plane,
  Music,
  Camera,
  Gift,
  Smartphone,
  X,
  Edit2,
  ChevronRight,
  AlertCircle,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area,
  BarChart,
  Bar
} from 'recharts';
import { format, subDays, isAfter, startOfMonth, endOfMonth, isWithinInterval, parseISO, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn, Transaction, TransactionType, CATEGORIES } from './types';
import { motion, AnimatePresence } from 'motion/react';

// Components
import { TransactionItem } from './components/TransactionItem';
import { BudgetItem } from './components/BudgetItem';
import { TransactionModal } from './components/TransactionModal';
import { NewCategoryModal } from './components/NewCategoryModal';
import { BudgetModal } from './components/BudgetModal';

const IconMap: Record<string, any> = {
  Home, Utensils, Car, Gamepad2, Pill, GraduationCap, Coins, Briefcase, MoreHorizontal,
  ShoppingBag, Heart, Coffee, Plane, Music, Camera, Gift, Smartphone
};

const IconList = [
  { id: 'Home', icon: Home, name: 'Casa' },
  { id: 'Utensils', icon: Utensils, name: 'Comida' },
  { id: 'Car', icon: Car, name: 'Transporte' },
  { id: 'Gamepad2', icon: Gamepad2, name: 'Lazer' },
  { id: 'Pill', icon: Pill, name: 'Saúde' },
  { id: 'GraduationCap', icon: GraduationCap, name: 'Educação' },
  { id: 'Coins', icon: Coins, name: 'Investimentos' },
  { id: 'Briefcase', icon: Briefcase, name: 'Trabalho' },
  { id: 'ShoppingBag', icon: ShoppingBag, name: 'Compras' },
  { id: 'Heart', icon: Heart, name: 'Saúde/Amor' },
  { id: 'Coffee', icon: Coffee, name: 'Café' },
  { id: 'Plane', icon: Plane, name: 'Viagem' },
  { id: 'Music', icon: Music, name: 'Música' },
  { id: 'Camera', icon: Camera, name: 'Foto' },
  { id: 'Gift', icon: Gift, name: 'Presente' },
  { id: 'Smartphone', icon: Smartphone, name: 'Tech' },
  { id: 'MoreHorizontal', icon: MoreHorizontal, name: 'Outros' },
];

type Tab = 'dashboard' | 'transactions' | 'budgets';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('kxcontrol_transactions');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [filterPeriod, setFilterPeriod] = useState<'7D' | '15D' | '30D' | 'MONTH' | 'YEAR'>('30D');
  const [activeChartFilter, setActiveChartFilter] = useState<'all' | 'income' | 'expense' | 'balance'>('all');
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [budgets, setBudgets] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('kxcontrol_budgets');
    if (saved) return JSON.parse(saved);
    
    const initialBudgets: Record<string, number> = {};
    Object.values(CATEGORIES).forEach(cat => {
      if (cat.limit) initialBudgets[cat.id] = cat.limit;
    });
    return initialBudgets;
  });
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isNewCategoryModalOpen, setIsNewCategoryModalOpen] = useState(false);
  const [customCategories, setCustomCategories] = useState<Record<string, any>>(() => {
    const saved = localStorage.getItem('kxcontrol_custom_categories');
    return saved ? JSON.parse(saved) : {};
  });

  const combinedCategories = useMemo(() => {
    return { ...CATEGORIES, ...customCategories };
  }, [customCategories]);

  const [editingBudget, setEditingBudget] = useState<{ id: string; name: string; limit: number; icon: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    localStorage.setItem('kxcontrol_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('kxcontrol_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('kxcontrol_custom_categories', JSON.stringify(customCategories));
  }, [customCategories]);

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    return transactions.filter(t => {
      const date = parseISO(t.date);
      const category = combinedCategories[t.category];
      const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            category?.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (!matchesSearch) return false;

      switch (filterPeriod) {
        case '7D': return isAfter(date, subDays(now, 7));
        case '15D': return isAfter(date, subDays(now, 15));
        case '30D': return isAfter(date, subDays(now, 30));
        case 'MONTH': return isWithinInterval(date, { start: startOfMonth(now), end: endOfMonth(now) });
        case 'YEAR': return date.getFullYear() === now.getFullYear();
        default: return true;
      }
    }).sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
  }, [transactions, filterPeriod, searchTerm, combinedCategories]);

  const stats = useMemo(() => {
    const income = filteredTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = filteredTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    return {
      income,
      expense,
      balance: income - expense
    };
  }, [filteredTransactions]);

  const chartData = useMemo(() => {
    const days = filterPeriod === '7D' ? 7 : filterPeriod === '15D' ? 15 : 30;
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayTransactions = transactions.filter(t => t.date === dateStr);
      
      const income = dayTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
      const expense = dayTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
      
      data.push({
        name: format(date, 'dd/MM'),
        income,
        expense,
        balance: income - expense,
      });
    }
    return data;
  }, [transactions, filterPeriod]);

  const donutData = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    filteredTransactions.filter(t => t.type === 'expense').forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });
    return Object.entries(categoryTotals).map(([id, value]) => ({
      name: combinedCategories[id]?.name || id,
      value,
      color: combinedCategories[id]?.color || '#6B7280'
    }));
  }, [filteredTransactions, combinedCategories]);

  const budgetProgress = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    filteredTransactions.filter(t => t.type === 'expense').forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    return (Object.values(combinedCategories) as any[])
      .filter(cat => budgets[cat.id] !== undefined)
      .map(cat => {
        const limit = budgets[cat.id];
        const spent = categoryTotals[cat.id] || 0;
        const percentage = (spent / (limit || 1)) * 100;
        return { ...cat, spent, percentage, limit };
      });
  }, [filteredTransactions, budgets, combinedCategories]);

  const expenseByCategoryData = useMemo(() => {
    const expenses = filteredTransactions.filter(t => t.type === 'expense');
    const totals: Record<string, number> = {};
    
    expenses.forEach(t => {
      const catName = combinedCategories[t.category]?.name || 'Outros';
      totals[catName] = (totals[catName] || 0) + t.amount;
    });

    return Object.entries(totals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredTransactions, combinedCategories]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

  const handleAddTransaction = useCallback((t: Omit<Transaction, 'id'>) => {
    if (editingTransaction) {
      setTransactions(prev => prev.map(item => 
        item.id === editingTransaction.id ? { ...t, id: editingTransaction.id } : item
      ));
      setEditingTransaction(null);
    } else {
      const newTransaction: Transaction = {
        ...t,
        id: Math.random().toString(36).substring(2, 9)
      };
      setTransactions(prev => [newTransaction, ...prev]);
    }
    setIsIncomeModalOpen(false);
    setIsExpenseModalOpen(false);
  }, [editingTransaction]);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, []);

  const startEditing = useCallback((t: Transaction) => {
    setEditingTransaction(t);
    if (t.type === 'income') setIsIncomeModalOpen(true);
    else setIsExpenseModalOpen(true);
  }, []);

  const startEditingBudget = useCallback((id: string, name: string, limit: number, icon: string) => {
    setEditingBudget({ id, name, limit, icon });
    setIsBudgetModalOpen(true);
  }, []);

  const handleUpdateBudget = useCallback((id: string, limit: number) => {
    setBudgets(prev => ({ ...prev, [id]: limit }));
    setIsBudgetModalOpen(false);
    setEditingBudget(null);
  }, []);

  const handleAddCategory = useCallback((name: string, icon: string, limit: number) => {
    const id = name.toLowerCase().replace(/\s+/g, '-');
    const newCat = { id, name, icon, color: '#94a3b8', limit };
    setCustomCategories(prev => ({ ...prev, [id]: newCat }));
    setBudgets(prev => ({ ...prev, [id]: limit }));
    setIsNewCategoryModalOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-background text-primary pb-24 md:pb-8">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-8">
            <h1 className="text-xl font-bold tracking-tight cursor-pointer" onClick={() => setActiveTab('dashboard')}>
              KX<span className="text-muted">Control</span>
            </h1>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              {[
                { id: 'dashboard', label: 'Início', icon: LayoutDashboard },
                { id: 'transactions', label: 'Extrato', icon: History },
                { id: 'budgets', label: 'Metas', icon: Target }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as Tab)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all",
                    activeTab === tab.id 
                      ? "text-primary bg-primary/5" 
                      : "text-muted hover:text-primary hover:bg-zinc-900"
                  )}
                >
                  <tab.icon size={14} />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex bg-zinc-900 p-1 rounded-xl border border-border">
              {(['7D', '15D', '30D', 'MONTH', 'YEAR'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setFilterPeriod(p)}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-xs font-semibold transition-all",
                    filterPeriod === p ? "bg-zinc-800 text-white shadow-sm" : "text-muted hover:text-white"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setIsIncomeModalOpen(true)} className="p-2 bg-income/10 text-income rounded-full hover:bg-income/20 transition-colors">
                <Plus size={20} />
              </button>
              <button onClick={() => setIsExpenseModalOpen(true)} className="p-2 bg-expense/10 text-expense rounded-full hover:bg-expense/20 transition-colors">
                <Minus size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <BalanceCard 
                  title="Saldo Total" 
                  value={stats.balance} 
                  income={stats.income} 
                  expense={stats.expense} 
                />
                <div className="grid grid-cols-1 gap-4">
                  <StatCard title="Entradas" value={stats.income} color="text-income" icon={<ArrowUpRight size={16} />} />
                  <StatCard title="Saídas" value={stats.expense} color="text-expense" icon={<ArrowDownRight size={16} />} />
                </div>
                <div className="glass rounded-3xl p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">Economia do Mês</h3>
                    <p className="text-2xl font-bold tracking-tight">
                      {stats.income > 0 ? Math.round((stats.balance / stats.income) * 100) : 0}%
                    </p>
                  </div>
                  <div className="h-2 bg-zinc-900 rounded-full overflow-hidden mt-4">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(0, Math.min(100, stats.income > 0 ? (stats.balance / stats.income) * 100 : 0))}%` }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>
                  <p className="text-[10px] text-muted mt-2 font-medium">Você poupou R$ {stats.balance.toLocaleString('pt-BR')} este mês</p>
                </div>
              </div>

              {/* Chart Section */}
              <div className="glass rounded-3xl p-6 h-[350px]">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-sm font-semibold text-muted uppercase tracking-wider">Evolução de Caixa</h3>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#fafafa" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#fafafa" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis dataKey="name" stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `R$${v}`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }}
                      itemStyle={{ color: '#fafafa', fontSize: '12px', fontWeight: '600' }}
                      labelStyle={{ color: '#a1a1aa', fontSize: '10px', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                    />
                    <Area type="monotone" dataKey="balance" stroke="#fafafa" fillOpacity={1} fill="url(#colorBalance)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <section className="space-y-4">
                  <h3 className="text-sm font-semibold text-muted uppercase tracking-wider">Coração Analítico</h3>
                  <div className="glass rounded-3xl p-6 h-[350px]">
                    {expenseByCategoryData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={expenseByCategoryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            animationBegin={0}
                            animationDuration={1500}
                            animationEasing="ease-out"
                          >
                            {expenseByCategoryData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }}
                            itemStyle={{ color: '#fafafa', fontSize: '13px', fontWeight: '700' }}
                            labelStyle={{ display: 'none' }}
                            formatter={(value: number, name: string) => [`R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, name]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-muted italic text-sm">
                        Nenhum gasto registrado.
                      </div>
                    )}
                  </div>
                  <button onClick={() => setActiveTab('transactions')} className="w-full py-3 text-sm text-muted hover:text-primary transition-colors flex items-center justify-center gap-2">
                    Ver extrato completo <ChevronRight size={14} />
                  </button>
                </section>

                <section className="space-y-4">
                  <h3 className="text-sm font-semibold text-muted uppercase tracking-wider">Progresso de Metas</h3>
                  <div className="glass rounded-3xl p-6 h-[350px] flex flex-col">
                    {budgetProgress.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart 
                          data={budgetProgress} 
                          layout="vertical" 
                          margin={{ left: 40, right: 30, top: 10, bottom: 10 }}
                          barGap={-20}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={true} vertical={false} />
                          <XAxis type="number" hide />
                          <YAxis 
                            dataKey="name" 
                            type="category" 
                            stroke="#a1a1aa" 
                            fontSize={11} 
                            fontWeight="bold"
                            tickLine={false} 
                            axisLine={false}
                            width={100}
                          />
                          <Tooltip 
                            cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }}
                            itemStyle={{ color: '#fafafa', fontSize: '13px', fontWeight: '700' }}
                            labelStyle={{ color: '#fafafa', fontWeight: '800', fontSize: '14px', marginBottom: '8px', borderBottom: '1px solid #27272a', paddingBottom: '4px' }}
                            formatter={(value: number, name: string) => {
                              if (name === 'spent') return [`R$ ${value.toLocaleString('pt-BR')}`, 'Gasto'];
                              if (name === 'limit') return [`R$ ${value.toLocaleString('pt-BR')}`, 'Limite'];
                              return [value, name];
                            }}
                          />
                          <Bar dataKey="limit" fill="#27272a" radius={[0, 10, 10, 0]} barSize={20} />
                          <Bar 
                            dataKey="spent" 
                            radius={[0, 10, 10, 0]} 
                            barSize={20}
                          >
                            {budgetProgress.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={entry.percentage > 100 ? '#f43f5e' : entry.percentage > 80 ? '#f59e0b' : '#fafafa'} 
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-muted italic text-sm">
                        Nenhuma meta ativa.
                      </div>
                    )}
                  </div>
                  <button onClick={() => setActiveTab('budgets')} className="w-full py-3 text-sm text-muted hover:text-primary transition-colors flex items-center justify-center gap-2">
                    Gerenciar metas <ChevronRight size={14} />
                  </button>
                </section>
              </div>
            </motion.div>
          )}

          {activeTab === 'transactions' && (
            <motion.div 
              key="transactions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                <h2 className="text-2xl font-bold">Extrato</h2>
                <div className="relative w-full md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
                  <input 
                    type="text" 
                    placeholder="Buscar transação..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full bg-zinc-900 border border-border rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
              </div>

              <div className="glass rounded-2xl overflow-hidden divide-y divide-border">
                {filteredTransactions.map(t => (
                  <TransactionItem 
                    key={t.id} 
                    transaction={t} 
                    categories={combinedCategories}
                    onDelete={deleteTransaction} 
                    onEdit={startEditing}
                    IconMap={IconMap}
                  />
                ))}
                {filteredTransactions.length === 0 && (
                  <div className="p-12 text-center text-muted italic">Nenhuma transação encontrada para este período.</div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'budgets' && (
            <motion.div 
              key="budgets"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Metas de Orçamento</h2>
                <button 
                  onClick={() => setIsNewCategoryModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-black rounded-xl text-sm font-bold hover:opacity-90 transition-all shadow-lg"
                >
                  <Plus size={16} /> Nova Categoria
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {budgetProgress.map(budget => (
                  <BudgetItem 
                  key={budget.id} 
                  budget={budget} 
                  showDetails 
                  onEdit={startEditingBudget}
                  IconMap={IconMap}
                />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/90 backdrop-blur-xl border-t border-white/5 px-4 pt-3 pb-8 flex justify-around items-center md:hidden shadow-2xl">
        <NavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard size={22} />} label="Início" />
        <NavButton active={activeTab === 'transactions'} onClick={() => setActiveTab('transactions')} icon={<History size={22} />} label="Extrato" />
        <NavButton active={activeTab === 'budgets'} onClick={() => setActiveTab('budgets')} icon={<Target size={22} />} label="Metas" />
      </nav>

      {/* Modals */}
      <AnimatePresence>
        {isIncomeModalOpen && (
          <TransactionModal 
            type="income" 
            categoriesMap={combinedCategories}
            initialData={editingTransaction}
            IconMap={IconMap}
            onClose={() => {
              setIsIncomeModalOpen(false);
              setEditingTransaction(null);
            }} 
            onSubmit={handleAddTransaction} 
          />
        )}
        {isExpenseModalOpen && (
          <TransactionModal 
            type="expense" 
            categoriesMap={combinedCategories}
            initialData={editingTransaction}
            IconMap={IconMap}
            onClose={() => {
              setIsExpenseModalOpen(false);
              setEditingTransaction(null);
            }} 
            onSubmit={handleAddTransaction} 
          />
        )}
        {isBudgetModalOpen && editingBudget && (
          <BudgetModal 
            initialData={editingBudget}
            IconMap={IconMap}
            onClose={() => {
              setIsBudgetModalOpen(false);
              setEditingBudget(null);
            }}
            onSubmit={handleUpdateBudget}
          />
        )}
        {isNewCategoryModalOpen && (
          <NewCategoryModal 
            onClose={() => setIsNewCategoryModalOpen(false)}
            onSubmit={handleAddCategory}
            IconList={IconList}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function BalanceCard({ title, value, income, expense }: { title: string; value: number; income: number; expense: number }) {
  return (
    <div className="glass rounded-3xl p-8 bg-gradient-to-br from-zinc-900 to-black border-white/5 relative overflow-hidden flex flex-col justify-between min-h-[200px]">
      <div className="absolute top-0 right-0 p-8 opacity-10">
        <Wallet size={120} />
      </div>
      <div className="relative z-10">
        <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-2">{title}</p>
        <h2 className="text-4xl font-bold tracking-tighter">
          R$ {value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </h2>
      </div>
      
      <div className="relative z-10 flex gap-6 mt-8">
        <div>
          <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1 opacity-60">Entradas</p>
          <p className="text-sm font-bold text-income flex items-center gap-1">
            <ArrowUpRight size={14} />
            R$ {income.toLocaleString('pt-BR')}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1 opacity-60">Saídas</p>
          <p className="text-sm font-bold text-expense flex items-center gap-1">
            <ArrowDownRight size={14} />
            R$ {expense.toLocaleString('pt-BR')}
          </p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, color, icon }: { title: string; value: number; color: string; icon: React.ReactNode }) {
  return (
    <div className="glass p-6 rounded-3xl flex justify-between items-center group hover:bg-zinc-900/50 transition-all">
      <div>
        <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">{title}</p>
        <h2 className={cn("text-xl font-bold tracking-tight", color)}>
          R$ {value.toLocaleString('pt-BR')}
        </h2>
      </div>
      <div className={cn("p-3 rounded-2xl bg-zinc-900 border border-border group-hover:scale-110 transition-transform", color)}>
        {icon}
      </div>
    </div>
  );
}

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "relative flex flex-col items-center gap-1 transition-all duration-300 px-2 py-1 min-w-[64px]",
        active ? "text-primary" : "text-muted hover:text-primary/70"
      )}
    >
      <div className={cn(
        "p-2 rounded-2xl transition-all duration-300 relative",
        active ? "bg-primary/10 scale-110" : "scale-100"
      )}>
        {icon}
        {active && (
          <motion.div 
            layoutId="nav-glow" 
            className="absolute inset-0 bg-primary/20 blur-xl rounded-full -z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        )}
      </div>
      <span className={cn(
        "text-[10px] font-bold uppercase tracking-widest transition-all duration-300",
        active ? "opacity-100 translate-y-0" : "opacity-60 translate-y-0.5"
      )}>
        {label}
      </span>
      {active && (
        <motion.div 
          layoutId="nav-indicator" 
          className="absolute -bottom-1 w-1 h-1 bg-primary rounded-full"
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}
    </button>
  );
};

export default App;