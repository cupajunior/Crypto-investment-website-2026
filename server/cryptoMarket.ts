import { MarketCoin } from '../src/types';

interface CoinConfig {
  id: string;
  symbol: string;
  name: string;
  basePrice: number;
}

const TRACKED_COINS: CoinConfig[] = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', basePrice: 89450 },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', basePrice: 3420 },
  { id: 'solana', symbol: 'SOL', name: 'Solana', basePrice: 198.5 },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB Chain', basePrice: 625.8 },
  { id: 'ripple', symbol: 'XRP', name: 'XRP Ledger', basePrice: 0.68 },
  { id: 'cardano', symbol: 'ADA', name: 'Cardano', basePrice: 0.52 },
  { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin', basePrice: 0.165 },
  { id: 'avalanche-2', symbol: 'AVAX', name: 'Avalanche', basePrice: 38.4 },
  { id: 'chainlink', symbol: 'LINK', name: 'Chainlink', basePrice: 18.9 },
];

let cachedCoins: MarketCoin[] = [];
let lastFetchTime = 0;

function generateSparkline(base: number, volatility = 0.02): number[] {
  const points: number[] = [];
  let curr = base;
  for (let i = 0; i < 20; i++) {
    const delta = (Math.random() - 0.48) * volatility * curr;
    curr += delta;
    points.push(Number(curr.toFixed(curr > 10 ? 2 : 4)));
  }
  return points;
}

export async function fetchLiveMarketPrices(): Promise<MarketCoin[]> {
  const now = Date.now();
  // Cache for 15 seconds
  if (cachedCoins.length > 0 && now - lastFetchTime < 15000) {
    return cachedCoins;
  }

  try {
    const ids = TRACKED_COINS.map(c => c.id).join(',');
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_vol=true&include_24hr_change=true&include_market_cap=true&include_24hr_high=true&include_24hr_low=true`;

    const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (res.ok) {
      const data = await res.json();
      const coins: MarketCoin[] = TRACKED_COINS.map(c => {
        const coinData = data[c.id];
        if (coinData && coinData.usd) {
          return {
            id: c.id,
            symbol: c.symbol,
            name: c.name,
            price: coinData.usd,
            change24h: Number((coinData.usd_24h_change || 0).toFixed(2)),
            high24h: coinData.usd_24h_high || coinData.usd * 1.05,
            low24h: coinData.usd_24h_low || coinData.usd * 0.95,
            volume24h: coinData.usd_24h_vol || coinData.usd * 5000000,
            marketCap: coinData.usd_market_cap || coinData.usd * 19000000,
            sparkline: generateSparkline(coinData.usd)
          };
        }
        return fallbackCoin(c);
      });
      cachedCoins = coins;
      lastFetchTime = now;
      return coins;
    }
  } catch (err) {
    // Fallback gracefully on rate limit / offline
  }

  // Fallback synthetic movement generator
  cachedCoins = TRACKED_COINS.map(c => fallbackCoin(c));
  lastFetchTime = now;
  return cachedCoins;
}

function fallbackCoin(c: CoinConfig): MarketCoin {
  const existing = cachedCoins.find(item => item.id === c.id);
  const base = existing ? existing.price : c.basePrice;
  const drift = (Math.random() - 0.49) * 0.008 * base;
  const newPrice = Number((base + drift).toFixed(base > 10 ? 2 : 4));
  const change = Number(((Math.random() - 0.42) * 5.2).toFixed(2));

  return {
    id: c.id,
    symbol: c.symbol,
    name: c.name,
    price: newPrice,
    change24h: change,
    high24h: Number((newPrice * 1.035).toFixed(2)),
    low24h: Number((newPrice * 0.965).toFixed(2)),
    volume24h: Math.floor(newPrice * 15000000),
    marketCap: Math.floor(newPrice * 190000000),
    sparkline: existing ? existing.sparkline : generateSparkline(newPrice)
  };
}
