export const ejemplo = {
  slab:330, ceiling:290, length:6, slope:2, diameter:11, clearance:2, start:315,
  beams:[{position:2.4,width:0.4,bottom:314}],
};

const tolerance = 1e-7;

export function comprobarSeccion(data) {
  const {slab, ceiling, length, slope, diameter, clearance, start, beams} = data;
  if (![slab, ceiling, length, slope, diameter, clearance, start].every(Number.isFinite) ||
      length <= 0 || slope < 0 || diameter <= 0 || clearance < 0) {
    return {error:"Completa el tramo y las cotas con valores válidos."};
  }
  if (ceiling >= slab) return {error:"El intradós de la losa debe quedar por encima del cielo raso."};
  for (const [i, beam] of beams.entries()) {
    const {position, width, bottom} = beam;
    if (![position, width, bottom].every(Number.isFinite) || position < 0 || width <= 0 || position + width > length + tolerance) {
      return {error:`La viga ${i+1} debe tener ancho positivo y quedar dentro de la longitud del tramo.`};
    }
    if (bottom >= slab) return {error:`La cota inferior de la viga ${i+1} debe quedar por debajo del intradós de losa.`};
  }

  // cm/m: a 1% el eje pierde 1 cm por cada metro horizontal.
  const drop = slope * length;
  const end = start - drop;
  const radius = (diameter / 2) * Math.hypot(1, slope / 100);
  const minimum = ceiling + radius + clearance + drop;
  const upper = [{name:"Losa", cap:slab-radius-clearance, at:0},
    ...beams.map(({position,bottom},i) => ({
      name:`Viga ${i+1}`, cap:bottom-radius-clearance+slope*position, at:position,
    })),
  ];
  const governing = upper.reduce((a,b) => b.cap < a.cap ? b : a);
  const checks = [...upper.map(({name,cap,at}) => ({name, gap:cap-start, at})),
    {name:"Cielo raso", gap:start-minimum, at:length},
  ].map(check => ({...check, fits:check.gap >= -tolerance}));
  return {
    drop, end, radius, minimum, maximum:governing.cap, governing:governing.name, checks,
    fits:checks.every(check => check.fits),
    possible:minimum <= governing.cap + tolerance,
  };
}
