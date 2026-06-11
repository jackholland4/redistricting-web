'use client';

import { useEffect, useCallback, useState, useRef } from 'react';
import Map, { Source, Layer, Popup, MapLayerMouseEvent, MapRef } from 'react-map-gl/maplibre';
import type { FillLayer, LineLayer } from 'react-map-gl/maplibre';
import { colorForMargin, borderForMargin, colorForWin, colorForWinFlip, borderForWin, ColorMode } from '@/lib/colors';
import { computeProjectedMargin, DistrictProps, ProjectionParams, countSeats } from '@/lib/projections';

interface GeoFeature {
  type: 'Feature';
  geometry: object;
  properties: DistrictProps;
}

interface HoverInfo {
  lngLat: [number, number];
  props: DistrictProps & { _margin: number };
}

interface Props {
  geojson: { type: string; features: GeoFeature[] } | null;
  params: ProjectionParams;
  colorMode: ColorMode;
  selectedDistrict: string | null;
  onDistrictClick: (props: DistrictProps) => void;
  onSeatCountUpdate: (d: number, r: number, t: number) => void;
}

function isFlip(party: string | null, margin: number): boolean {
  if (party === 'D' && margin < -1) return true;
  if (party === 'R' && margin > 1)  return true;
  return false;
}

function buildColoredGeoJSON(features: GeoFeature[], params: ProjectionParams, colorMode: ColorMode, selected: string | null) {
  const borderFn = colorMode === 'win' ? borderForWin : borderForMargin;
  return {
    type: 'FeatureCollection' as const,
    features: features.map((f) => {
      const margin = computeProjectedMargin(f.properties, params);
      const flip = isFlip(f.properties.party, margin) ? 1 : 0;
      let color: string;
      if (colorMode === 'win') {
        color = flip ? colorForWinFlip(margin) : colorForWin(margin);
      } else {
        color = colorForMargin(margin);
      }
      return {
        ...f,
        properties: {
          ...f.properties,
          _color: color,
          _border: borderFn(margin),
          _selected: f.properties.district === selected ? 1 : 0,
          _margin: margin,
          _flip: flip,
        },
      };
    }),
  };
}

const fillLayer: FillLayer = {
  id: 'districts-fill',
  type: 'fill',
  source: 'districts',
  paint: {
    'fill-color': ['get', '_color'],
    'fill-opacity': ['case', ['==', ['get', '_selected'], 1], 0.95, 0.82],
  },
};

const outlineLayer: LineLayer = {
  id: 'districts-outline',
  type: 'line',
  source: 'districts',
  paint: {
    'line-color': ['case', ['==', ['get', '_selected'], 1], '#ffffff', '#000000'],
    'line-width': ['case', ['==', ['get', '_selected'], 1], 2, 0.6],
    'line-opacity': ['case', ['==', ['get', '_selected'], 1], 1, 0.45],
  },
};

export default function MapView({ geojson, params, colorMode, selectedDistrict, onDistrictClick, onSeatCountUpdate }: Props) {
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);
  const mapRef = useRef<MapRef>(null);

  const coloredData = geojson
    ? buildColoredGeoJSON(geojson.features as GeoFeature[], params, colorMode, selectedDistrict)
    : null;

  useEffect(() => {
    if (!geojson) return;
    const { dem, rep, tossup } = countSeats(geojson.features as GeoFeature[], params);
    onSeatCountUpdate(dem, rep, tossup);
  }, [geojson, params]);

  const onMouseMove = useCallback((e: MapLayerMouseEvent) => {
    const f = e.features?.[0];
    if (!f) { setHoverInfo(null); return; }
    setHoverInfo({
      lngLat: [e.lngLat.lng, e.lngLat.lat],
      props: f.properties as DistrictProps & { _margin: number },
    });
  }, []);

  const onMouseLeave = useCallback(() => setHoverInfo(null), []);

  const onClick = useCallback((e: MapLayerMouseEvent) => {
    const f = e.features?.[0];
    if (f) onDistrictClick(f.properties as DistrictProps);
  }, [onDistrictClick]);

  return (
    <Map
      ref={mapRef}
      initialViewState={{ longitude: -97, latitude: 38, zoom: 3.8 }}
      style={{ width: '100%', height: '100%' }}
      mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
      interactiveLayerIds={['districts-fill']}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      cursor={hoverInfo ? 'pointer' : 'grab'}
    >
      {coloredData && (
        <Source id="districts" type="geojson" data={coloredData}>
          <Layer {...fillLayer} />
          <Layer {...outlineLayer} />
        </Source>
      )}

      {hoverInfo && (
        <Popup
          longitude={hoverInfo.lngLat[0]}
          latitude={hoverInfo.lngLat[1]}
          closeButton={false}
          closeOnClick={false}
          offset={8}
          anchor="bottom"
        >
          <div style={{ padding: '2px 4px' }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 3 }}>
              {hoverInfo.props.district}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
              {hoverInfo.props.incumbent_name ?? 'Open Seat'} · {hoverInfo.props.party ?? ''}
            </div>
            <div style={{
              fontSize: 13, fontWeight: 600, marginTop: 5,
              color: hoverInfo.props._margin >= 0 ? '#7799DD' : '#DD7766',
            }}>
              {hoverInfo.props._margin >= 0 ? 'D+' : 'R+'}{Math.abs(hoverInfo.props._margin).toFixed(1)}
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>
              {hoverInfo.props.pvi_label}
            </div>
          </div>
        </Popup>
      )}
    </Map>
  );
}
