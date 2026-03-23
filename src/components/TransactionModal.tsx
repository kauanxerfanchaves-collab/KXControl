/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Minus, 
  X, 
  AlertCircle 
} from 'lucide-react';
import { cn, Transaction, TransactionType, Category } from '../types';
import { motion } from 'motion/react';

interface TransactionModalProps {
  type: TransactionType;
  onClose: () => void;
  onSubmit: (t: Omit<Transaction, 'id'>) => void;
  categoriesMap: Record<string, Category>;
  initialData?: Transaction | null;
  IconMap: Record<string, any>;
}

export function TransactionModal({ 
  type, 
  onClose, 
  onSubmit, 
  categoriesMap, 
  initialData,
  IconMap
}: TransactionModalProps) {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    amount: initialData?.amount.toString() || '',
    date: initialData?.date || new Date().toISOString().split('T')[0],
    category: initialData?.category || (type === 'income' ? 'salary' : 'food'),
    isRecurring: initialData?.isRecurring || false
  });

  const categories = Object.values(categoriesMap).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="p-6 border-b border-border flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center",
              type === 'income' ? "bg-income/10 text-income" : "bg-expense/10 text-expense"
            )}>
              {type === 'income' ? <Plus size={20} /> : <Minus size={20} />}
            </div>
            <h2 className="text-lg font-bold">{initialData ? 'Editar' : 'Nova'} {type === 'income' ? 'Entrada' : 'Saída'}</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-900 rounded-xl transition-colors">
            <X size={18} className="text-muted" />
          </button>
        </div>
        
        <form className="p-6 space-y-5" onSubmit={(e) => {
          e.preventDefault();
          onSubmit({
            ...formData,
            amount: parseFloat(formData.amount),
            type
          });
        }}>
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-muted ml-1">Descrição</label>
            <input 
              required
              type="text" 
              placeholder="Ex: Salário, Aluguel, Mercado..."
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-zinc-900 border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-bold text-muted ml-1">Valor (R$)</label>
              <input 
                required
                type="number" 
                step="0.01"
                placeholder="0,00"
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: e.target.value })}
                className="w-full bg-zinc-900 border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-bold text-muted ml-1">Data</label>
              <input 
                required
                type="date" 
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                className="w-full bg-zinc-900 border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-muted ml-1">Categoria</label>
            <div className="grid grid-cols-3 gap-2">
              {categories.map(cat => {
                const Icon = IconMap[cat.icon] || IconMap['MoreHorizontal'];
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, category: cat.id })}
                    className={cn(
                      "flex flex-col items-center gap-2 p-3 rounded-xl border transition-all",
                      formData.category === cat.id 
                        ? "bg-primary/5 border-primary text-primary" 
                        : "bg-zinc-900 border-border text-muted hover:border-zinc-700"
                    )}
                  >
                    <Icon size={16} />
                    <span className="text-[10px] font-bold truncate w-full text-center">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-zinc-900/50 rounded-2xl border border-border">
            <input 
              type="checkbox" 
              id="recurring"
              checked={formData.isRecurring}
              onChange={e => setFormData({ ...formData, isRecurring: e.target.checked })}
              className="w-4 h-4 rounded border-border bg-zinc-900 text-primary focus:ring-0"
            />
            <label htmlFor="recurring" className="text-xs font-bold text-muted cursor-pointer">Esta é uma movimentação recorrente</label>
          </div>
          
          <button 
            type="submit"
            className={cn(
              "w-full py-4 rounded-2xl font-bold text-sm shadow-lg transition-all active:scale-[0.98]",
              type === 'income' ? "bg-income text-white hover:bg-emerald-600" : "bg-primary text-black hover:bg-zinc-200"
            )}
          >
            {initialData ? 'Salvar Alterações' : `Adicionar ${type === 'income' ? 'Entrada' : 'Saída'}`}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
