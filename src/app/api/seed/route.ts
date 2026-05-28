import { NextResponse } from "next/server";
import { db } from "../../../db";
import { markets, products, prices } from "../../../db/schema";

export async function GET() {
  try {
    // 1. Create a Product
    const newProduct = await db.insert(products).values({
      name: "Rice",
      category: "Grains",
      baseUnit: "50kg Bag",
    }).returning();

    // 2. Create another Market (You already have Wuse, let's add Utako)
    const newMarket = await db.insert(markets).values({
      name: "Utako Market",
      type: "OPEN_MARKET",
      region: "Abuja",
      latitude: "9.0631",
      longitude: "7.4414",
      isVerified: true,
    }).returning();

    // 3. Add Prices (Let's pretend Rice is ₦75,000 at market 1, and ₦82,000 at market 2)
    await db.insert(prices).values([
      {
        productId: newProduct[0].id,
        marketId: 1, // Assuming Wuse Market is ID 1
        price: "75000.00",
        source: "MANUAL_AGENT",
      },
      {
        productId: newProduct[0].id,
        marketId: newMarket[0].id, // Utako Market
        price: "82000.00",
        source: "SCRAPER",
      }
    ]);

    return NextResponse.json({ message: "Dummy data injected successfully!" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to seed data" }, { status: 500 });
  }
}