'use client';
import { APIProvider, Map, AdvancedMarker } from '@vis.gl/react-google-maps';

export default function RouteMap({ info }) {
  // Only origin position for now
  const origin = info?.[0];
  if (!origin) return null;

  const position = { lat: origin.originLat, lng: origin.originLon };
  const apiKey = process.env.NEXT_PUBLIC_MAPS_API_KEY;
  const mapId = process.env.NEXT_PUBLIC_MAPS_MAP_ID || undefined;

  if (!apiKey) {
    console.error('Google Maps missing NEXT_PUBLIC_MAPS_API_KEY');
    return null;
  }
  return (
    <>
      <APIProvider
        apiKey={apiKey}
        mapIds={mapId ? [mapId] : undefined}
      >
        <Map
          center={position}
          defaultZoom={12}
          gestureHandling={'greedy'}
          mapId={mapId}
          style={{ width: '100%', height: '150px' }}
        >
          <AdvancedMarker position={position} />
        </Map>
      </APIProvider>
    </>
  );
}
