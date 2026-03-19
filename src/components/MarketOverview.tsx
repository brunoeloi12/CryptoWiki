import { useEffect, useState } from "react";
import { GetGlobalStats } from "../api/api";
import { Activity, TrendingUp, TrendingDown } from "lucide-react";
import { formatMarketCap } from "../utils/formatters";
import type { GlobalStats } from "../hooks/use-Crypto-data";

export const MarketOverview = () => {
  const [data, setData] = useState<GlobalStats | null>(null);

  useEffect(() => {
    GetGlobalStats().then(setData);
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <div className="p-6 bg-(--card)/80 backdrop-blur-sm border border-(--border) rounded-2xl hover:border-(--primary)/50 transition-all duration-300">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-(--muted-foreground)">
            Market Cap Total
          </span>
          <Activity className="h-4 w-4 text-(--color-1)" />
        </div>
        <div className="text-2xl font-bold text-(--primary)">
          {data ? formatMarketCap(data.totalMarketCapUsd) : "Loading..."}
        </div>
        <div className="text-sm text-(--muted-foreground) mt-2">
          {data?.totalAssets.toLocaleString()} Criptomoedas
        </div>
      </div>

      <div className="p-6 bg-(--card)/80 backdrop-blur-sm border border-(--border) rounded-2xl hover:border-(--primary)/50 transition-all duration-300">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-(--muted-foreground)">
            Dominância BTC
          </span>
          <TrendingUp className="h-4 w-4 text-(--color-1)" />
        </div>
        <div className="text-2xl font-bold text-(--primary)">
          {data ? `${data.btcDominance}%` : "Loading..."}
        </div>
        <div className="text-xs text-(--muted-foreground) mt-2">
          Bitcoin no mercado
        </div>
      </div>

      <div className="p-6 bg-(--card)/80 backdrop-blur-sm border border-(--border) rounded-2xl hover:border-(--primary)/50 transition-all duration-300">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-(--muted-foreground)">Volume 24h</span>
          <TrendingDown className="h-4 w-4 text-(--color-2)" />
        </div>
        <div className="text-2xl font-bold text-(--primary)">
          {data ? formatMarketCap(data.totalVolumeUsd24h) : "Loading..."}
        </div>
        <div className="text-xs text-(--muted-foreground) mt-2">
          Volume total negociado
        </div>
      </div>
    </div>
  );
};
