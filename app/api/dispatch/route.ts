import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { dep, arr } = await req.json();
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  // 1. Google Distance Matrix (Trafic)
  const distRes = await fetch(`https://maps.googleapis.com/maps/api/distancematrix/json?origins=${dep}&destinations=${arr}&departure_time=now&key=${key}`);
  const distData = await distRes.json();
  
  // 2. Geocoding (Quartier)
  const geoRes = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${dep}&key=${key}`);
  const geoData = await geoRes.json();
  const quartier = geoData.results[0]?.address_components.find((c: any) => c.types.includes("sublocality_level_1"))?.long_name;

  return NextResponse.json({
    distance: distData.rows[0].elements[0].distance.value / 1000,
    quartier: quartier || "Zone Logistique",
    optimalDriverId: "ID_SIMULE_SELON_TRAFIC" // Logique métier à adapter
  });
}