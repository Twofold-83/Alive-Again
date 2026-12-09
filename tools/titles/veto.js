/* Plain is good, clumsy is not: where a pass of renaming replaced a word everybody knows by a description nobody
 * would say ("Heart listener" for a stethoscope), the everyday word comes back.
 *   node tools/titles/veto.js      rewrites tools/titles/part-*.json in place; safe to run again */
const fs = require('fs');
const path = require('path');
const BACK = {
  'Heart listener': 'Stethoscope',
  'Falling blade frame': 'Guillotine',
  'Sun clock': 'Sundial',
  'Strapped jacket': 'Straitjacket',
  'Hanging strap jacket': 'Hanging straitjacket',
  'Rope loop': 'Noose',
  'Egypt king': 'Pharaoh',
  'Green hat elf': 'Leprechaun',
  'Half robot man': 'Cyborg',
  'Black volcano rock': 'Black rock floor',
  'Symbol stone': 'Black stone pillar',
  'Chain sticks': 'Nunchucks',
  'Old toilet pot': 'Chamber pot',
  'Music timer': 'Metronome',
  'Eye ticker': 'Metronome with an eye',
  'Tapping key': 'Telegraph key',
  'Pink washing bowl': 'Pink bidet',
  'Coin gate': 'Coin turnstile',
  'Rocking old woman': 'Old woman in rocking chair',
  'Old woman in a rocking chair': 'Old woman in rocking chair',
  'Human legged bird': 'Bird with human legs',
  'Round black hat': 'Bowler hat',
  'Bell hat': 'Purple felt hat',
  'Plastic printer': '3D printer',
  'Round heat dial': 'Thermostat',
  'Running machine': 'Treadmill',
  'Red hooded man': 'Red hooded cultist',
  'Coffee maker': 'Barista',
  'Ambulance worker': 'Paramedic',
  'Human robot': 'Robot helper',
  'Parcel carrier': 'Courier',
  'Music mixer': 'DJ',
  'Brown plastic floor': 'Brown lino floor',
  'Green plastic floor': 'Green lino floor',
  'Long grass blade': 'Leaning scythe',
  'Racing dog': 'Greyhound',
  'Floppy-ear dog': 'Spaniel',
  'Old family dog': 'Old labrador',
  'Droopy-ear dog': 'Basset hound',
  'Wrinkly dog': 'Bloodhound',
  'Cream dark-face cat': 'Siamese cat',
  'Blue river bird': 'Kingfisher',
  'Water lizard': 'Newt',
  'Zigzag snake': 'Adder snake',
  'Pale pond fish': 'Koi fish',
  'Tall grey bird': 'Grey heron',
  'Low mattress bed': 'Futon',
  'Fish egg tin': 'Caviar tin',
  'Colorful cookie tower': 'Macaron tower',
  'Round pink cookie': 'Pink macaron',
  'Dice board game': 'Backgammon board',
  'Medicine shop': 'Pharmacy',
  'Small motorbike': 'Moped',
  'Medicine needle': 'Syringe',
  'Round glass dish': 'Petri dish',
  'Wooden clamp frame': 'Wooden stocks',
  'Naughty stool': 'Dunce stool',
  'Tilting armchair': 'Brown recliner chair',
  'Red three-wheel bike': 'Red tricycle',
  'Cheese pot set': 'Fondue set',
  'Air dryer': 'Dehumidifier',
  'Hot metal pen': 'Soldering iron',
  'Tube grub': 'Breathing machine grub',
  'Prayer booth': 'Confession booth',
  'Church booth monster': 'Confession booth monster',
  'Old message strip': 'Telegram strip',
  'Speaker stand': 'Reading stand',
  'Voice recorder': 'Old voice recorder',
  'Music horn': 'Brass record player horn',
  'Flower music horn': 'Record player with flowers',
  'Tiny tree pot': 'Bonsai tree',
  'Wood marker': 'Marking gauge',
  'Metal compass': 'Metal dividers',
  'Iron foot form': 'Shoemaker iron foot',
};
let n = 0;
for (const f of fs.readdirSync(__dirname).filter((x) => /^part-.*\.json$/.test(x))) {
  const file = path.join(__dirname, f),
    j = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const [slug, t] of Object.entries(j))
    if (BACK[t]) {
      j[slug] = BACK[t];
      n++;
    }
  if (j.chest) j.chest = 'Treasure chest';
  if (j['brace-and-bit'] === 'Hand drill') j['brace-and-bit'] = 'Crank drill';
  if (j['old-woman-window']) j['old-woman-window'] = 'Old woman knitting';
  if (j['cottage-rocking-crone']) j['cottage-rocking-crone'] = 'Rocking chair woman';
  fs.writeFileSync(file, JSON.stringify(j, null, 0).replace(/","/g, '",\n"') + '\n');
}
console.log(`${n} titles put back`);
