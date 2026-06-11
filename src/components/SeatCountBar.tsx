'use client';

interface Props {
  dem: number;
  rep: number;
  tossup: number;
}

export default function SeatCountBar({ dem, rep, tossup }: Props) {
  const total = dem + rep + tossup;
  const demPct = (dem / total) * 100;
  const repPct = (rep / total) * 100;
  const tossPct = (tossup / total) * 100;
  const majority = Math.floor(total / 2) + 1;

  return (
    <div className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none">
      <div
        className="mx-auto"
        style={{
          background: 'rgba(13,13,17,0.88)',
          backdropFilter: 'blur(12px)',
          borderTop: '1px solid rgba(255,255,255,0.07)',
          padding: '8px 20px 10px',
        }}
      >
        {/* Labels */}
        <div className="flex justify-between mb-1.5" style={{ fontSize: 12 }}>
          <span style={{ color: '#5577BB', fontWeight: 600, letterSpacing: 0.3 }}>
            DEM&nbsp;&nbsp;{dem}
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
            {majority} to control
          </span>
          <span style={{ color: '#CC4433', fontWeight: 600, letterSpacing: 0.3 }}>
            {rep}&nbsp;&nbsp;REP
          </span>
        </div>

        {/* Bar */}
        <div className="flex rounded-full overflow-hidden" style={{ height: 7, gap: 1 }}>
          <div style={{ width: `${demPct}%`, background: '#3355AA', transition: 'width 0.3s ease' }} />
          <div style={{ width: `${tossPct}%`, background: '#555566', transition: 'width 0.3s ease' }} />
          <div style={{ width: `${repPct}%`, background: '#CC4433', transition: 'width 0.3s ease' }} />
        </div>

        {/* Tossup count */}
        {tossup > 0 && (
          <div className="text-center mt-1" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
            {tossup} tossup
          </div>
        )}
      </div>
    </div>
  );
}
