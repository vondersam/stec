"use client";
import { useState } from "react";
import Button from "react-bootstrap/Button";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import Row from "react-bootstrap/Row";

import SearchField from "./searchField";

export default function Search({ setRoutes }) {
  const [fromStops, setFromStops] = useState([]);
  const [toStops, setToStops] = useState([]);
  const [fromStop, setFromStop] = useState();
  const [toStop, setToStop] = useState();
  const [isLoading, setIsLoading] = useState(false);

  async function getRoutes() {
    if (!fromStop || !toStop) return;

    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        originId: fromStop.id ?? fromStop.SiteId ?? "",
        destId: toStop.id ?? toStop.SiteId ?? "",
      });

      if (fromStop.Lon && fromStop.Lat) {
        params.set("originLon", String(fromStop.Lon));
        params.set("originLat", String(fromStop.Lat));
      }
      if (toStop.Lon && toStop.Lat) {
        params.set("destLon", String(toStop.Lon));
        params.set("destLat", String(toStop.Lat));
      }

      const response = await fetch(`/api/routes?${params.toString()}`);
      const data = await response.json();
      setRoutes(data);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form action={getRoutes}>
      <Row>
        <Col sm={12} md={6}>
          <SearchField
            label="From"
            stops={fromStops}
            setStops={setFromStops}
            setStop={setFromStop}
          />
        </Col>
        <Col sm={12} md={6}>
          <SearchField
            label="To"
            stops={toStops}
            setStops={setToStops}
            setStop={setToStop}
          />
        </Col>
      </Row>
      <Row className="m-3">
        <Col className="text-center">
          <Button
            variant="primary"
            type="submit"
            disabled={isLoading}
            onClick={!isLoading ? getRoutes : null}
          >
            {isLoading ? "Loading…" : "Search"}
          </Button>
        </Col>
      </Row>
    </Form>
  );
}
