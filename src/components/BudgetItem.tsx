/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Edit2, 
  AlertCircle 
} from 'lucide-react';
import { cn } from '../types';
import { motion } from 'motion/react';

interface BudgetItemProps {
  budget: {
    id: string;
    name: string;
    icon: string;
    spent: number;
    limit: number;
    percentage: number;
  };
  onEdit: (id: string, name: string, limit: number, icon: string) => void;
  IconMap: Record<string, any>;
}

export const BudgetItem: React.FC<BudgetItemProps> = ({ budget, onEdit, IconMap }) => {
  const Icon = IconMap[budget.icon] || IconMap['MoreHorizontal'];
  const isOver = budget.percentage > 100;
  const isNear = budget.percentage > 80 && !isOver;
  const remaining = budget.limit - budget.spent;

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="group p-5 glass rounded-3xl hover:bg-zinc-900/60 transition-all cursor-pointer border border-white/5 hover:border-white/10"
      onClick={() => onEdit(budget.id, budget.name, budget.limit, budget.icon)}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-inner",
            isOver ? "bg-expense/20 text-expense" : isNear ? "bg-amber-500/20 text-amber-500" : "bg-zinc-800/50 text-muted group-hover:bg-zinc-800"
          )}>
            <Icon size={22} />
          </div>
          <div>
            <h4 className="text-base font-bold tracking-tight text-white/90 group-hover:text-white transition-colors">{budget.name}</h4>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={cn(
                "text-[10px] uppercase tracking-widest font-black px-1.5 py-0.5 rounded-md",
                isOver ? "bg-expense/10 text-expense" : isNear ? "bg-amber-500/10 text-amber-500" : "bg-zinc-800 text-muted"
              )}>
                {isOver ? 'Excedido' : isNear ? 'Atenção' : 'No Limite'}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-2">
            {isOver && <AlertCircle size={14} className="text-expense animate-pulse" />}
            <span className={cn(
              "text-lg font-black tracking-tighter",
              isOver ? "text-expense" : isNear ? "text-amber-500" : "text-white"
            )}>
              {Math.round(budget.percentage)}%
            </span>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); onEdit(budget.id, budget.name, budget.limit, budget.icon); }}
            className="p-1.5 hover:bg-zinc-800 rounded-lg text-muted hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
          >
            <Edit2 size={14} />
          </button>
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="relative h-3 bg-zinc-900/80 rounded-full overflow-hidden shadow-inner">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(budget.percentage, 100)}%` }}
            className={cn(
              "h-full rounded-full transition-all duration-700 ease-out relative",
              isOver ? "bg-expense shadow-[0_0_12px_rgba(239,68,68,0.4)]" : 
              isNear ? "bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.4)]" : 
              "bg-primary shadow-[0_0_12px_rgba(255,255,255,0.2)]"
            )}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
          </motion.div>
        </div>

        <div className="flex justify-between items-end">
          <div className="space-y-0.5">
            <p className="text-[10px] uppercase tracking-widest font-bold text-muted">Gasto</p>
            <p className="text-sm font-bold text-white/80">
              R$ {budget.spent.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="text-right space-y-0.5">
            <p className="text-[10px] uppercase tracking-widest font-bold text-muted">
              {remaining >= 0 ? 'Restante' : 'Excedido em'}
            </p>
            <p className={cn(
              "text-sm font-bold",
              remaining >= 0 ? "text-muted" : "text-expense"
            )}>
              R$ {Math.abs(remaining).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
