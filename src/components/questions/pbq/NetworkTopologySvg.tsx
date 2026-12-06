import type { FirewallNode } from '../../../types/exam';

interface NetworkTopologySvgProps {
  dmzNodes: FirewallNode[];
  internalNodes: FirewallNode[];
}

export function NetworkTopologySvg({ dmzNodes, internalNodes }: NetworkTopologySvgProps) {
  const dmzX = [110, 290, 470];
  const intX = [110, 290, 470];

  return (
    <svg
      viewBox="0 0 640 420"
      className="w-full h-auto bg-white rounded border border-[#C5D1DC]"
      role="img"
      aria-label="Network topology diagram showing DMZ, Firewall, Internet, and Internal Network"
    >
      {/* DMZ Zone */}
      <rect
        x="16"
        y="12"
        width="608"
        height="136"
        rx="6"
        fill="#F8FAFC"
        stroke="#94A3B8"
        strokeDasharray="5 3"
      />
      <text x="30" y="34" fontSize="13" fontWeight="700" fill="#003E6B">
        DMZ
      </text>

      {dmzNodes.map((node, i) => {
        const cx = dmzX[i] ?? 110 + i * 180;
        return (
          <g key={node.ip}>
            <line x1={cx} y1="92" x2="290" y2="122" stroke="#475569" strokeWidth="1.5" />
            <rect
              x={cx - 68}
              y="44"
              width="136"
              height="48"
              rx="4"
              fill="#FFFFFF"
              stroke="#005A9C"
              strokeWidth="1.5"
            />
            <text x={cx} y="65" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1A1F24">
              {node.name}
            </text>
            <text
              x={cx}
              y="82"
              textAnchor="middle"
              fontSize="11.5"
              fontFamily="monospace"
              fill="#005A9C"
            >
              {node.ip}
            </text>
          </g>
        );
      })}

      {/* DMZ Switch */}
      <rect x="235" y="114" width="110" height="24" rx="4" fill="#E8EEF3" stroke="#475569" />
      <text x="290" y="130" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1A1F24">
        DMZ Switch
      </text>

      {/* Firewall + Internet */}
      <line x1="290" y1="138" x2="290" y2="190" stroke="#475569" strokeWidth="2" />
      <line x1="290" y1="226" x2="290" y2="278" stroke="#475569" strokeWidth="2" />
      <line x1="145" y1="208" x2="235" y2="208" stroke="#475569" strokeWidth="2" />

      {/* Internet Cloud */}
      <rect x="35" y="188" width="110" height="40" rx="20" fill="#EBF4FC" stroke="#005A9C" />
      <text x="90" y="213" textAnchor="middle" fontSize="12" fontWeight="700" fill="#003E6B">
        Internet
      </text>

      {/* Firewall Brick */}
      <rect x="235" y="188" width="110" height="40" rx="4" fill="#B91C1C" stroke="#7F1D1D" />
      <text x="290" y="213" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#FFFFFF">
        Firewall
      </text>

      {/* Internal Network Zone */}
      <rect
        x="16"
        y="270"
        width="608"
        height="136"
        rx="6"
        fill="#F8FAFC"
        stroke="#94A3B8"
        strokeDasharray="5 3"
      />
      <text x="30" y="292" fontSize="13" fontWeight="700" fill="#003E6B">
        Internal Network
      </text>

      {/* Internal Switch */}
      <rect x="230" y="278" width="120" height="24" rx="4" fill="#E8EEF3" stroke="#475569" />
      <text x="290" y="294" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1A1F24">
        Internal Switch
      </text>

      {internalNodes.map((node, i) => {
        const cx = intX[i] ?? 110 + i * 180;
        return (
          <g key={node.ip}>
            <line x1="290" y1="302" x2={cx} y2="334" stroke="#475569" strokeWidth="1.5" />
            <rect
              x={cx - 68}
              y="334"
              width="136"
              height="48"
              rx="4"
              fill="#FFFFFF"
              stroke="#005A9C"
              strokeWidth="1.5"
            />
            <text x={cx} y="355" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1A1F24">
              {node.name}
            </text>
            <text
              x={cx}
              y="372"
              textAnchor="middle"
              fontSize="11.5"
              fontFamily="monospace"
              fill="#005A9C"
            >
              {node.ip}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
