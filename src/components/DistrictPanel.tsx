'use client';

import { X } from 'lucide-react';
import { DistrictProps, computeProjectedMargin, computeWarLive, formatPVI, termCount, ProjectionParams } from '@/lib/projections';
import { colorForMargin, categoryForMargin, formatMargin } from '@/lib/colors';

interface Props {
  district: DistrictProps | null;
  params: ProjectionParams;
  onClose: () => void;
}

function Row({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="flex justify-between items-start py-2.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{label}</span>
      <div className="text-right">
        <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>{value}</div>
        {sub && <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginTop: 1 }}>{sub}</div>}
      </div>
    </div>
  );
}

function WARSparkline({ war22, war24, warLive }: { war22: number; war24: number; warLive: number }) {
  const vals = [war22, war24, warLive];
  const minV = Math.min(...vals) - 1;
  const maxV = Math.max(...vals) + 1;
  const range = maxV - minV || 1;
  const w = 120, h = 40, pad = 6;
  const xs = [pad, w / 2, w - pad];
  const ys = vals.map(v => h - pad - ((v - minV) / range) * (h - 2 * pad));
  const path = `M ${xs[0]} ${ys[0]} L ${xs[1]} ${ys[1]} L ${xs[2]} ${ys[2]}`;

  return (
    <svg width={w} height={h} style={{ overflow: 'visible' }}>
      <path d={path} stroke="rgba(255,255,255,0.25)" strokeWidth={1.5} fill="none" />
      {xs.map((x, i) => (
        <g key={i}>
          <circle cx={x} cy={ys[i]} r={3} fill={i === 2 ? '#7799DD' : 'rgba(255,255,255,0.4)'} />
          <text x={x} y={h} textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize={9}>
            {['22', '24', '26'][i]}
          </text>
          <text x={x} y={ys[i] - 6} textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize={9}>
            {vals[i].toFixed(1)}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function DistrictPanel({ district, params, onClose }: Props) {
  if (!district) return null;

  const projMargin = computeProjectedMargin(district, params);
  const warLive = computeWarLive(district, params.lambda);
  const category = categoryForMargin(projMargin);
  const color = colorForMargin(projMargin);
  const terms = termCount(district.first_elected);

  const partyColor = district.party === 'D' ? '#5577BB' : district.party === 'R' ? '#CC4433' : '#888';
  const isOpen = district.open_seat_flag;

  return (
    <div
      className="absolute top-0 right-0 bottom-0 z-20 flex flex-col overflow-hidden"
      style={{
        width: 280,
        background: 'rgba(13,13,17,0.94)',
        backdropFilter: 'blur(16px)',
        borderLeft: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 pt-4 pb-3 shrink-0"
        style={{ borderBottom: `2px solid ${color}` }}
      >
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.5, color: 'white' }}>
            {district.district}
          </div>
          <div
            className="inline-block mt-1 px-2 py-0.5 rounded"
            style={{ fontSize: 11, fontWeight: 600, background: color, color: projMargin > -5 && projMargin < 15 ? '#222' : 'white' }}
          >
            {category}
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 transition-colors"
          style={{ color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.06)' }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-5 py-4">

        {/* Incumbent */}
        <div className="mb-4 p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }}>
          {isOpen ? (
            <div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginBottom: 4 }}>OPEN SEAT</div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
                {district.open_seat_reason?.replace(/_/g, ' ') || 'Seat is open'}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div
                className="flex items-center justify-center rounded-full shrink-0"
                style={{ width: 36, height: 36, background: partyColor, fontSize: 14, fontWeight: 700, color: 'white' }}
              >
                {(district.incumbent_name ?? '?').charAt(0)}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>
                  {district.incumbent_name ?? 'Unknown'}
                </div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
                  {district.party ?? '?'}
                  {terms && ` · ${terms === 1 ? '1st term' : `${terms} terms`}`}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Stats */}
        <div>
          <Row
            label="2026 Projection"
            value={
              <span style={{ color: projMargin >= 0 ? '#7799DD' : '#DD7766' }}>
                {formatMargin(projMargin)}
              </span>
            }
          />
          <Row label="PVI (2024)" value={district.pvi_label} />
          <Row label="Pres 2024" value={formatMargin(district.pres24)} />
          <Row
            label="NPV Adjustment"
            value={params.npv === 0 ? 'None' : formatMargin(params.npv)}
          />

          {/* Projection breakdown */}
          <div className="mt-3 mb-2" style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', letterSpacing: 0.6, textTransform: 'uppercase' }}>
            Projection Breakdown
          </div>
          <div className="p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)', fontSize: 12 }}>
            {[
              ['Pres 2024', district.pres24],
              ['+ NPV swing', params.npv],
              ['− WAR adj', -(warLive * params.warScale)],
            ].map(([label, val]) => (
              <div key={label as string} className="flex justify-between py-0.5">
                <span style={{ color: 'rgba(255,255,255,0.4)' }}>{label as string}</span>
                <span style={{ fontVariantNumeric: 'tabular-nums', color: 'rgba(255,255,255,0.7)' }}>
                  {(val as number) >= 0 ? '+' : ''}{(val as number).toFixed(1)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-1.5 mt-1" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <span style={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>Total</span>
              <span style={{ fontWeight: 700, color: projMargin >= 0 ? '#7799DD' : '#DD7766', fontVariantNumeric: 'tabular-nums' }}>
                {projMargin >= 0 ? '+' : ''}{projMargin.toFixed(1)}
              </span>
            </div>
          </div>
        </div>

        {/* WAR Sparkline */}
        {!isOpen && district.war_2024 != null && (
          <div className="mt-4">
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 10 }}>
              WAR Trend
            </div>
            <WARSparkline
              war22={district.war_2022 ?? district.war_2024 ?? 0}
              war24={district.war_2024 ?? 0}
              warLive={warLive}
            />
          </div>
        )}
      </div>
    </div>
  );
}
