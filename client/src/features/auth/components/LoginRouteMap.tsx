import Box from '@mui/material/Box'

const STATIONS = [
  { x: 590, y: 690, label: 'נשלחו קו"ח' },
  { x: 480, y: 540, label: 'שיחה עם מגייס' },
  { x: 370, y: 390, label: 'ראיון' },
]

// A map of a job search: many lines set out, and one of them arrives
export function LoginRouteMap() {
  return (
    <Box
      component="svg"
      viewBox="0 130 720 770"
      // Phones show only the top of the map, so the offer has to be there
      preserveAspectRatio="xMidYMin slice"
      aria-hidden
      sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <g fill="none" stroke="#0d5d50" strokeWidth="22" strokeLinejoin="round" strokeLinecap="round">
        <path d="M720 520H560L470 400V340" />
        <path d="M720 840H441L271 610H110" />
        <path d="M700 990L516 740H367L190 500V380" />
      </g>
      <g fill="#00463c" stroke="#0d5d50" strokeWidth="10">
        <circle cx="470" cy="340" r="20" />
        <circle cx="110" cy="610" r="20" />
        <circle cx="190" cy="380" r="20" />
      </g>

      <path
        d="M745 900L370 390L250 226Q238 210 218 210H190"
        fill="none"
        stroke="#d3ee9f"
        strokeWidth="22"
        strokeLinecap="round"
      />
      <g fontFamily="inherit" fontWeight="700" fill="#fff">
        {STATIONS.map(({ x, y, label }) => (
          <g key={label}>
            <circle cx={x} cy={y} r="19" fill="#fff" stroke="#00463c" strokeWidth="9" />
            <text x={x - 44} y={y + 10} fontSize="30" stroke="#00463c" strokeWidth="10" paintOrder="stroke">
              {label}
            </text>
          </g>
        ))}
        <circle cx="172" cy="210" r="44" fill="#ff6f59" stroke="#00463c" strokeWidth="10" />
        <path
          d="M153 211l13 13 26-27"
          fill="none"
          stroke="#2b0904"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="172" y="312" fontSize="44" textAnchor="middle">
          הצעה
        </text>
      </g>
    </Box>
  )
}
