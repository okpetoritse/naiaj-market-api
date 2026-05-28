import { NextResponse } from "next/server";
import { db } from "../../../../db";
import { markets, products, prices } from "../../../../db/schema";
import { ilike } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    // 1. THE BOUNCER: Check the Secret Key
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.API_SECRET_KEY}`) {
      return NextResponse.json({ error: "Unauthorized access!" }, { status: 401 });
    }

    // 2. Parse the incoming data from Make.com
    const body = await request.json();
    const { marketName, productName, price } = body;

    if (!marketName || !productName || !price) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 3. Find the exact Product ID in the database (Case-insensitive)
    const productData = await db
      .select()
      .from(products)
      .where(ilike(products.name, `%${productName}%`)) // Added wildcards here!
      .limit(1);
      
    if (productData.length === 0) {
      return NextResponse.json({ error: `Product '${productName}' not found.` }, { status: 404 });
    }

    // 4. Find the exact Market ID in the database (Case-insensitive)
    const marketData = await db
      .select()
      .from(markets)
      .where(ilike(markets.name, `%${marketName}%`)) // Added wildcards here!
      .limit(1);
      
    if (marketData.length === 0) {
      return NextResponse.json({ error: `Market '${marketName}' not found.` }, { status: 404 });
    }

    // 5. Insert the brand new price into the database
    const newPriceEntry = await db.insert(prices).values({
      productId: productData[0].id,
      marketId: marketData[0].id,
      price: price.toString(),
      source: "MANUAL_AGENT", // Tagged so you know an agent sent it
    }).returning();

    return NextResponse.json({ 
      success: true, 
      message: `Successfully updated ${productData[0].name} at ${marketData[0].name} to ₦${price}`,
      data: newPriceEntry[0] 
    });

  } catch (error) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}