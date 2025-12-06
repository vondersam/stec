'use client';
import { useState } from 'react';

import Search from './components/search';
import TripList from './components/tripList';

export default function Home() {
  const [routes, setRoutes] = useState();
  return (
    <>
      <h1 className="mb-4">Stockholm Transport Emissions Calculator</h1>
      <Search setRoutes={setRoutes} />
      <TripList routes={routes} />
    </>
  );
}
