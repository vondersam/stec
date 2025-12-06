import Row from 'react-bootstrap/Row';
import TripCard from './tripCard';

export default function TripList({ routes }) {
  const tripData = routes?.data;
  const journeys = tripData?.journeys || tripData?.Trip || [];

  const trips = journeys?.map((trip, idx) => {
    const key = trip.tripId || trip.journeyId || idx;
    return <TripCard key={key} trip={trip} />;
  });

  if (!journeys?.length) {
    console.log('TripList: no journeys to display', routes);
  }

  return <Row>{trips}</Row>;
}
