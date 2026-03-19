import type {
  CoinsProps,
  GlobalStats,
  CoinDetailProps,
  CoinHistoryPoint,
} from "../hooks/use-Crypto-data";
import { intervalMap } from "../utils/formatters";

const Api = "https://rest.coincap.io/v3";
const key = "18cef8c74f259f78fc9928be7edffeaa89328d2c0da258824616bf18d9c4a376";

export const GetCoins = async (
  limit: number = 10,
  offset: number = 0,
): Promise<CoinsProps[]> => {
  const res = await fetch(
    `${Api}/assets?limit=${limit}&offset=${offset}&apikey=${key}`,
  );
  if (!res.ok) throw new Error("Failed to fetch list crypto");
  const jsonData = await res.json();
  return jsonData.data ?? [];
};

export const GetCoinDetail = async (id: string): Promise<CoinDetailProps> => {
  const res = await fetch(`${Api}/assets/${id}?apikey=${key}`);
  if (!res.ok) throw new Error("Failed to fetch coin detail");
  const jsonData = await res.json();
  return jsonData.data;
};

export const GetCoinHistory = async (
  id: string,
  days: string,
): Promise<{ date: string; price: number }[]> => {
  const interval = intervalMap[days] ?? "h1";
  const end = Date.now();
  const Start = end - parseInt(days) * 24 * 60 * 60 * 1000;
  const res = await fetch(
    `${Api}/assets/${id}/history?interval=${interval}&start=${Start}&end=${end}&apikey=${key}`,
  );
  if (!res.ok) throw new Error("Failed to fetch coin history");
  const jsonData = await res.json();
  return (jsonData.data as CoinHistoryPoint[]).map((point) => ({
    date: new Date(point.time).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      ...(parseInt(days) > 30 ? { year: "2-digit" } : {}),
    }),
    price: parseFloat(point.priceUsd),
  }));
};

export const GetPriceChange = async (
  id: string,
  days: string,
): Promise<number> => {
  const history = await GetCoinHistory(id, days);
  if (history.length < 2) return 0;
  const first = history[0].price;
  const last = history[history.length - 1].price;
  return ((last - first) / first) * 100;
};

export const GetGlobalStats = async (): Promise<GlobalStats> => {
  const [assetsRes, exchangesRes, marketsRes, btcRes] = await Promise.all([
    fetch(`${Api}/assets?limit=2000&apikey=${key}`),
    fetch(`${Api}/exchanges?limit=500&apikey=${key}`),
    fetch(`${Api}/markets?limit=500&apikey=${key}`),
    fetch(`${Api}/assets/bitcoin?apikey=${key}`),
  ]);

  const [assetsData, exchangesData, marketsData, btcData] = await Promise.all([
    assetsRes.json(),
    exchangesRes.json(),
    marketsRes.json(),
    btcRes.json(),
  ]);

  const assests: any[] = assetsData.data ?? [];

  const totalMarketCapUsd = assests.reduce((acc, asset) => {
    return acc + parseFloat(asset.marketCapUsd ?? 0);
  }, 0);
  const totalVolumeUsd24Hr = assests.reduce((acc, asset) => {
    return acc + parseFloat(asset.volumeUsd24Hr ?? 0);
  }, 0);
  const btcMarketCap = parseFloat(btcData.data?.marketCapUsd ?? 0);
  const btcDominance =
    totalMarketCapUsd > 0 ? (btcMarketCap / totalMarketCapUsd) * 100 : 0;

  return {
    totalMarketCapUsd,
    totalVolumeUsd24h: totalVolumeUsd24Hr,
    totalAssets: assests.length,
    totalExchanges: exchangesData.data.length ?? 0,
    totalMarkets: marketsData.data.length ?? 0,
    btcDominance: parseFloat(btcDominance.toFixed(2)),
  };
};
