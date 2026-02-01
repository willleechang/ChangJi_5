
import React, { useState, useRef, useEffect } from 'react';
import { X, Plus, Trash2, Camera, Loader2, Save } from 'lucide-react';
import { Transaction, TransactionType } from '../types';

interface TransactionFormProps {
  onAdd: (transaction: Omit<Transaction, 'id' | 'accountId'>) => void;
  onUpdate?: (id: string, transaction: Omit<Transaction, 'id' | 'accountId'>) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
  initialData?: Transaction;
}

const CATEGORIES = ['餐饮', '购物', '交通', '娱乐', '居住', '医疗', '教育', '人情', '其它'];

const TransactionForm: React.FC<TransactionFormProps> = ({ onAdd, onUpdate, onDelete, onClose, initialData }) => {
  const [type, setType] = useState<TransactionType>(initialData?.type || TransactionType.EXPENSE);
  const [amount, setAmount] = useState(initialData?.amount.toString() || '');
  const [category, setCategory] = useState(initialData?.category || '餐饮');
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState(initialData?.note || '');
  const [photo, setPhoto] = useState<string | null>(initialData?.photo || null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessing(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const scaleSize = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scaleSize;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          setPhoto(compressedBase64);
          setIsProcessing(false);
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || isProcessing) return;
    
    const data = {
      amount: Number(amount),
      category,
      date,
      note,
      type,
      photo: photo || undefined
    };

    if (initialData && onUpdate) {
      onUpdate(initialData.id, data);
    } else {
      onAdd(data);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center p-0 animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-white/60 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative w-full max-w-lg bg-white rounded-t-[40px] sm:rounded-[40px] p-6 pb-10 shadow-[0_20px_60px_-15px_rgba(255,138,0,0.1)] border border-orange-50/50 animate-in slide-in-from-bottom duration-300 max-h-[90vh] overflow-y-auto no-scrollbar">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-orange-50 rounded-full text-orange-300 hover:text-orange-500 transition-colors">
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-1.5 bg-orange-100/50 rounded-full mb-4 sm:hidden" />
          <h2 className="text-xl font-black text-gray-800">{initialData ? '修改记录' : '记一笔'}</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex bg-orange-50/50 p-1 rounded-2xl border border-orange-100/20">
            <button
              type="button"
              onClick={() => setType(TransactionType.EXPENSE)}
              className={`flex-1 py-2.5 text-xs font-black rounded-xl transition-all ${type === TransactionType.EXPENSE ? 'bg-white text-[#FF6B6B] shadow-sm' : 'text-orange-200'}`}
            >
              支出
            </button>
            <button
              type="button"
              onClick={() => setType(TransactionType.INCOME)}
              className={`flex-1 py-2.5 text-xs font-black rounded-xl transition-all ${type === TransactionType.INCOME ? 'bg-white text-[#4ECDC4] shadow-sm' : 'text-orange-200'}`}
            >
              收入
            </button>
          </div>

          <div className="relative">
            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-orange-200">¥</span>
            <input
              autoFocus
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full pl-12 pr-6 py-5 bg-orange-50/20 rounded-[28px] border border-orange-100/20 outline-none text-3xl font-black text-gray-800 placeholder:text-orange-100 focus:ring-4 focus:ring-orange-500/5 transition-all"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-orange-300 uppercase ml-3 tracking-widest">分类</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-3.5 bg-orange-50/20 rounded-2xl border border-orange-100/20 font-bold text-gray-700 text-sm outline-none focus:ring-4 focus:ring-orange-500/5 appearance-none"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-orange-300 uppercase ml-3 tracking-widest">日期</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-3.5 bg-orange-50/20 rounded-2xl border border-orange-100/20 font-bold text-gray-700 text-sm outline-none focus:ring-4 focus:ring-orange-500/5"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-orange-300 uppercase ml-3 tracking-widest">凭证照片</label>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            
            {!photo ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
                className="w-full h-20 border-2 border-dashed border-orange-100 rounded-[24px] flex flex-col items-center justify-center gap-1.5 text-orange-200 hover:bg-orange-50/50 hover:border-orange-200 transition-all group"
              >
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Camera className="w-5 h-5" />}
                <span className="text-[10px] font-bold">{isProcessing ? '处理中...' : '点击上传'}</span>
              </button>
            ) : (
              <div className="relative w-full h-40 rounded-[28px] overflow-hidden group border border-orange-100">
                <img src={photo} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button 
                    type="button" 
                    onClick={() => setPhoto(null)}
                    className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-orange-300 uppercase ml-3 tracking-widest">备注</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="写点什么..."
              className="w-full p-3.5 bg-orange-50/20 rounded-2xl border border-orange-100/20 font-bold text-gray-700 text-sm outline-none focus:ring-4 focus:ring-orange-500/5"
            />
          </div>

          <div className="flex gap-3 pt-2">
            {initialData && onDelete && (
              <button
                type="button"
                onClick={() => setShowConfirmDelete(true)}
                className="w-16 h-14 bg-red-50 text-red-400 rounded-[24px] flex items-center justify-center active:scale-95 transition-all"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
            <button
              type="submit"
              disabled={isProcessing}
              className="flex-1 py-4 bg-gradient-to-r from-[#FF8A00] to-[#FFB800] text-white rounded-[28px] font-black text-base shadow-xl shadow-orange-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {initialData ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              {initialData ? '确认修改' : '保存记录'}
            </button>
          </div>
        </form>

        {showConfirmDelete && (
          <div className="absolute inset-0 z-[1100] bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4 text-red-500">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-black text-gray-800 mb-2">确定要删除吗？</h3>
            <p className="text-sm font-bold text-gray-400 mb-8">此操作不可撤销，记录将永久消失</p>
            <div className="flex gap-4 w-full">
              <button 
                onClick={() => setShowConfirmDelete(false)}
                className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-[24px] font-black text-sm"
              >
                取消
              </button>
              <button 
                onClick={() => { onDelete?.(initialData!.id); onClose(); }}
                className="flex-1 py-4 bg-red-500 text-white rounded-[24px] font-black text-sm shadow-lg shadow-red-500/20"
              >
                确认删除
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionForm;
