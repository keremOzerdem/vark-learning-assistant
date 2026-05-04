import type { DiagramData } from '../api';

interface Props {
  diagram: DiagramData;
}

const W = 560;
const H = 210;
const NW = 92;
const NH = 34;

export default function DiagramRenderer({ diagram }: Props) {
  const nodeMap: Record<string, DiagramData['nodes'][0]> = {};
  for (const n of diagram.nodes || []) nodeMap[n.id] = n;

  function cx(n: DiagramData['nodes'][0]) {
    return (n.x / 100) * W;
  }
  function cy(n: DiagramData['nodes'][0]) {
    return (n.y / 100) * H;
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%' }}>
      <defs>
        <marker id="arrh" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <polygon points="0 0,8 3,0 6" fill="rgba(148,163,184,0.45)" />
        </marker>
      </defs>

      {/* Edges */}
      {(diagram.edges || []).map((edge, i) => {
        const f = nodeMap[edge.from];
        const t = nodeMap[edge.to];
        if (!f || !t) return null;
        const x1 = cx(f);
        const y1 = cy(f);
        const x2 = cx(t);
        const y2 = cy(t);
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        return (
          <g key={i}>
            <line
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="rgba(148,163,184,0.28)"
              strokeWidth={1.5}
              markerEnd="url(#arrh)"
            />
            {edge.label && (
              <text
                x={mx} y={my - 6}
                textAnchor="middle"
                fontSize={9}
                fill="rgba(148,163,184,0.65)"
              >
                {edge.label}
              </text>
            )}
          </g>
        );
      })}

      {/* Nodes */}
      {(diagram.nodes || []).map((n) => {
        const x = cx(n);
        const y = cy(n);
        const label = n.label.length > 13 ? n.label.slice(0, 12) + '…' : n.label;
        return (
          <g key={n.id}>
            <rect
              x={x - NW / 2} y={y - NH / 2}
              width={NW} height={NH}
              rx={9}
              fill={n.color + '28'}
              stroke={n.color + '88'}
              strokeWidth={1.5}
            />
            <text
              x={x} y={y + 5}
              textAnchor="middle"
              fontSize={11}
              fill="#e2e8f0"
              fontWeight="600"
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
