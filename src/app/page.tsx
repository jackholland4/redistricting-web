'use client';

import { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/Sidebar';
import DistrictPanel from '@/components/DistrictPanel';
import SeatCountBar from '@/components/SeatCountBar';
import { DistrictProps, ProjectionParams } from '@/lib/projections';
import type { ColorMode } from '@/lib/colors';

// Dynamic import to prevent SSR of MapLibre GL
const MapView = dynamic(() => import('@/components/MapView'), { ssr: false });

export default function Home() {
  const [geojson, setGeojson] = useState<any>(null);
  const [npv, setNpv] = useState(0);
  const [warEnabled, setWarEnabled] = useState(true);
  const [warScale, setWarScale] = useState(1);
  const [lambda, setLambda] = useState(0.5);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictProps | null>(null);
  const [seats, setSeats] = useState({ dem: 0, rep: 0, tossup: 0 });
  const [colorMode, setColorMode] = useState<ColorMode>('margin');

  useEffect(() => {
    fetch('/data/districts.geojson')
      .then((r) => r.json())
      .then(setGeojson);
  }, []);

  const params: ProjectionParams = useMemo(() => ({
    npv,
    warScale: warEnabled ? warScale : 0,
    lambda,
  }), [npv, warEnabled, warScale, lambda]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Map — full bleed background */}
      <MapView
        geojson={geojson}
        params={params}
        colorMode={colorMode}
        selectedDistrict={selectedDistrict?.district ?? null}
        onDistrictClick={setSelectedDistrict}
        onSeatCountUpdate={(d, r, t) => setSeats({ dem: d, rep: r, tossup: t })}
      />

      {/* Left sidebar */}
      <Sidebar
        npv={npv}
        onNpvChange={setNpv}
        warEnabled={warEnabled}
        onWarToggle={setWarEnabled}
        warScale={warScale}
        onWarScaleChange={setWarScale}
        lambda={lambda}
        onLambdaChange={setLambda}
        colorMode={colorMode}
        onColorModeChange={setColorMode}
      />

      {/* Right district panel */}
      {selectedDistrict && (
        <DistrictPanel
          district={selectedDistrict}
          params={params}
          onClose={() => setSelectedDistrict(null)}
        />
      )}

      {/* Bottom seat count bar */}
      {seats.dem + seats.rep > 0 && (
        <SeatCountBar dem={seats.dem} rep={seats.rep} tossup={seats.tossup} />
      )}

      {/* Loading overlay */}
      {!geojson && (
        <div
          className="absolute inset-0 flex items-center justify-center z-50"
          style={{ background: '#0d0d11' }}
        >
          <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, letterSpacing: 0.5 }}>
            Loading districts…
          </div>
        </div>
      )}
    </div>
  );
}
