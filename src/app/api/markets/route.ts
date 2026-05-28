import { NextResponse } from "next/server";
import { db } from "../../../db";
import { markets } from "../../../db/schema";

// GET: Fetch all markets from the database
export async function GET() {
  try {
    const allMarkets = await db.select().from(markets);
    return NextResponse.json(allMarkets);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch markets" }, { status: 500 });
  }
}

// POST: Add a new market to the database
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Insert the new market into Supabase and return the newly created row
    const newMarket = await db.insert(markets).values({
      name: body.name,
      type: body.type,
      region: body.region,
      latitude: body.latitude,
      longitude: body.longitude,
      isVerified: true, // We can default this to true if you are adding it yourself
    }).returning();

    return NextResponse.json(newMarket[0]);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create market" }, { status: 500 });
  }
}