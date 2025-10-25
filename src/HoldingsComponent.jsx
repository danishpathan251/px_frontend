import React, { useState, useEffect } from "react";
import { TrendingUp, TrendingDown, Package, DollarSign, PieChart, Activity } from "lucide-react";

const HoldingsComponent = ({ holdingsData }) => {
  const [holdings, setHoldings] = useState([]);
  const [totalStats, setTotalStats] = useState({
    totalInvestment: 0,
    currentValue: 0,
    totalPnL: 0,
    totalDayChange: 0,
    totalDayChangePct: 0
  });

  useEffect(() => {
    if (holdingsData && holdingsData.holdings) {
      setHoldings(holdingsData.holdings);
      calculateTotalStats(holdingsData.holdings);
    }
  }, [holdingsData]);

  const calculateTotalStats = (data) => {
    let totalInv = 0;
    let totalCurr = 0;
    let totalPnL = 0;
    let totalDayChg = 0;

    data.forEach(holding => {
      const investment = holding.average_price * holding.quantity;
      const currentVal = holding.last_price * holding.quantity;
      
      totalInv += investment;
      totalCurr += currentVal;
      totalPnL += holding.pnl || 0;
      totalDayChg += holding.day_change || 0;
    });

    const totalPnLPct = totalInv > 0 ? ((totalCurr - totalInv) / totalInv) * 100 : 0;
    const totalDayChangePct = totalInv > 0 ? (totalDayChg / totalInv) * 100 : 0;

    setTotalStats({
      totalInvestment: totalInv,
      currentValue: totalCurr,
      totalPnL: totalCurr - totalInv,
      totalDayChange: totalDayChg,
      totalDayChangePct: totalDayChangePct
    });
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-IN').format(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg">
              <Package className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">My Holdings</h1>
          </div>
          <p className="text-slate-400 ml-14">Track your portfolio performance</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400 text-sm">Total Investment</span>
              <DollarSign className="w-5 h-5 text-blue-400" />
            </div>
            <p className="text-2xl font-bold text-white">{formatCurrency(totalStats.totalInvestment)}</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400 text-sm">Current Value</span>
              <PieChart className="w-5 h-5 text-purple-400" />
            </div>
            <p className="text-2xl font-bold text-white">{formatCurrency(totalStats.currentValue)}</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400 text-sm">Total P&L</span>
              {totalStats.totalPnL >= 0 ? 
                <TrendingUp className="w-5 h-5 text-green-400" /> : 
                <TrendingDown className="w-5 h-5 text-red-400" />
              }
            </div>
            <p className={`text-2xl font-bold ${totalStats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {formatCurrency(totalStats.totalPnL)}
            </p>
            <p className={`text-sm mt-1 ${totalStats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalStats.totalPnL >= 0 ? '+' : ''}{((totalStats.totalPnL / totalStats.totalInvestment) * 100).toFixed(2)}%
            </p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400 text-sm">Day's Change</span>
              <Activity className="w-5 h-5 text-yellow-400" />
            </div>
            <p className={`text-2xl font-bold ${totalStats.totalDayChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {formatCurrency(totalStats.totalDayChange)}
            </p>
            <p className={`text-sm mt-1 ${totalStats.totalDayChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalStats.totalDayChange >= 0 ? '+' : ''}{totalStats.totalDayChangePct.toFixed(2)}%
            </p>
          </div>
        </div>

        {/* Holdings Table - Desktop */}
        <div className="hidden lg:block bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-700">
            <h2 className="text-lg font-semibold text-white">Holdings Details</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-700/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Stock</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-300 uppercase tracking-wider">Qty</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-300 uppercase tracking-wider">Avg Price</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-300 uppercase tracking-wider">LTP</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-300 uppercase tracking-wider">Investment</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-300 uppercase tracking-wider">Current Value</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-300 uppercase tracking-wider">P&L</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-300 uppercase tracking-wider">Day Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {holdings.map((holding, index) => {
                  const investment = holding.average_price * holding.quantity;
                  const currentValue = holding.last_price * holding.quantity;
                  const pnlPct = ((currentValue - investment) / investment) * 100;
                  
                  return (
                    <tr key={index} className="hover:bg-slate-700/30 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-white text-base">{holding.tradingsymbol}</p>
                          <p className="text-xs text-slate-400 mt-1">{holding.company_name}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right text-white font-medium">{formatNumber(holding.quantity)}</td>
                      <td className="px-6 py-4 text-right text-slate-300">₹{holding.average_price.toFixed(2)}</td>
                      <td className="px-6 py-4 text-right text-white font-medium">₹{holding.last_price.toFixed(2)}</td>
                      <td className="px-6 py-4 text-right text-slate-300">{formatCurrency(investment)}</td>
                      <td className="px-6 py-4 text-right text-white font-medium">{formatCurrency(currentValue)}</td>
                      <td className="px-6 py-4 text-right">
                        <div className={pnlPct >= 0 ? 'text-green-400' : 'text-red-400'}>
                          <p className="font-medium">{formatCurrency(holding.pnl)}</p>
                          <p className="text-xs">({pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(2)}%)</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                          holding.day_change_percentage >= 0 ? 
                          'bg-green-500/20 text-green-400' : 
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {holding.day_change_percentage >= 0 ? 
                            <TrendingUp className="w-3 h-3" /> : 
                            <TrendingDown className="w-3 h-3" />
                          }
                          {holding.day_change_percentage >= 0 ? '+' : ''}{holding.day_change_percentage.toFixed(2)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Holdings Cards - Mobile/Tablet */}
        <div className="lg:hidden space-y-4">
          {holdings.map((holding, index) => {
            const investment = holding.average_price * holding.quantity;
            const currentValue = holding.last_price * holding.quantity;
            const pnlPct = ((currentValue - investment) / investment) * 100;
            
            return (
              <div key={index} className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-4">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{holding.tradingsymbol}</h3>
                    <p className="text-sm text-slate-400 mt-1">{holding.company_name}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-medium ${
                    holding.day_change_percentage >= 0 ? 
                    'bg-green-500/20 text-green-400' : 
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {holding.day_change_percentage >= 0 ? 
                      <TrendingUp className="w-4 h-4" /> : 
                      <TrendingDown className="w-4 h-4" />
                    }
                    {holding.day_change_percentage >= 0 ? '+' : ''}{holding.day_change_percentage.toFixed(2)}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Quantity</p>
                    <p className="text-white font-semibold">{formatNumber(holding.quantity)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">LTP</p>
                    <p className="text-white font-semibold">₹{holding.last_price.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Avg Price</p>
                    <p className="text-slate-300">₹{holding.average_price.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Investment</p>
                    <p className="text-slate-300">{formatCurrency(investment)}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-700">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Current Value</p>
                    <p className="text-white font-semibold">{formatCurrency(currentValue)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400 mb-1">P&L</p>
                    <p className={`font-semibold ${pnlPct >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {formatCurrency(holding.pnl)}
                    </p>
                    <p className={`text-xs ${pnlPct >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      ({pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(2)}%)
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {holdings.length === 0 && (
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-12 text-center">
            <Package className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-300 mb-2">No Holdings Found</h3>
            <p className="text-slate-500">Your portfolio is empty. Start investing to see your holdings here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HoldingsComponent;