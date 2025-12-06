import calculateDistance from './calculateDistance';
import calculateEmissions from './calculateEmissions';

interface TripInfo {
  origin: string;
  destination: string;
  originLon: number;
  originLat: number;
  destinationLon: number;
  destinationLat: number;
  distanceKm: number;
  emissions: number;
  transportType: string;
  tranportLine: string;
}

export default function getTripInfo(trip: any): TripInfo[] {
  let tripInfo: TripInfo[] = [];

  // Legacy v1 trips with LegList
  if (trip?.LegList?.Leg) {
    for (const tripSection of trip.LegList.Leg) {
      if (tripSection.hasOwnProperty('Product')) {
        const distance = calculateDistance(
          tripSection.Origin.lat,
          tripSection.Origin.lon,
          tripSection.Destination.lat,
          tripSection.Destination.lon
        );
        const transportType = tripSection.Product.catOut.trim().toLowerCase();
        const emissions = calculateEmissions(distance, transportType);
        const tripSectionInfo: TripInfo = {
          origin: tripSection.Origin.name,
          destination: tripSection.Destination.name,
          originLon: tripSection.Origin.lon,
          originLat: tripSection.Origin.lat,
          destinationLon: tripSection.Destination.lon,
          destinationLat: tripSection.Destination.lat,
          distanceKm: distance,
          emissions: emissions,
          transportType: transportType,
          tranportLine: tripSection.Product.line
        };
        tripInfo.push(tripSectionInfo);
      }
    }
    return tripInfo;
  }

  // Journeyplanner v2 shape: trip.legs
  if (Array.isArray(trip?.legs)) {
    for (const leg of trip.legs) {
      const productClass = leg?.transportation?.product?.class;
      // skip footpaths and undefined transportation legs
      if (!leg.transportation || productClass === 99 || productClass === 100) {
        continue;
      }

      const originCoord = leg.origin?.coord || [];
      const destCoord = leg.destination?.coord || [];
      const [originLat, originLon] = originCoord;
      const [destLat, destLon] = destCoord;

      if (
        typeof originLat !== 'number' ||
        typeof originLon !== 'number' ||
        typeof destLat !== 'number' ||
        typeof destLon !== 'number'
      ) {
        continue;
      }

      const distance = calculateDistance(originLat, originLon, destLat, destLon);
      const transportType =
        leg.transportation?.product?.name?.toLowerCase() ||
        leg.transportation?.name?.toLowerCase() ||
        'unknown';
      const emissions = calculateEmissions(distance, transportType);
      const tripSectionInfo: TripInfo = {
        origin: leg.origin?.name || 'Unknown origin',
        destination: leg.destination?.name || 'Unknown destination',
        originLon,
        originLat,
        destinationLon: destLon,
        destinationLat: destLat,
        distanceKm: distance,
        emissions: emissions,
        transportType,
        tranportLine:
          leg.transportation?.disassembledName ||
          leg.transportation?.number ||
          leg.transportation?.name ||
          ''
      };
      tripInfo.push(tripSectionInfo);
    }
  }

  return tripInfo;
}
