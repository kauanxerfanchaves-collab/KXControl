/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  X 
} from 'lucide-react';
import { cn } from '../types';
import { motion } from 'motion/react';

interface BudgetModalProps {
  onClose: () => void;
  onSubmit: (id: string, limit: number) => void;
  initialData: { id: string; name: string; limit: number; icon: string };
  IconMap: Record<string, any>;
}

export function BudgetModal({ onClose, onSubmit, initialData, IconMap }: BudgetModalProps) {
  const [limit, setLimit] = useState(initialData.limit.toString());
  const Icon = IconMap[initialData.icon] || IconMap['MoreHorizontal'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="p-6 border-b border-border flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center text-muted">
              <Icon size={18} />
            </div>
            <h2 className="text-lg font-bold">Meta: {initialData.name}</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-900 rounded-xl transition-colors">
            <X size={18} className="text-muted" />
          </button>
        </div>
        
        <form className="p-6 space-y-5" onSubmit={(e) => {
          e.preventDefault();
          onSubmit(initialData.id, parseFloat(limit));
        }}>
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-muted ml-1">Limite Mensal (R$)</label>
            <input 
              required
              autoFocus
              type="number" 
              step="0.01"
              placeholder="0,00"
              value={limit}
              onChange={e => setLimit(e.target.value)}
              className="w-full bg-zinc-900 border border-border rounded-xl px-4 py-4 text-2xl font-bold focus:outline-none focus:border-primary transition-colors text-center"
            />
          </div>
          
          <div className="flex gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-4 bg-zinc-900 text-muted rounded-2xl font-bold text-sm hover:bg-zinc-800 transition-all"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="flex-2 py-4 bg-primary text-black rounded-2xl font-bold text-sm shadow-lg hover:bg-zinc-200 transition-all active:scale-[0.98]"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
