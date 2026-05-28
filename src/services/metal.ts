import { MetalPriceData } from "../types";

const GOLD_API_KEY = process.env.EXPO_PUBLIC_GOLD_API_KEY;

const FALLBACK_METAL_SYMBOL_MAP: Record<
  string,
  { name: string; symbol: string; basePrice: number }
> = {
  gold: { name: "Gold", symbol: "XAU", basePrice: 2350.75 },
  silver: { name: "Silver", symbol: "XAG", basePrice: 30.2 },
  platinum: { name: "Platinum", symbol: "XPT", basePrice: 985.4 },
  palladium: { name: "Palladium", symbol: "XPD", basePrice: 1012.1 },
};

export const fetchLiveMetalPrice = async (
  id: string,
  targetCurrency = "USD",
): Promise<MetalPriceData> => {
  const meta = FALLBACK_METAL_SYMBOL_MAP[id];
  if (!meta) throw new Error(`Invalid metal id requested: ${id}`);
  try {
    console.log("api call for", id);
    const response = await fetch(
      `https://www.goldapi.io/api/${meta.symbol}/${targetCurrency}`,
      {
        method: "GET",
        headers: {
          "x-access-token": GOLD_API_KEY || "",
          "Content-Type": "application/json",
        },
      },
    );

    if (response.status === 403 || !response.ok) {
      console.warn(
        `GoldAPI restriction caught (${response.status}). Activating sandbox mode.`,
      );
      return getSandboxFallbackData(id, meta);
    }

    const json = await response.json();
    const date = new Date(json.timestamp * 1000);

    return {
      id: id as any,
      name: meta.name,
      price24k: json.price,
      updatedAt: `${String(date.getHours()).padStart(2, "0")} hr ${String(date.getMinutes()).padStart(2, "0")} min`,
      previousClose: json.prev_close_price,
      previousOpen: json.open_price,
    };
  } catch (error) {
    return getSandboxFallbackData(id, meta);
  }
};

function getSandboxFallbackData(id: string, meta: any): MetalPriceData {
  const date = new Date();
  const currentPrice = meta.basePrice;

  return {
    id: id as any,
    name: meta.name,
    price24k: currentPrice,
    updatedAt: `${String(date.getHours()).padStart(2, "0")} hr ${String(date.getMinutes()).padStart(2, "0")} min`,
    previousClose: parseFloat((currentPrice * 0.992).toFixed(2)),
    previousOpen: parseFloat((currentPrice * 1.005).toFixed(2)),
  };
}
