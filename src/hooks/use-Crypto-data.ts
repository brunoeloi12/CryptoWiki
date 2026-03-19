export interface CoinsProps {
  id: string;
  rank: string;
  symbol: string;
  name: string;
  supply: string;
  maxSupply: string;
  marketCapUsd: string;
  volumeUsd24Hr: string;
  priceUsd: string;
  changePercent24Hr: string;
}

export interface CoinDetailProps {
  id: string;
  rank: string;
  symbol: string;
  name: string;
  supply: string;
  maxSupply: string | null;
  marketCapUsd: string;
  volumeUsd24Hr: string;
  priceUsd: string;
  changePercent24Hr: string;
  vwap24Hr: string;
  explorer: string;
}

export interface DataProps {
  data: CoinsProps[];
  timestamp: number;
}

export interface CoinHistoryPoint {
  priceUsd: string;
  time: number;
  date: string;
}

export interface GlobalStats {
  totalMarketCapUsd: number;
  totalVolumeUsd24h: number;
  totalAssets: number;
  totalExchanges: number;
  totalMarkets: number;
  btcDominance: number;
}
