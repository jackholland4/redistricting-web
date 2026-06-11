'use client';

import * as Slider from '@radix-ui/react-slider';
import * as Switch from '@radix-ui/react-switch';
import { formatMargin, ColorMode } from '@/lib/colors';

interface Props {
  npv: number;
  onNpvChange: (v: number) => void;
  warEnabled: boolean;
  onWarToggle: (v: boolean) => void;
  warScale: number;
  onWarScaleChange: (v: number) => void;
  lambda: number;
  onLambdaChange: (v: number) => void;
  colorMode: ColorMode;
  onColorModeChange: (m: ColorMode) => void;
}

function SliderRow({
  label, value, min, max, step, onChange, format,
}: {
  label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; format: (v: number) => string;
}) {
  return (
    <div>
      <div className="flex justify-between mb-2" style={{ fontSize: 12 }}>
        <span style={{ color: 'rgba(255,255,255,0.5)', letterSpacing: 0.3, textTransform: 'uppercase', fontSize: 11 }}>
          {label}
        </span>
        <span style={{ color: 'rgba(255,255,255,0.9)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
          {format(value)}
        </span>
      </div>
      <Slider.Root
        min={min} max={max} step={step} value={[value]}
        onValueChange={([v]) => onChange(v)}
        className="relative flex items-center select-none touch-none w-full"
        style={{ height: 20 }}
      >
        <Slider.Track
          className="relative grow rounded-full"
          style={{ height: 3, background: 'rgba(255,255,255,0.1)' }}
        >
          <Slider.Range className="absolute h-full rounded-full" style={{ background: 'rgba(255,255,255,0.35)' }} />
        </Slider.Track>
        <Slider.Thumb
          className="block rounded-full outline-none"
          style={{
            width: 14, height: 14,
            background: 'white',
            boxShadow: '0 1px 6px rgba(0,0,0,0.5)',
            cursor: 'grab',
          }}
        />
      </Slider.Root>
    </div>
  );
}

export default function Sidebar({
  npv, onNpvChange,
  warEnabled, onWarToggle,
  warScale, onWarScaleChange,
  lambda, onLambdaChange,
  colorMode, onColorModeChange,
}: Props) {
  const npvLabel = npv === 0 ? 'Even' : npv > 0 ? `D+${npv.toFixed(1)}` : `R+${Math.abs(npv).toFixed(1)}`;

  return (
    <div
      className="absolute top-0 left-0 bottom-0 z-20 flex flex-col"
      style={{
        width: 260,
        background: 'rgba(13,13,17,0.9)',
        backdropFilter: 'blur(16px)',
        borderRight: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* Header */}
      <div className="px-5 pt-5 pb-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.5, color: 'rgba(255,255,255,0.9)' }}>
          DISTRICTS EXPLORER
        </div>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>
          2026 Congressional Map
        </div>
      </div>

      {/* View toggle */}
      <div className="px-5 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div
          className="flex"
          style={{
            background: 'rgba(255,255,255,0.06)',
            borderRadius: 8,
            padding: 3,
            gap: 3,
          }}
        >
          {(['margin', 'win'] as ColorMode[]).map((mode) => {
            const labels: Record<ColorMode, string> = { margin: 'Margin', win: 'Seats Won' };
            const active = colorMode === mode;
            return (
              <button
                key={mode}
                onClick={() => onColorModeChange(mode)}
                style={{
                  flex: 1,
                  padding: '5px 0',
                  borderRadius: 6,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 11,
                  fontWeight: active ? 700 : 500,
                  letterSpacing: 0.3,
                  background: active ? 'rgba(255,255,255,0.14)' : 'transparent',
                  color: active ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.4)',
                  transition: 'background 0.15s, color 0.15s',
                }}
              >
                {labels[mode]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-6">

        {/* National Swing */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.35)', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 12 }}>
            National Swing
          </div>
          <div className="flex justify-between mb-2" style={{ fontSize: 12 }}>
            <span style={{ color: 'rgba(255,255,255,0.5)' }}>NPV</span>
            <span
              style={{
                fontWeight: 700,
                fontSize: 13,
                color: npv > 0.05 ? '#7799DD' : npv < -0.05 ? '#DD7766' : 'rgba(255,255,255,0.7)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {npvLabel}
            </span>
          </div>
          <Slider.Root
            min={-15} max={15} step={0.1} value={[npv]}
            onValueChange={([v]) => onNpvChange(v)}
            className="relative flex items-center select-none touch-none w-full"
            style={{ height: 20 }}
          >
            <Slider.Track
              className="relative grow rounded-full"
              style={{ height: 4, background: 'rgba(255,255,255,0.1)' }}
            >
              <Slider.Range
                className="absolute h-full rounded-full"
                style={{
                  background: npv >= 0
                    ? 'linear-gradient(90deg, rgba(255,255,255,0.1), #3355AA)'
                    : 'linear-gradient(90deg, #CC4433, rgba(255,255,255,0.1))',
                }}
              />
            </Slider.Track>
            <Slider.Thumb
              className="block rounded-full outline-none"
              style={{
                width: 16, height: 16,
                background: npv > 0.05 ? '#5577BB' : npv < -0.05 ? '#CC4433' : 'white',
                boxShadow: '0 2px 8px rgba(0,0,0,0.6)',
                cursor: 'grab',
              }}
            />
          </Slider.Root>
          <div className="flex justify-between mt-1" style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)' }}>
            <span>R+15</span>
            <span>Even</span>
            <span>D+15</span>
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }} />

        {/* WAR */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.35)', letterSpacing: 0.8, textTransform: 'uppercase' }}>
                Incumbency (WAR)
              </div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginTop: 2 }}>
                Win Above Replacement
              </div>
            </div>
            <Switch.Root
              checked={warEnabled}
              onCheckedChange={onWarToggle}
              style={{
                width: 36, height: 20, borderRadius: 10,
                background: warEnabled ? '#3355AA' : 'rgba(255,255,255,0.12)',
                border: 'none', cursor: 'pointer', position: 'relative',
                transition: 'background 0.2s',
              }}
            >
              <Switch.Thumb
                style={{
                  display: 'block', width: 14, height: 14,
                  background: 'white', borderRadius: '50%',
                  transform: warEnabled ? 'translateX(18px)' : 'translateX(3px)',
                  transition: 'transform 0.2s',
                  position: 'absolute', top: 3,
                }}
              />
            </Switch.Root>
          </div>

          {warEnabled && (
            <div className="flex flex-col gap-4" style={{ opacity: warEnabled ? 1 : 0.4, transition: 'opacity 0.2s' }}>
              <SliderRow
                label="Scale" value={warScale} min={0} max={1} step={0.01}
                onChange={onWarScaleChange}
                format={(v) => `${(v * 100).toFixed(0)}%`}
              />
              <SliderRow
                label="Trend (λ)" value={lambda} min={0} max={1} step={0.01}
                onChange={onLambdaChange}
                format={(v) => v.toFixed(2)}
              />
            </div>
          )}
        </div>

        {/* Divider */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }} />

        {/* Legend */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.35)', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 10 }}>
            Legend
          </div>
          {colorMode === 'margin' ? (
            <>
              {[
                ['#003388', 'Safe D (D+15+)'],
                ['#5577BB', 'Likely D (D+10–15)'],
                ['#99AAEE', 'Lean D (D+5–10)'],
                ['#DDDDFF', 'Tilt D (D+1–5)'],
                ['#EBEBEB', 'Tossup (±1)'],
                ['#FFE0D0', 'Tilt R (R+1–5)'],
                ['#EE9988', 'Lean R (R+5–10)'],
                ['#CC4433', 'Likely R (R+10–15)'],
                ['#880000', 'Safe R (R+15+)'],
              ].map(([color, label]) => (
                <div key={label} className="flex items-center gap-2 mb-1.5">
                  <div style={{ width: 12, height: 12, borderRadius: 2, background: color, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>{label}</span>
                </div>
              ))}
            </>
          ) : (
            <>
              {[
                ['#1A4F9C', 'Democrat win'],
                ['#0A2550', 'Democrat flip (from R)'],
                ['#999999', 'Tossup (±1)'],
                ['#B01B1B', 'Republican win'],
                ['#5C0A0A', 'Republican flip (from D)'],
              ].map(([color, label]) => (
                <div key={label} className="flex items-center gap-2 mb-1.5">
                  <div style={{ width: 12, height: 12, borderRadius: 2, background: color, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>{label}</span>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
