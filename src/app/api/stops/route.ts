import { type NextRequest } from 'next/server';

type StopFinderLocation = {
  name?: string;
  id?: string;
  coord?: [number, number];
  properties?: { stopId?: string };
  parent?: { name?: string };
};

type StopsPayload =
  | { locations?: StopFinderLocation[] }
  | { stop_groups?: unknown[] }
  | unknown[];

function mapStops(data: StopsPayload) {
  if (Array.isArray((data as any)?.locations)) {
    return (data as any).locations.map((loc: StopFinderLocation) => ({
      Name: loc.name ?? '',
      SiteId: String(loc.properties?.stopId ?? loc.id ?? ''),
      id: loc.id ?? '',
      Lat: loc.coord?.[0],
      Lon: loc.coord?.[1],
      parentName: loc.parent?.name ?? ''
    }));
  }

  // Trafiklab Stop Lookup (legacy) shape
  if (Array.isArray((data as any)?.stop_groups)) {
    return (data as any).stop_groups.map((item: any) => ({
      Name: item.name ?? '',
      SiteId: String(item.id ?? ''),
      id: item.id ?? '',
      Lat: undefined,
      Lon: undefined
    }));
  }

  if (Array.isArray(data)) {
    return data.map((item: any) => ({
      Name: item.name ?? item.Name ?? '',
      SiteId: String(item.properties?.stopId ?? item.gid ?? item.id ?? ''),
      id: item.gid ?? item.id ?? '',
      Lat: item.lat ?? item.Lat ?? item.coord?.[0],
      Lon: item.lon ?? item.Lon ?? item.coord?.[1]
    }));
  }

  return [];
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('name');

  if (!query) {
    return Response.json({ data: [] }, { status: 400 });
  }

  const endpoints = [
    {
      url: `https://journeyplanner.integration.sl.se/v2/stop-finder?${new URLSearchParams(
        {
          name_sf: query,
          type_sf: 'any',
          any_obj_filter_sf: '2',
          maxNo: '10'
        }
      ).toString()}`,
      label: 'journeyplanner-v2-stop-finder'
    }
  ];

  const errors: Array<{ url: string; status?: number; body?: string }> = [];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint.url);

      if (!res.ok) {
        const body = await res.text().catch(() => '');
        errors.push({ url: endpoint.url, status: res.status, body: body.slice(0, 200) });
        continue;
      }

      const contentType = res.headers.get('content-type');
      if (!contentType?.includes('application/json')) {
        const body = await res.text().catch(() => '');
        errors.push({ url: endpoint.url, status: 502, body: body.slice(0, 200) });
        continue;
      }

      const data = (await res.json()) as StopsPayload;
      const mapped = mapStops(data);

      return Response.json({ data: mapped ?? [] });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown error';
      errors.push({ url: endpoint.url, body: message });
      console.error('Stops API fetch failed', endpoint.url, error);
    }
  }

  console.error('Stops API all endpoints failed', errors);
  return Response.json(
    { error: 'Failed to fetch stops', detail: errors },
    { status: 502 }
  );
}
