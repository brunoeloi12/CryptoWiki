import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { TrendingUp, TrendingDown } from "lucide-react";
import { formatPrice, formatMarketCap } from "../utils/formatters";
import type { CoinsProps } from "../hooks/use-Crypto-data";
import { GetCoins } from "../api/api";

export const CryptoTable = () => {
  const [data, setData] = useState<CoinsProps[] | null>(null);
  const [countCoins, setCountCoins] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();
  const LIMIT = 10;

  useEffect(() => {
    const offset = (countCoins - 1) * LIMIT;
    GetCoins(LIMIT, offset).then((result) => {
      if (Array.isArray(result)) setData(result);

      if (result.length < LIMIT) {
        setHasMore(false);
        setTotalPages(countCoins);
      } else {
        setHasMore(true);
        setTotalPages((prev) => Math.max(prev, countCoins + 1));
      }
    });
  }, [countCoins]);

  const getPageNumbers = () => {
    const pages: number[] = [];
    const delta = 2;
    const start = Math.max(1, countCoins - delta);
    const end = Math.min(totalPages, countCoins + delta);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };

  return (
    <div className="p-6 bg-(--card)/80 backdrop-blur-sm border border-(--border) rounded-2xl overflow-hidden">
      <h2 className="text-xl font-bold mb-4 text-foreground">
        Top 50 Criptomoedas
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-(--border)">
              <th className="text-left py-3 px-2 text-sm font-semibold text-(--muted-foreground)">
                #
              </th>
              <th className="text-left py-3 px-2 text-sm font-semibold text-(--muted-foreground)">
                Moeda
              </th>
              <th className="text-right py-3 px-2 text-sm font-semibold text-(--muted-foreground)">
                Preço
              </th>
              <th className="text-right py-3 px-2 text-sm font-semibold text-(--muted-foreground)">
                24h %
              </th>
              <th className="text-right py-3 px-2 text-sm font-semibold text-(--muted-foreground)">
                Market Cap
              </th>
              <th className="text-right py-3 px-2 text-sm font-semibold text-(--muted-foreground)">
                Volume
              </th>
            </tr>
          </thead>

          <tbody>
            {data?.map((coin) => {
              const change = parseFloat(coin.changePercent24Hr ?? "0");
              const isPositive = change > 0;

              return (
                <tr
                  key={coin.id}
                  className="border-b border-(--border)/50 hover:bg-(--muted)/20 transition-colors cursor-pointer"
                  onClick={() => navigate(`/coin/${coin.id}`)}
                >
                  <td className="py-4 px-2 text-sm text-(--muted-foreground)">
                    {coin.rank}
                  </td>
                  <td className="py-4 px-2">
                    <div className="flex items-center gap-3">
                      <img
                        src={`https://assets.coincap.io/assets/icons/${coin.symbol.toLowerCase()}@2x.png`}
                        alt={coin.name}
                        className="w-8 h-8 rounded-full"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://assets.coincap.io/assets/icons/btc@2x.png";
                        }}
                      />
                      <div>
                        <div className="font-semibold text-(--foreground)">
                          {coin.name}
                        </div>
                        <div className="text-xs text-(--muted-foreground) uppercase">
                          {coin.symbol}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2 text-right font-semibold text-(--foreground)">
                    {formatPrice(parseFloat(coin.priceUsd))}
                  </td>
                  <td className="py-4 px-2 text-right">
                    <div
                      className={`flex items-center justify-end gap-1 font-semibold ${
                        isPositive ? "text-(--color-1)" : "text-(--color-2)"
                      }`}
                    >
                      {isPositive ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                      {Math.abs(change).toFixed(2)}%
                    </div>
                  </td>
                  <td className="py-4 px-2 text-right text-(--foreground)">
                    {formatMarketCap(parseFloat(coin.marketCapUsd))}
                  </td>
                  <td className="py-4 px-2 text-right text-(--foreground)">
                    {formatMarketCap(parseFloat(coin.volumeUsd24Hr))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-center gap-2 mt-6">
        {countCoins > 3 && (
          <>
            <button
              onClick={() => setCountCoins(1)}
              className="px-3 py-1 text-(--primary) rounded-md border border-(--border) text-sm hover:bg-(--muted)/20 transition-colors"
            >
              1
            </button>
            <span className="text-(--muted-foreground)">...</span>
          </>
        )}

        <button
          onClick={() => setCountCoins((p) => Math.max(1, p - 1))}
          disabled={countCoins === 1}
          className="px-3 py-1 rounded-md border border-(--border) text-(--primary) text-sm hover:bg-(--muted)/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Anterior
        </button>

        {getPageNumbers().map((pageNumber) => (
          <button
            key={pageNumber}
            onClick={() => setCountCoins(pageNumber)}
            className={`px-3 py-1 text-(--primary) rounded-md border text-sm transition-colors ${
              countCoins === pageNumber
                ? "bg-primary text-(--primary) border-(--primary)"
                : "border-(--border) hover:bg-(--muted)/20"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        <button
          onClick={() => setCountCoins((p) => p + 1)}
          className="px-3 py-1 rounded-md text-(--primary) border border-(--border) text-sm hover:bg-(--muted)/20 transition-colors"
        >
          Proximo
        </button>

        {hasMore === false && countCoins < totalPages && (
          <>
            <span className="text-(--primary)">...</span>
            <button
              onClick={() => setCountCoins(totalPages)}
              className="px-3 py-1 text-(--primary) rounded-md border border-(--border) text-sm hover:bg-(--muted)/20 transition-colors"
            >
              {totalPages}
            </button>
          </>
        )}
      </div>

      <p className="text-center text-xs text-(--muted-foreground) mt-2">
        Página {countCoins} — moedas {(countCoins - 1) * LIMIT + 1} a{" "}
        {(countCoins - 1) * LIMIT + (data?.length ?? 0)}
      </p>
    </div>
  );
};
