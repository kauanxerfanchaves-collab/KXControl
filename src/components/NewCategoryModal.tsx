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

interface NewCategoryModalProps {
  onClose: () => void;
  onSubmit: (name: string, icon: string, limit: number) => void;
  IconList: { id: string; icon: any; name: string }[];
}

export function NewCategoryModal({ onClose, onSubmit, IconList }: NewCategoryModalProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('MoreHorizontal');
  const [limit, setLimit] = useState('');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="p-6 border-b border-border flex justify-between items-center">
          <h2 className="text-lg font-bold">Nova Categoria</h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-900 rounded-xl transition-colors">
            <X size={18} className="text-muted" />
          </button>
        </div>
        
        <form className="p-6 space-y-5" onSubmit={(e) => {
          e.preventDefault();
          onSubmit(name, icon, parseFloat(limit) || 0);
        }}>
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-muted ml-1">Nome da Categoria</label>
            <input 
              required
              type="text" 
              placeholder="Ex: Assinaturas, Pets, Presentes..."
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-zinc-900 border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-muted ml-1">Meta Mensal (Opcional)</label>
            <input 
              type="number" 
              placeholder="R$ 0,00"
              value={limit}
              onChange={e => setLimit(e.target.value)}
              className="w-full bg-zinc-900 border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-muted ml-1">Ícone</label>
            <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto p-1 scrollbar-thin scrollbar-thumb-zinc-800">
              {IconList.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIcon(item.id)}
                  className={cn(
                    "flex flex-col items-center gap-2 p-3 rounded-xl border transition-all",
                    icon === item.id 
                      ? "bg-primary/5 border-primary text-primary" 
                      : "bg-zinc-900 border-border text-muted hover:border-zinc-700"
                  )}
                >
                  <item.icon size={18} />
                </button>
              ))}
            </div>
          </div>
          
          <button 
            type="submit"
            className="w-full py-4 bg-primary text-black rounded-2xl font-bold text-sm shadow-lg hover:bg-zinc-200 transition-all active:scale-[0.98]"
          >
            Criar Categoria
          </button>
        </form>
      </motion.div>
    </div>
  );
}
