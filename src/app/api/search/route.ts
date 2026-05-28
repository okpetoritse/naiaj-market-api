import { NextResponse } from "next/server";
import { db } from "../../../db";
import { markets, products, prices } from "../../../db/schema";
import { eq, asc, ilike } from "drizzle-orm";

// The Haversine Formula: Calculates distance between two GPS coordinates in kilometers
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; 
}

// Helper function to convert degrees to radians
function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("item"); 
  
  // Grab the user's coordinates from the URL if they exist
  const userLat = searchParams.get("lat");
  const userLng = searchParams.get("lng");

  if (!query) {
    return NextResponse.json({ error: "Please provide an item to search for" }, { status: 400 });
  }

  try {
    const results = await db
      .select({
        productName: products.name,
        unit: products.baseUnit,
        marketName: markets.name,
        marketType: markets.type,
        price: prices.price,
        latitude: markets.latitude,
        longitude: markets.longitude,
      })
      .from(prices)
      .innerJoin(products, eq(prices.productId, products.id))
      .innerJoin(markets, eq(prices.marketId, markets.id))
      .where(ilike(products.name, `%${query}%`))
      .orderBy(asc(prices.price)); // We are still sorting by cheapest first

    // If the user provided their location, calculate the distance!
    if (userLat && userLng) {
      const uLat = parseFloat(userLat);
      const uLng = parseFloat(userLng);

      const resultsWithDistance = results.map((item) => {
        const distance = getDistanceFromLatLonInKm(
          uLat,
          uLng,
          parseFloat(item.latitude as string),
          parseFloat(item.longitude as string)
        );

        return {
          ...item,
          distanceKm: parseFloat(distance.toFixed(2)), // Keep it clean: e.g., 4.52 km
        };
      });

      return NextResponse.json(resultsWithDistance);
    }

    // If no user location is provided, just return the normal results
    return NextResponse.json(results);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}