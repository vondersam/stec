import { type NextRequest } from "next/server";

function formatCoord(lon: string | null, lat: string | null) {
  if (!lon || !lat) return null;
  return `${lon}:${lat}:WGS84[dd.ddddd]`;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const originId = searchParams.get("originId");
  const destId = searchParams.get("destId");
  const originLat = searchParams.get("originLat");
  const originLon = searchParams.get("originLon");
  const destLat = searchParams.get("destLat");
  const destLon = searchParams.get("destLon");

  const originCoord = formatCoord(originLon, originLat);
  const destCoord = formatCoord(destLon, destLat);

  if ((!originId && !originCoord) || (!destId && !destCoord)) {
    return Response.json(
      { error: "origin and destination are required" },
      { status: 400 }
    );
  }

  const params = new URLSearchParams({
    type_origin: originCoord ? "coord" : "any",
    name_origin: originCoord ?? originId ?? "",
    type_destination: destCoord ? "coord" : "any",
    name_destination: destCoord ?? destId ?? "",
    calc_number_of_trips: "3",
    language: "en",
  });

  try {
    const url = `https://journeyplanner.integration.sl.se/v2/trips?${params.toString()}`;
    const res = await fetch(url);

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error("Trips API error", res.status, body.slice(0, 200));
      return Response.json(
        { error: "Failed to fetch routes", detail: body.slice(0, 200) },
        { status: res.status }
      );
    }

    const data = await res.json();
    return Response.json({ data });
  } catch (error) {
    return Response.json({ error: "Failed to fetch routes" }, { status: 500 });
  }
}
