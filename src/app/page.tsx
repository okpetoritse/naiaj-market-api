"use client";

import { useState } from "react";
import { Search, MapPin, TrendingDown, Navigation, Sparkles } from "lucide-react";

type MarketResult = {
  productName: string;
  unit: string;
  marketName: string;
  marketType: string;
  price: string;
  distanceKm?: number;
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MarketResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sortBy, setSortBy] = useState<"distance" | "price">("distance");

  const searchMarkets = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    setIsLoading(true);

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          fetchData(lat, lng);
        },
        (error) => {
          console.warn("Location denied", error);
          fetchData(); 
        }
      );
    } else {
      fetchData(); 
    }
  };

  const fetchData = async (lat?: number, lng?: number) => {
    try {
      let url = `/api/search?item=${query}`;
      if (lat && lng) url += `&lat=${lat}&lng=${lng}`;

      const res = await fetch(url);
      const data = await res.json();
      setResults(data);
    } catch (error) {
      console.error("Failed to fetch markets", error);
    } finally {
      setIsLoading(false);
    }
  };

  const sortedResults = [...results].sort((a, b) => {
    if (sortBy === "distance") {
      return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
    } else {
      return parseFloat(a.price) - parseFloat(b.price);
    }
  });

  return (
    // Deep dark gradient background
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-green-950 to-black text-white pb-20 font-sans selection:bg-green-500 selection:text-white">
      
      {/* Glassmorphism Header */}
      <header className="relative px-6 pt-16 pb-8 border-b border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl rounded-b-[2.5rem] z-10">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden rounded-b-[2.5rem] -z-10">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-green-500/20 rounded-full blur-[80px]"></div>
        </div>

        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="text-green-400" size={24} />
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-green-400 tracking-tight">
            NaijaMarket
          </h1>
        </div>
        <p className="text-gray-400 text-sm mb-8 font-medium">Real-time market intelligence in your pocket.</p>

        {/* Premium Neon Search Bar */}
        <form onSubmit={searchMarkets} className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-green-600 to-emerald-400 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
          <input
            type="text"
            placeholder="Search goods (e.g., Rice, Garri)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="relative w-full bg-black/40 border border-white/10 text-white placeholder-gray-500 py-4 pl-12 pr-24 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-400 backdrop-blur-sm transition-all"
          />
          <Search className="absolute left-4 top-4 text-gray-400 group-focus-within:text-green-400 transition-colors" size={20} />
          <button
            type="submit"
            disabled={isLoading}
            className="absolute right-2 top-2 bg-green-500 hover:bg-green-400 text-black px-5 py-2 rounded-xl text-sm font-bold transition-all shadow-[0_0_15px_rgba(34,197,94,0.4)] hover:shadow-[0_0_25px_rgba(34,197,94,0.6)]"
          >
            {isLoading ? "..." : "Scan"}
          </button>
        </form>
      </header>

      {/* Main Content Area */}
      <div className="px-6 mt-8 max-w-md mx-auto">
        {results.length > 0 && (
          <>
            {/* The Toggle Buttons - Dark Mode */}
            <div className="flex bg-black/40 backdrop-blur-md border border-white/10 p-1.5 rounded-2xl mb-8 shadow-inner">
              <button
                onClick={() => setSortBy("distance")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${
                  sortBy === "distance" 
                    ? "bg-white/10 text-green-400 shadow-[0_4px_12px_rgba(0,0,0,0.5)] border border-white/5" 
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <Navigation size={16} />
                Nearest
              </button>
              <button
                onClick={() => setSortBy("price")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${
                  sortBy === "price" 
                    ? "bg-white/10 text-green-400 shadow-[0_4px_12px_rgba(0,0,0,0.5)] border border-white/5" 
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <TrendingDown size={16} />
                Cheapest
              </button>
            </div>

            {/* Glassmorphism Results List */}
            <div className="space-y-4">
              {sortedResults.map((item, index) => (
                <div 
                  key={index} 
                  className="relative overflow-hidden bg-white/5 border border-white/10 backdrop-blur-xl p-5 rounded-3xl shadow-2xl flex justify-between items-center group hover:bg-white/10 transition-colors duration-300"
                >
                  {/* Subtle glow behind each card */}
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-green-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

                  {/* Left Side: Market Info */}
                  <div>
                    <h3 className="font-extrabold text-xl mb-1 text-white">{item.marketName}</h3>
                    <div className="flex items-center text-xs text-gray-400 gap-3">
                      <span className="flex items-center gap-1.5 bg-black/30 border border-white/5 px-2.5 py-1 rounded-lg">
                        <MapPin size={12} className="text-green-400" />
                        {item.distanceKm ? `${item.distanceKm} km` : "Unknown"}
                      </span>
                      <span className="opacity-75">{item.marketType.replace("_", " ")}</span>
                    </div>
                  </div>

                  {/* Right Side: Price */}
                  <div className="text-right">
                    <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-br from-green-300 to-emerald-500 tracking-tight">
                      ₦{parseFloat(item.price).toLocaleString()}
                    </p>
                    <p className="text-[11px] text-gray-500 uppercase tracking-wider font-bold mt-1">per {item.unit}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Empty State */}
        {results.length === 0 && !isLoading && (
          <div className="mt-32 flex flex-col items-center justify-center text-center opacity-40">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
              <Search size={32} className="text-green-500" />
            </div>
            <p className="text-lg font-medium text-white">Awaiting input.</p>
            <p className="text-sm text-gray-500 mt-1 max-w-[200px]">Enter a commodity to scan local market data.</p>
          </div>
        )}
      </div>
    </main>
  );
}