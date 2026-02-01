
import React, { useState, useEffect, useMemo } from 'react';
import { LayoutGrid, Plus, History, Sparkles, ChevronDown, Check, X, Lock, Unlock, Eye, EyeOff } from 'lucide-react';
import { Transaction, TransactionType, Account } from './types';
import Dashboard from './components/Dashboard';
import TransactionForm from './components/TransactionForm';

const DEFAULT_ACCOUNT: Account = {
  id: 'default',
  name: '个人账本',
  color: '#FF8A00',
  password: '' // Default has no password initially
};

const ACCOUNT_COLORS = ['#FF8A00', '#FF6B6B', '#4ECDC4', '#A29BFE', '#FD79A8', '#55E6C1'];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'history'>('home');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Account State
  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('accounts');
    return saved ? JSON.parse(saved) : [DEFAULT_ACCOUNT];
  });
  
  const [currentAccountId, setCurrentAccountId] = useState(() => {
    return localStorage.getItem('currentAccountId') || DEFAULT_ACCOUNT.id;
  });

  // Account Switching Security
  const [pendingAccountId, setPendingAccountId] = useState<string | null>(null);
  const [unlockPassword, setUnlockPassword] = useState('');
  const [showUnlockError, setShowUnlockError] = useState(false);

  // New Account Creation
  const [newAccountName, setNewAccountName] = useState('');
  const [newAccountPassword, setNewAccountPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Transaction State
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem('transactions');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load transactions", e);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('accounts', JSON.stringify(accounts));
    localStorage.setItem('currentAccountId', currentAccountId);
  }, [accounts, currentAccountId]);

  useEffect(() => {
    try {
      localStorage.setItem('transactions', JSON.stringify(transactions));
    } catch (e) {
      console.error("Storage quota exceeded", e);
    }
  }, [transactions]);

  const currentAccount = useMemo(() => 
    accounts.find(a => a.id === currentAccountId) || accounts[0], 
    [accounts, currentAccountId]
  );

  const filteredTransactions = useMemo(() => 
    transactions.filter(t => t.accountId === currentAccountId),
    [transactions, currentAccountId]
  );

  const addTransaction = (t: Omit<Transaction, 'id' | 'accountId'>) => {
    const newTransaction: Transaction = {
      ...t,
      id: Math.random().toString(36).substring(2, 11),
      accountId: currentAccountId
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const updateTransaction = (id: string, t: Omit<Transaction, 'id' | 'accountId'>) => {
    setTransactions(prev => prev.map(item => item.id === id ? { ...item, ...t } : item));
    setEditingTransaction(null);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(item => item.id !== id));
    setEditingTransaction(null);
  };

  const addAccount = () => {
    if (!newAccountName.trim()) return;
    const newAcc: Account = {
      id: Math.random().toString(36).substring(2, 11),
      name: newAccountName.trim(),
      color: ACCOUNT_COLORS[accounts.length % ACCOUNT_COLORS.length],
      password: newAccountPassword.trim()
    };
    setAccounts(prev => [...prev, newAcc]);
    setNewAccountName('');
    setNewAccountPassword('');
  };

  const handleAccountSelect = (accountId: string) => {
    const targetAccount = accounts.find(a => a.id === accountId);
    if (!targetAccount) return;

    if (targetAccount.password) {
      setPendingAccountId(accountId);
      setUnlockPassword('');
      setShowUnlockError(false);
    } else {
      setCurrentAccountId(accountId);
      setShowAccountModal(false);
    }
  };

  const confirmUnlock = () => {
    const target = accounts.find(a => a.id === pendingAccountId);
    if (target && target.password === unlockPassword) {
      setCurrentAccountId(pendingAccountId!);
      setPendingAccountId(null);
      setUnlockPassword('');
      setShowAccountModal(false);
    } else {
      setShowUnlockError(true);
      setTimeout(() => setShowUnlockError(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] flex flex-col max-w-lg mx-auto pb-28 shadow-xl relative">
      <div className="fixed inset-0 bg-[#FDFCFB] -z-10" />
      
      <div className="fixed -top-20 -left-20 w-80 h-80 bg-orange-100/30 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-20 -right-20 w-60 h-60 bg-teal-50/30 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="p-6 pb-4 flex justify-between items-center sticky top-0 bg-[#FDFCFB]/80 backdrop-blur-xl z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-[#FF8A00] to-[#FFB800] rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/10">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-gray-800 tracking-tighter">畅记</h1>
            <button 
              onClick={() => setShowAccountModal(true)}
              className="flex items-center gap-1 mt-0.5 group active:scale-95 transition-all"
            >
              <span className="text-[9px] font-black text-orange-400 uppercase tracking-widest bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100/50 flex items-center gap-1 group-hover:bg-orange-100">
                {currentAccount.name}
                {currentAccount.password && <Lock className="w-2 h-2" />}
                <ChevronDown className="w-2.5 h-2.5" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Account Switcher Modal */}
      {showAccountModal && (
        <div className="fixed inset-0 z-[2000] flex items-end justify-center animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-white/60 backdrop-blur-md" onClick={() => { setShowAccountModal(false); setPendingAccountId(null); }} />
          <div className="relative w-full bg-white rounded-t-[40px] p-8 pb-12 shadow-2xl border border-orange-50 animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-black text-gray-800">切换账本</h3>
              <button onClick={() => { setShowAccountModal(false); setPendingAccountId(null); }} className="p-2 bg-gray-50 rounded-full text-gray-300"><X className="w-5 h-5" /></button>
            </div>
            
            {pendingAccountId ? (
              /* Unlock Screen */
              <div className="space-y-6 animate-in zoom-in-95 duration-200 py-4">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-orange-50 flex items-center justify-center text-[#FF8A00]">
                    <Lock className="w-8 h-8" />
                  </div>
                  <h4 className="font-black text-gray-800 text-sm">请输入 "{accounts.find(a => a.id === pendingAccountId)?.name}" 的密码</h4>
                </div>
                
                <div className={`flex gap-2 p-1 rounded-[28px] border-2 transition-all ${showUnlockError ? 'border-red-200 bg-red-50' : 'border-gray-100 bg-gray-50'}`}>
                  <input 
                    autoFocus
                    type="password"
                    placeholder="账本密码..."
                    value={unlockPassword}
                    onChange={(e) => setUnlockPassword(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && confirmUnlock()}
                    className="flex-1 bg-transparent px-6 py-4 text-sm font-bold outline-none placeholder:text-gray-300 text-center tracking-widest"
                  />
                  <button 
                    onClick={confirmUnlock}
                    className="px-6 py-4 bg-gray-800 text-white rounded-[24px] font-black text-xs active:scale-95 transition-all"
                  >
                    解锁
                  </button>
                </div>
                <button 
                  onClick={() => setPendingAccountId(null)}
                  className="w-full text-xs font-black text-gray-400 py-2"
                >
                  返回选择
                </button>
              </div>
            ) : (
              /* Selection Screen */
              <>
                <div className="grid grid-cols-2 gap-4 mb-8">
                  {accounts.map(acc => (
                    <button
                      key={acc.id}
                      onClick={() => handleAccountSelect(acc.id)}
                      className={`relative p-5 rounded-[28px] border-2 transition-all flex flex-col items-center gap-3 ${currentAccountId === acc.id ? 'border-[#FF8A00] bg-orange-50/30' : 'border-gray-50 bg-white'}`}
                    >
                      <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-black" style={{ backgroundColor: acc.color }}>
                        {acc.name[0]}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-black text-gray-700">{acc.name}</span>
                        {acc.password && <Lock className="w-2.5 h-2.5 text-gray-300" />}
                      </div>
                      {currentAccountId === acc.id && (
                        <div className="absolute top-2 right-2 w-5 h-5 bg-[#FF8A00] rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white stroke-[4]" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                <div className="space-y-3 p-4 bg-orange-50/30 rounded-[32px] border border-orange-100/50">
                  <div className="flex items-center gap-2 px-2">
                    <Plus className="w-3 h-3 text-orange-300" />
                    <span className="text-[10px] font-black text-orange-300 uppercase tracking-widest">新建账本</span>
                  </div>
                  <input 
                    type="text" 
                    placeholder="账本名称..."
                    value={newAccountName}
                    onChange={(e) => setNewAccountName(e.target.value)}
                    className="w-full bg-white px-5 py-3.5 text-sm font-bold rounded-2xl border border-orange-50 outline-none placeholder:text-gray-200"
                  />
                  <div className="relative">
                    <input 
                      type={showPass ? "text" : "password"}
                      placeholder="设置查询密码 (选填)"
                      value={newAccountPassword}
                      onChange={(e) => setNewAccountPassword(e.target.value)}
                      className="w-full bg-white px-5 py-3.5 text-sm font-bold rounded-2xl border border-orange-50 outline-none placeholder:text-gray-200"
                    />
                    <button 
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-200"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <button 
                    onClick={addAccount}
                    className="w-full py-4 bg-gray-800 text-white rounded-[24px] font-black text-xs active:scale-95 transition-all shadow-lg shadow-gray-200"
                  >
                    创建新账本
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <main className="flex-1 px-6 overflow-x-hidden">
        {activeTab === 'home' ? (
          <Dashboard 
            transactions={filteredTransactions} 
            onEditTransaction={(t) => setEditingTransaction(t)}
          />
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xl font-black text-gray-800">{currentAccount.name} · 全部</h2>
              <span className="text-[10px] font-black text-orange-200 uppercase tracking-widest">{filteredTransactions.length} 条记录</span>
            </div>
            <div className="space-y-3">
              {filteredTransactions.map(t => (
                <div 
                  key={t.id} 
                  onClick={() => setEditingTransaction(t)}
                  className="bg-white p-4 rounded-[28px] shadow-sm flex items-center gap-4 border border-orange-50/50 active:scale-[0.98] transition-all cursor-pointer group"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-xs ${t.type === TransactionType.EXPENSE ? 'bg-[#FF6B6B]' : 'bg-[#4ECDC4]'}`}>
                    {t.category[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-gray-800 text-sm truncate">{t.category}</p>
                    <p className="text-[9px] font-bold text-gray-400">{t.date}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-black text-sm ${t.type === TransactionType.EXPENSE ? 'text-gray-800' : 'text-[#4ECDC4]'}`}>
                      {t.type === TransactionType.EXPENSE ? '-' : '+'}¥{t.amount.toLocaleString()}
                    </p>
                    <p className="text-[8px] font-bold text-orange-200 opacity-0 group-hover:opacity-100 transition-opacity">点击修改</p>
                  </div>
                </div>
              ))}
              {filteredTransactions.length === 0 && (
                <div className="py-20 text-center flex flex-col items-center gap-4">
                  <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center">
                    <History className="w-6 h-6 text-orange-100" />
                  </div>
                  <p className="text-sm font-bold text-orange-200 italic">在此账本下暂无记录</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white/90 backdrop-blur-2xl border-t border-orange-50/50 px-12 py-5 flex items-center justify-between z-[100] rounded-t-[40px] shadow-[0_-15px_40px_rgba(0,0,0,0.03)]">
        <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'home' ? 'text-[#FF8A00]' : 'text-orange-100'}`}>
          <LayoutGrid className={`w-5 h-5 ${activeTab === 'home' ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
          <span className="text-[7px] font-black uppercase tracking-widest">首页</span>
        </button>

        <button onClick={() => setShowAddModal(true)} className="relative -top-10 w-16 h-16 bg-gradient-to-tr from-[#FF8A00] to-[#FFB800] rounded-[24px] shadow-xl shadow-orange-500/30 flex items-center justify-center transform active:scale-90 transition-all border-[4px] border-[#FDFCFB]">
          <Plus className="w-8 h-8 text-white stroke-[3.5]" />
        </button>

        <button onClick={() => setActiveTab('history')} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'history' ? 'text-[#FF8A00]' : 'text-orange-100'}`}>
          <History className={`w-5 h-5 ${activeTab === 'history' ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
          <span className="text-[7px] font-black uppercase tracking-widest">清单</span>
        </button>
      </nav>

      {showAddModal && <TransactionForm onAdd={addTransaction} onClose={() => setShowAddModal(false)} />}
      
      {editingTransaction && (
        <TransactionForm 
          initialData={editingTransaction}
          onUpdate={updateTransaction}
          onDelete={deleteTransaction}
          onAdd={() => {}} // Not used in edit mode
          onClose={() => setEditingTransaction(null)} 
        />
      )}
    </div>
  );
};

export default App;
