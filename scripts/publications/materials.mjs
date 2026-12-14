// Art direction is per edition. Small identity marks and instruction diagrams
// keep their editable vector artwork; image-led commissions use photography.
const photographs = {
  newspaper: ['bridge', 'solder', 'bakery', 'relay', 'weaving'],
  brochure: ['bridge', null, 'retreat', 'garden', 'press'],
  flyer: ['press', 'bakery', 'solder', 'garden', 'house'],
  poster: ['jazz', null, null, 'weaving', null],
  newsletter: [null, null, null, 'garden', 'press'],
};
export const imageNames = {
  bridge:'River crossing', solder:'Electronics workbench', bakery:'Fresh sourdough',
  relay:'Relay handoff', weaving:'Handloom detail', press:'Relief printing',
  retreat:'Woodland guest cabin', house:'Courtyard residence', jazz:'Live saxophone',
  diwali:'Diwali market lamps', garden:'Courtyard herb garden', paper:'Cotton paper stock',
  wedding:'Jasmine and marigold invitation stock', student:'Student portrait', staff:'Staff portrait',
};
export function materials(category, index, alternate) {
  let photograph = photographs[category]?.[index];
  if (category === 'flyer' && index === 1 && alternate) photograph = 'diwali';
  if (category === 'visiting-card' && alternate) photograph = [null,null,'house',null,'bakery'][index];
  const literary = ['invitation', 'certificate', 'newsletter'].includes(category);
  return { photograph, heading: literary ? 'Georgia' : 'Times New Roman',
    body: ['id-card','flyer','brochure'].includes(category) ? 'Trebuchet MS' : 'Arial' };
}
