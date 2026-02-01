
import React, { useMemo, useEffect, useState, useRef } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { ChevronLeft, ChevronRight, Coins, Zap, X, Edit3, Maximize2 } from 'lucide-react';
import { Transaction, TransactionType, PeriodType, CoinParticle } from '../types';

interface DashboardProps {
  transactions: Transaction[];
  onEditTransaction?: (transaction: Transaction) => void;
}

const COLORS = ['#FF8A00', '#FF6B6B', '#4ECDC4', '#A29BFE', '#FD79A8', '#55E6C1'];

const Dashboard: React.FC<DashboardProps> = ({ transactions, onEditTransaction }) => {
  const [period, setPeriod] = useState<PeriodType>('day');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [coinParticles, setCoinParticles] = useState<CoinParticle[]>([]);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
  
  const coinIdCounter = useRef(0);

  useEffect(() => {
    let animationFrame: number;
    const update = () => {
      setCoinParticles(prev => {
        if (prev.length === 0) return prev;
        return prev
          .map(p => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.6,
            rotation: p.rotation + 12,
          }))
          .filter(p => p.y < window.innerHeight + 100);
      });
      animationFrame = requestAnimationFrame(update);
    };
    animationFrame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationFrame);
  }, []);

  const spawnCoins = (e: React.MouseEvent | React.TouchEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const newCoins: CoinParticle[] = Array.from({ length: 8 }).map(() => ({
      id: coinIdCounter.current++,
      x: centerX,
      y: centerY,
      rotation: Math.random() * 360,
      scale: 0.5 + Math.random() * 0.7,
      vx: (Math.random() - 0.5) * 8,
      vy: -Math.random() * 12 - 4,
    }));

    setCoinParticles(prev => [...prev, ...newCoins]);
  };

  const changeDate = (direction: number) => {
    const newDate = new Date(currentDate);
    if (period === 'day') newDate.setDate(newDate.getDate() + direction);
    else if (period === 'week') newDate.setDate(newDate.getDate() + direction * 7);
    else if (period === 'month') newDate.setMonth(newDate.getMonth() + direction);
    else if (period === 'year') newDate.setFullYear(newDate.getFullYear() + direction);
    setCurrentDate(newDate);
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const tDate = new Date(t.date);
      if (period === 'day') return tDate.toDateString() === currentDate.toDateString();
      if (period === 'month') return tDate.getMonth() === currentDate.getMonth() && tDate.getFullYear() === currentDate.getFullYear();
      if (period === 'year') return tDate.getFullYear() === currentDate.getFullYear();
      if (period === 'week') {
        const start = new Date(currentDate);
        start.setDate(currentDate.getDate() - currentDate.getDay());
        const end = new Date(start);
        end.setDate(start.getDate() + 6);
        const compareDate = new Date(t.date);
        compareDate.setHours(0,0,0,0);
        return compareDate >= start && compareDate <= end;
      }
      return true;
    });
  }, [transactions, period, currentDate]);

  const categoryData = useMemo(() => {
    const expenses = filteredTransactions.filter(t => t.type === TransactionType.EXPENSE);
    const map: Record<string, number> = {};
    expenses.forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredTransactions]);

  const totals = useMemo(() => {
    return filteredTransactions.reduce((acc, t) => {
      if (t.type === TransactionType.EXPENSE) acc.expense += t.amount;
      else acc.income += t.amount;
      return acc;
    }, { expense: 0, income: 0 });
  }, [filteredTransactions]);

  const dateLabel = useMemo(() => {
    if (period === 'day') return currentDate.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric', weekday: 'short' });
    if (period === 'month') return currentDate.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' });
    if (period === 'year') return currentDate.getFullYear() + '年';
    if (period === 'week') {
      const start = new Date(currentDate);
      start.setDate(currentDate.getDate() - currentDate.getDay());
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      return `${start.getMonth() + 1}/${start.getDate()}-${end.getMonth() + 1}/${end.getDate()}`;
    }
    return '';
  }, [currentDate, period]);

  const renderCustomLabel = (props: any) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, value, name, fill, index } = props;
    if (index > 2) return null;
    
    const RADIAN = Math.PI / 180;
    const sin = Math.sin(-RADIAN * midAngle);
    const cos = Math.cos(-RADIAN * midAngle);
    const sx = cx + (outerRadius + 2) * cos;
    const sy = cy + (outerRadius + 2) * sin;
    const mx = cx + (outerRadius + 8) * cos;
    const my = cy + (outerRadius + 8) * sin;
    const ex = mx + (cos >= 0 ? 1 : -1) * 10;
    const ey = my;
    const textAnchor = cos >= 0 ? 'start' : 'end';

    return (
      <g>
        <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" strokeWidth={1} />
        <circle cx={ex} cy={ey} r={1.5} fill={fill} stroke="none" />
        <text x={ex + (cos >= 0 ? 1 : -1) * 4} y={ey} textAnchor={textAnchor} fill="#6B7280" dominantBaseline="middle" style={{ fontSize: '7px', fontWeight: '800' }}>
          {name}
        </text>
      </g>
    );
  };

  return (
    <div className="space-y-4 select-none pb-6">
      <div className="fixed inset-0 pointer-events-none z-[999]">
        {coinParticles.map(p => (
          <div key={p.id} className="absolute text-lg" style={{ left: p.x, top: p.y, transform: `translate(-50%, -50%) rotate(${p.rotation}deg) scale(${p.scale})` }}>🪙</div>
        ))}
      </div>

      {previewPhoto && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 animate-in fade-in duration-200">
           <div className="absolute inset-0 bg-white/90 backdrop-blur-xl" onClick={() => setPreviewPhoto(null)} />
           <div className="relative max-w-full max-h-full rounded-[40px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
              <img src={previewPhoto} className="max-w-full max-h-[80vh] object-contain" alt="Preview" />
              <button onClick={() => setPreviewPhoto(null)} className="absolute top-4 right-4 p-3 bg-white/90 rounded-full shadow-sm"><X className="w-5 h-5" /></button>
           </div>
        </div>
      )}

      <div className="bg-white p-5 rounded-[32px] border border-orange-50 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => changeDate(-1)} className="p-1 text-orange-200"><ChevronLeft className="w-4 h-4" /></button>
          <div className="text-center">
            <span className="font-black text-gray-800 text-sm">{dateLabel}</span>
          </div>
          <button onClick={() => changeDate(1)} className="p-1 text-orange-200"><ChevronRight className="w-4 h-4" /></button>
        </div>
        
        <div className="flex gap-4">
          <div className="text-right">
            <span className="text-[9px] font-black text-[#FF6B6B] block leading-none">支出</span>
            <span className="text-xs font-black text-gray-800">¥{totals.expense.toLocaleString()}</span>
          </div>
          <div className="text-right">
            <span className="text-[9px] font-black text-[#4ECDC4] block leading-none">收入</span>
            <span className="text-xs font-black text-gray-800">¥{totals.income.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="flex bg-orange-50/30 p-1 rounded-2xl">
        {(['day', 'week', 'month', 'year'] as PeriodType[]).map(p => (
          <button
            key={p}
            onClick={() => { setPeriod(p); setCurrentDate(new Date()); }}
            className={`flex-1 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${period === p ? 'bg-white text-[#FF8A00] shadow-sm' : 'text-orange-200'}`}
          >
            {p === 'day' ? '日' : p === 'week' ? '周' : p === 'month' ? '月' : '年'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div 
          className="col-span-1 bg-white p-4 rounded-[32px] border border-orange-50 shadow-sm flex flex-col justify-center relative overflow-hidden group cursor-pointer"
          onClick={spawnCoins}
        >
          <p className="text-[9px] font-black text-orange-200 uppercase tracking-widest mb-2">畅记</p>
          <h3 className="text-[13px] font-black text-gray-800 leading-[1.3]">
            嗨！今天<br/>攒了多少<br/>快乐？
          </h3>
          <div className="absolute right-2 bottom-2 text-orange-100 opacity-30">
            <Coins className="w-4 h-4" />
          </div>
        </div>
        
        <div className="col-span-2 bg-white p-2 rounded-[32px] border border-orange-50 shadow-sm h-32 flex flex-col items-center">
          <span className="text-[8px] font-black text-orange-200 uppercase tracking-widest mb-0.5 flex items-center gap-1">
            <Zap className="w-2 h-2" /> 支出比例
          </span>
          <div className="w-full flex-1">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={categoryData} 
                    innerRadius={15} 
                    outerRadius={25} 
                    paddingAngle={2} 
                    dataKey="value"
                    label={renderCustomLabel}
                    labelLine={false}
                  >
                    {categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-[8px] text-orange-100 font-bold italic">暂无记录</div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[10px] font-black text-orange-200 uppercase tracking-widest">生活瞬间</h3>
          <span className="text-[9px] font-black text-gray-300">共 {filteredTransactions.length} 条</span>
        </div>
        
        <div className="grid grid-cols-3 gap-y-6 gap-x-2 px-1">
          {filteredTransactions.map(t => (
            <div key={t.id} className="flex flex-col items-center group active:scale-95 transition-transform relative">
              {/* Thumbnail Container */}
              <div className="relative w-20 h-20">
                <div 
                  className={`w-full h-full rounded-full overflow-hidden border-2 ${t.type === TransactionType.EXPENSE ? 'border-orange-50' : 'border-teal-50'} shadow-sm bg-orange-50/20 flex items-center justify-center cursor-pointer`}
                  onClick={() => t.photo ? setPreviewPhoto(t.photo) : onEditTransaction?.(t)}
                >
                  {t.photo ? (
                    <>
                      <img src={t.photo} className="w-full h-full object-cover" alt="凭证" />
                      <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px]">
                        <Maximize2 className="w-4 h-4 text-white drop-shadow-md" />
                      </div>
                    </>
                  ) : (
                    <div className={`text-2xl font-black ${t.type === TransactionType.EXPENSE ? 'text-orange-200' : 'text-teal-200'}`}>
                      {t.category[0]}
                    </div>
                  )}
                  
                  {/* Type Badge */}
                  <div className={`absolute bottom-0 right-1 w-4 h-4 rounded-full flex items-center justify-center text-[7px] font-black text-white shadow-sm z-10 ${t.type === TransactionType.EXPENSE ? 'bg-[#FF6B6B]' : 'bg-[#4ECDC4]'}`}>
                    {t.type === TransactionType.EXPENSE ? '-' : '+'}
                  </div>
                </div>

                {/* Dedicated Edit Button */}
                <button 
                  onClick={(e) => { e.stopPropagation(); onEditTransaction?.(t); }}
                  className="absolute -top-1 -right-1 w-7 h-7 bg-white rounded-full shadow-md border border-orange-50 flex items-center justify-center text-orange-300 active:scale-90 transition-all z-20"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
              
              {/* Info Area (Clicking here also opens Edit) */}
              <div 
                className="mt-2 text-center w-full px-1 cursor-pointer flex flex-col items-center"
                onClick={() => onEditTransaction?.(t)}
              >
                <p className="text-[9px] font-black text-gray-800 truncate leading-none mb-1 w-full">{t.category}</p>
                <p className={`text-[10px] font-black ${t.type === TransactionType.EXPENSE ? 'text-gray-800' : 'text-[#4ECDC4]'} leading-none mb-1`}>
                  ¥{t.amount.toLocaleString()}
                </p>
                {t.note && (
                  <p className="text-[7px] font-bold text-gray-400 truncate leading-tight italic w-full">
                    "{t.note}"
                  </p>
                )}
              </div>
            </div>
          ))}
          
          {filteredTransactions.length === 0 && (
            <div className="col-span-3 py-16 text-center bg-white rounded-[40px] border border-dashed border-orange-100 flex flex-col items-center justify-center gap-2">
              <Zap className="w-6 h-6 text-orange-50" />
              <p className="text-orange-200 font-bold italic text-[10px]">期待记录此刻美好的生活</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
