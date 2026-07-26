import React from 'react';
import { MarketCoin } from '../../types';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface MarketTickerProps {
  coins: MarketCoin[];
}

export const MarketTicker: React.FC<MarketTickerProps> = ({ coins }) => {
  if (!coins || coins.length === 0) return null;

  return (
    <div className="w-full bg-[#030712] border-y border-white/5 overflow-hidden py-2.5 text-xs select-none">
      <div className="flex items-center whitespace-nowrap animate-marquee gap-8">
        {coins.concat(coins).map((coin, idx) => {
          const isPositive = coin.change24h >= 0;
          return (
            <div key={`${coin.id}-${idx}`} className="flex items-center gap-2.5 px-3 py-1 rounded bg-white/[0.02] border border-white/5 hover:border-amber-500/30 transition-colors">
              <span className="font-bold text-gray-200">{coin.symbol}/USDT</span>
              <span className="font-mono text-gray-300">${coin.price < 1 ? coin.price.toFixed(4) : coin.price.toLocaleString()}</span>
              <span className={`inline-flex items-center gap-0.5 font-semibold font-mono ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {isPositive ? '+' : ''}{coin.change24h}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
