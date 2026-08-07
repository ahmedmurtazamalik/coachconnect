// @vitest-environment jsdom

import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LocationPicker, PublicLocationMap } from "@/src/components/location-map";

const leaflet = vi.hoisted(() => {
  let clickHandler: ((event: { latlng: { lat: number; lng: number } }) => void) | undefined;
  let tileErrorHandler: (() => void) | undefined;
  const mapInstance = {
    setView: vi.fn(), on: vi.fn(), remove: vi.fn(), invalidateSize: vi.fn(),
  };
  mapInstance.setView.mockReturnValue(mapInstance);
  mapInstance.on.mockImplementation((event: string, handler: typeof clickHandler) => {
    if (event === "click") clickHandler = handler;
    return mapInstance;
  });
  const layer = {
    addTo: vi.fn(() => layer),
    on: vi.fn((event: string, handler: () => void) => {
      if (event === "tileerror") tileErrorHandler = handler;
      return layer;
    }),
  };
  const marker = { addTo: vi.fn(() => marker), setLatLng: vi.fn() };
  return {
    map: vi.fn(() => mapInstance),
    tileLayer: vi.fn(() => layer),
    circleMarker: vi.fn(() => marker),
    click(latitude: number, longitude: number) { clickHandler?.({ latlng: { lat: latitude, lng: longitude } }); },
    failTiles() { tileErrorHandler?.(); },
    reset() {
      clickHandler = undefined;
      tileErrorHandler = undefined;
      vi.clearAllMocks();
      mapInstance.setView.mockReturnValue(mapInstance);
      mapInstance.on.mockImplementation((event: string, handler: typeof clickHandler) => {
        if (event === "click") clickHandler = handler;
        return mapInstance;
      });
      layer.addTo.mockReturnValue(layer);
      layer.on.mockImplementation((event: string, handler: () => void) => {
        if (event === "tileerror") tileErrorHandler = handler;
        return layer;
      });
      marker.addTo.mockReturnValue(marker);
    },
  };
});

vi.mock("leaflet", () => ({ map: leaflet.map, tileLayer: leaflet.tileLayer, circleMarker: leaflet.circleMarker }));

beforeEach(() => leaflet.reset());
afterEach(cleanup);

describe("LocationPicker", () => {
  it("renders an OpenStreetMap picker without an API key and does not invent coordinates", async () => {
    render(<LocationPicker />);
    expect(screen.getByLabelText("Select location on OpenStreetMap")).toBeTruthy();
    expect(screen.getByText(/OpenStreetMap contributors/)).toBeTruthy();
    expect(document.querySelector('input[name="latitude"]')).toBeNull();
    expect(document.querySelector('input[name="longitude"]')).toBeNull();
    await waitFor(() => expect(leaflet.tileLayer).toHaveBeenCalledWith(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      expect.objectContaining({ attribution: expect.stringContaining("https://www.openstreetmap.org/copyright") }),
    ));
  });

  it("stores coordinates selected by clicking the map", async () => {
    render(<LocationPicker />);
    await waitFor(() => expect(leaflet.map).toHaveBeenCalled());
    act(() => leaflet.click(30.2672, -97.7431));
    expect((document.querySelector('input[name="latitude"]') as HTMLInputElement).value).toBe("30.2672");
    expect((document.querySelector('input[name="longitude"]') as HTMLInputElement).value).toBe("-97.7431");
  });

  it("reports unavailable OpenStreetMap tiles", async () => {
    render(<LocationPicker />);
    await waitFor(() => expect(leaflet.tileLayer).toHaveBeenCalled());
    act(() => leaflet.failTiles());
    expect(screen.getByText(/map could not load/i)).toBeTruthy();
  });

  it("preserves an existing verified selection without inventing another point", () => {
    render(<LocationPicker latitude={31.52} longitude={74.36} />);
    expect((document.querySelector('input[name="latitude"]') as HTMLInputElement).value).toBe("31.52");
    expect((document.querySelector('input[name="longitude"]') as HTMLInputElement).value).toBe("74.36");
  });

  it("renders a public OpenStreetMap without an API key", () => {
    render(<PublicLocationMap latitude={31.52} longitude={74.36} label="Lahore" />);
    expect(screen.getByLabelText("Map of Lahore")).toBeTruthy();
    expect(screen.getByText(/OpenStreetMap contributors/)).toBeTruthy();
  });
});
