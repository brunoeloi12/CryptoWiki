import { Header } from "../components/Header";
import { MarketOverview } from "../components/MarketOverview";
import { CryptoTable } from "../components/CryptoTable";

export function Home() {
  return (
    <div className="min-h-screen bg-(--background)">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <MarketOverview />
        <CryptoTable />
      </main>
    </div>
  );
}
