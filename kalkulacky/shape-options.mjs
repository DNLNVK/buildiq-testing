export const baseShape=shape=>({cube:"cuboid",square:"rectangle"}[shape]||shape);
export function shapeOptions(shapes,mode,isMain){return Object.entries(shapes).filter(([k,v])=>k!=="cube"&&k!=="square"&&(v.mode===mode||(!isMain&&mode==="earth"&&v.mode==="volume"))).map(([k,v])=>[k,k==="cuboid"?"Kvádr / krychle":k==="rectangle"?"Obdélník / čtverec":v.label])}
export function regularShape(shape,checked){const b=baseShape(shape);return b==="cuboid"?(checked?"cube":"cuboid"):b==="rectangle"?(checked?"square":"rectangle"):shape}
