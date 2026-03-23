/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Edit2, 
  X 
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn, Transaction, Category } from '../types';
import { motion } from 'motion/react';

interface TransactionItemProps {
  transaction: Transaction;
  categories: Record<string, Category>;
  onDelete: (id: string) => void;
  onEdit: (t: Transaction) => void;
  IconMap: Record<string, any>;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({ 
  transaction, 
  categories, 
  onDelete, 
  onEdit,
  IconMap
}) => {
  const category = categories[transaction.category];
  const Icon = IconMap[category?.icon || 'MoreHorizontal'] || IconMap['MoreHorizontal'];
  
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="group flex items-center justify-between p-4 hover:bg-zinc-900/50 transition-all cursor-pointer"
      onClick={() => onEdit(transaction)}
    >
      <div className="flex items-center gap-4">
        <div className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center",
          transaction.type === 'income' ? "bg-income/10 text-income" : "bg-expense/10 text-expense"
        )}>
          <Icon size={18} />
        </div>
        <div>
          <h4 className="text-sm font-bold tracking-tight">{transaction.title}</h4>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] uppercase tracking-widest font-bold text-muted">
              {category?.name || 'Outros'}
            </span>
            <span className="w-1 h-1 rounded-full bg-border" />
            <span className="text-[10px] uppercase tracking-widest font-bold text-muted">
              {format(parseISO(transaction.date), "dd 'de' MMM", { locale: ptBR })}
            </span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className={cn(
            "text-sm font-bold tracking-tight",
            transaction.type === 'income' ? "text-income" : "text-primary"
          )}>
            {transaction.type === 'income' ? '+' : '-'} R$ {transaction.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          {transaction.isRecurring && (
            <div className="text-[9px] uppercase tracking-widest font-bold text-muted mt-0.5">Recorrente</div>
          )}
        </div>
        
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={(e) => { e.stopPropagation(); onEdit(transaction); }}
            className="p-1.5 hover:bg-zinc-800 rounded-lg text-muted hover:text-primary transition-colors"
          >
            <Edit2 size={14} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(transaction.id); }}
            className="p-1.5 hover:bg-zinc-800 rounded-lg text-muted hover:text-expense transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
