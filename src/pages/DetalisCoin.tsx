import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { formatMarketCap, formatPrice } from "../utils/formatters";
import { GetCoinDetail, GetCoinHistory, GetPriceChange } from "../api/api";
import { TrendingUp, TrendingDown, ExternalLink } from "lucide-react";
import { ArrowLeft } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  XAxis,
  YAxis,
  Tooltip,
  Area,
} from "recharts";

const RANGE_OPTIONS = [
  { label: "24h", value: "1" },
  { label: "7d", value: "7" },
  { label: "30d", value: "30" },
  { label: "90d", value: "90" },
  { label: "1a", value: "365" },
];

export function DetailsCoin() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedRange, setSelectedRange] = useState("7");

  const { data: coin, isLoading } = useQuery({
    queryKey: ["coin", id],
    queryFn: () => GetCoinDetail(id!),
  });

  const { data: chartData } = useQuery({
    queryKey: ["coin-chart", id, selectedRange],
    queryFn: () => GetCoinHistory(id!, selectedRange),
    enabled: !!id,
  });

  const { data: changes } = useQuery({
    queryKey: ["coin-changes", id],
    queryFn: async () => {
      const [d7, d30, d365] = await Promise.all([
        GetPriceChange(id!, "7"),
        GetPriceChange(id!, "30"),
        GetPriceChange(id!, "365"),
      ]);
      return { d7, d30, d365 };
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-(--backgound) flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-(--primary)" />
      </div>
    );
  }

  if (!coin) return null;

  const price = parseFloat(coin.priceUsd);
  const change24h = parseFloat(coin.changePercent24Hr ?? "0");
  const isPositive = change24h >= 0;

  const priceChanges = [
    { label: "24h", value: change24h },
    { label: "7d", value: changes?.d7 ?? null },
    { label: "30d", value: changes?.d30 ?? null },
    { label: "1a", value: changes?.d365 ?? null },
  ];

  const stats = [
    {
      label: "Market Cap",
      value: formatMarketCap(parseFloat(coin.marketCapUsd)),
    },
    {
      label: "Volume 24h",
      value: formatMarketCap(parseFloat(coin.volumeUsd24Hr)),
    },
    { label: "VWAP 24h", value: formatPrice(parseFloat(coin.vwap24Hr)) },
    {
      label: "Oferta Circulante",
      value: parseFloat(coin.supply).toLocaleString("pt-BR", {
        maximumFractionDigits: 0,
      }),
    },
    {
      label: "Oferta Máxima",
      value: coin.maxSupply
        ? parseFloat(coin.maxSupply).toLocaleString("pt-BR", {
            maximumFractionDigits: 0,
          })
        : "∞",
    },
    { label: "Rank", value: `#${coin.rank}` },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-(--card) border border-(--border) rounded-md px-3 py-2 text-sm shadow-md">
          <p className="text-(--muted-foreground) mb-1">{label}</p>
          <p className="font-semibold text-(--foreground)">
            {formatPrice(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-(--background)">
      <header className="border-b border-(--border) bg-(--card)/50 backdrop-blur-sm stricky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <button
            className="bg-(--secondary)/30 rounded-3xl py-2 px-2 hover:bg-(--secondary)/40 transition-all)"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="h-6 w-6 text-(--primary)" />
          </button>
          <div className="flex items-center gap-3">
            <img
              src={`https://assets.coincap.io/assets/icons/${coin.symbol.toLowerCase()}@2x.png`}
              alt={coin.name}
              className="w-10 h-10 rounded-full"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "https://assets.coincap.io/assets/icons/btc@2x.png";
              }}
            />
            <div>
              <h1 className="text-2xl font-bold text-(--foreground)">
                {coin.name}
              </h1>
              <span className="text-sm text-(--muted-foreground) upercase">
                {coin.symbol}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-end gap-4">
          <span className="text-4xl font-bold text-(--foreground)">
            {formatPrice(price)}
          </span>
          <div
            className={`flex items-center gap-1 text-lg font-semibold ${isPositive ? "text-(--color-1)" : "text-(--color-2)"}`}
          >
            {isPositive ? (
              <TrendingUp className="h-5 w-5" />
            ) : (
              <TrendingDown className="h-5 w-5" />
            )}
            {Math.abs(change24h).toFixed(2)}%
          </div>
        </div>

        <div className="flex flex-wrap gap-3 ">
          {priceChanges.map((pc) => (
            <div
              key={pc.label}
              className="px-4 py-2 bg-(--secondary)/20 border rounded-2xl border-(--border)"
            >
              <span className="text-xs text-(--muted-foreground) mr-2">
                {pc.label}
              </span>
              <span
                className={`text-sm font-semibold ${(pc.value ?? 0) > 0 ? "text-(--color-1)" : "text-(--color-2)"}`}
              >
                {pc.value !== null
                  ? `${pc.value > 0 ? "+" : ""}${pc.value.toFixed(2)}%`
                  : "..."}
              </span>
            </div>
          ))}
        </div>

        <div className="p-6 bg-(--card)/80 border border-(--border)">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-(--foreground)">
              Gráfico de preço
            </h2>
            <div className="flex gap-1">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setSelectedRange(opt.value)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    selectedRange === opt.value
                      ? "bg-(--primary) text-(--secondary)"
                      : "text-(--muted-foreground) hover:bg-(--muted)/20 hover:text-(--foreground)"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          {chartData && chartData.length > 0 && (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient
                    id="priceGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor={
                        isPositive ? "hsl(122, 100%, 50%)" : "hsl(0, 100%, 50%)"
                      }
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor={
                        isPositive ? "hsl(122, 100%, 50%)" : "hsl(0, 100%, 50%)"
                      }
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                  interval={"preserveStartEnd"}
                />
                <YAxis
                  domain={["auto", "auto"]}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => formatPrice(v)}
                  width={80}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type={"monotone"}
                  dataKey="price"
                  stroke={
                    isPositive ? "hsl(122, 100%, 50%)" : "hsl(0, 100%, 50%)"
                  }
                  fill="url(#priceGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="p-6 bg-(--card)/80 border border-(--border)">
          <h2 className="text-lg font-semibold text-(--foreground) mb-4">
            Estatísticas
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="space-y-1">
                <div className="text-xs text-(--muted-foreground)">
                  {stat.label}
                </div>
                <div className="text-sm font-semibold text-(--foreground)">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {coin.explorer && (
          <div className="p-6 bg-(--card)/80 border border-(--border))">
            <h2 className="text-lg font-semibold text-(--foreground) mb-4">
              Links
            </h2>
            <a
              href={coin.explorer}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center w-25 gap-2 px-3 py-1.5 text-(--primary) rounded-md border border-(--border) text-sm hover:bg-(--muted)/20 transition-colors"
            >
              <ExternalLink className="h-4 w-4" /> Explorer
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
