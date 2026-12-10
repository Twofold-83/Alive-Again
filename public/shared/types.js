/* What a thing is: every thing, being, floor and effect of the library on one shelf of its type (Seating, Beds,
 * Lights and heaters, Creatures …), whatever batch of drawings it came in. The library's own categories say where a
 * thing came from and which settings it belongs to; its type says what it is, so the whole library can be browsed by
 * either (story/library.js). Worked out from the thing itself — its title ("Orange vinyl lounge sofa": what it is is
 * the last word of the name), its words, its slug and its category — so a thing drawn tomorrow finds its shelf too.
 * Plain data and plain functions: the browser and the server sort alike.
 *
 *   TYPE_GROUPS               [{ id, name, types: [{ id, name, icon }] }] in the order they are offered
 *   TYPES                     the same types in one list
 *   typeOf(thing)             -> a type id; thing: { slug, title, name, group, kind, cat } (cat: the category id,
 *                             with or without its 'px-'; group: 'thing', 'char', 'tile' or 'fx')
 */

export const TYPE_GROUPS = [
  {
    id: 'beings',
    name: 'Beings',
    types: [
      ['people', 'People', 'hero'],
      ['creatures', 'Creatures', 'ghost'],
      ['animals', 'Animals', 'cat-black'],
    ],
  },
  {
    id: 'furniture',
    name: 'Furniture',
    types: [
      ['seating', 'Seating', 'armchair'],
      ['beds', 'Beds', 'bed'],
      ['tables', 'Tables and desks', 'table'],
      ['storage', 'Cupboards and shelves', 'bookshelf'],
    ],
  },
  {
    id: 'home',
    name: 'Around the house',
    types: [
      ['kitchen', 'Kitchen and appliances', 'stove-iron'],
      ['bathroom', 'Bathroom', 'bathtub'],
      ['lighting', 'Lights, fires and heaters', 'candle'],
      ['decor', 'Decorations', 'painting'],
      ['machines', 'Machines and electronics', 'radio'],
    ],
  },
  {
    id: 'objects',
    name: 'Objects',
    types: [
      ['tools', 'Tools and weapons', 'sword'],
      ['containers', 'Boxes, bags and clutter', 'crate'],
      ['papers', 'Books and papers', 'book-red'],
      ['food', 'Food and drink', 'bread'],
      ['clothes', 'Clothes and accessories', 'top-hat'],
      ['toys', 'Toys, games and music', 'teddy-bear'],
      ['science', 'Science and medicine', 'potion-green'],
      ['occult', 'Occult and strange', 'skull'],
      ['vehicles', 'Vehicles', 'cart'],
    ],
  },
  {
    id: 'places',
    name: 'Building and outdoors',
    types: [
      ['doors', 'Doors, windows and stairs', 'door-oak'],
      ['walls', 'Walls, fences and gates', 'tile-brick'],
      ['outdoors', 'Garden, street and yard', 'bench'],
      ['graves', 'Graves and ruins', 'gravestone'],
      ['nature', 'Plants, rocks and trees', 'tree'],
      ['floors', 'Floors and ground', 'tile-grass'],
    ],
  },
  {
    id: 'signs',
    name: 'Effects and signs',
    types: [
      ['effects', 'Effects and weather', 'sparkles'],
      ['signs', 'Signs and icons', 'heart'],
      ['misc', 'Other things', 'key-brass-ornate'],
    ],
  },
].map((g) => ({ ...g, types: g.types.map(([id, name, icon]) => ({ id, name, icon, group: g.id })) }));

export const TYPES = TYPE_GROUPS.flatMap((g) => g.types);

/* ---------- what a word says a thing is ----------
 * The words a thing can end in ("…lounge sofa", "…filing cabinet"), by type. Two-word names first. */
const PHRASES = {
  seating:
    'rocking chair|deck chair|high chair|wing chair|lawn chair|bean bag|swing seat|porch swing|church bench|park bench|garden bench|dentist chair|electric chair|barber chair|bath chair',
  beds: 'bunk bed|sleeping bag|four-poster bed|sleep pod|cryo pod|hospital bed|straw bed|day bed',
  tables:
    'dressing table|coffee table|card table|side table|operating table|chart table|light table|picnic table|drafting table|work bench|writing desk',
  storage:
    'peg board|hook board|lateral file|pie case|peg rail|coat rail|garment rail|coat stand|chest of drawers|filing cabinet|china cabinet|display case|trophy case|tool chest|sea chest|hope chest|toy chest|blanket chest|ice chest|hat stand|coat rack|coat tree|hall tree|hall stand|umbrella stand|boot rack|shoe rack|gun rack|key rack|plate rack|wine rack|magazine rack|tool rack|card index|plan chest|map chest',
  kitchen:
    'chest freezer|washing machine|chopping board|roasting spit|butter tub|rolling pin|salt and pepper|chopping block|frying pan|cooking pot|oven glove|cake stand|soup bowl|meat grinder|cheese press|knife block|coffee machine|dish machine|meat grinder|ice box|bread bin|top-loader washer|pressure cooker|kitchen sink|butter churn',
  bathroom:
    'bathroom sink|hair dryer|toilet paper|toilet roll|shower stall|shower cubicle|chamber pot|earth closet|wash trough|medicine cabinet|towel cabinet|towel rail',
  lighting:
    'brick furnace|ceiling fan|fire bowl|floor lamp|street lamp|oil lamp|lava lamp|wall torch|fire pit|gas fire|wood stove|potbelly stove|window AC|air conditioner|window fan|box fan|dish heater|fan heater|oil heater|gas heater|space heater|candle stand',
  decor:
    'cat tree|angel topper|stone gargoyle|hanging spider|stained glass|stuffed fox|fish tank|paper birds|paper chains|stuffed bird|covered furniture|potted plant|music box|cuckoo clock|grandfather clock|tall clock|wall clock|flower vase|picture frame|family portrait|stuffed owl|mounted head|snow globe|wind chime',
  machines:
    'tv cart|buzzer panel|record player|computer console|vacuum cleaner|power box|coin meter|spinning wheel|weaving loom|control panel|slot machine|pinball machine|cash register|sewing machine|copy machine|ticket machine|vending machine|shock machine|film projector|slide projector|telegraph key|jukebox|tape recorder|radio set|photo booth|hi-fi|typewriter|switchboard',
  tools: 'lawn mower|rope coil|fire extinguisher|chopping block|grinding wheel|ironing board|fishing rod|bear trap|mouse trap',
  containers: 'bin bag|animal cage|bird cage|wheelie bin|shopping cart|hat box|bottle crate|hatbox stack',
  papers: 'notice board|card catalogue|tarot cards',
  toys: 'rocking horse|toy train|punch bag|picture drum|toy soldier|jack-in-the-box|toy box|dolls house|dollhouse|music stand|chess table|board game|spinning top',
  science: 'drip stand|brain jar|ear trumpet|lightning ball|body model|hospital trolley|medicine cart|wave screen|specimen jar|bell jar|test tube',
  occult:
    'crystal ball|spirit board|candle ring|fortune cards|holy water|incense burner|candle circle|ouija board|voodoo doll|straw doll|magic circle',
  vehicles: 'covered wagon|army tank|battle tank|minecart|mine cart|hose cart|body cart|baby carriage',
  doors: 'trap door|fire escape|ladder hole|lift doors|elevator doors',
  walls: 'brick chimney|sandbag wall|barbed wire|picket fence|wire coil|tie rail|bridge rail',
  outdoors:
    'bus shelter|toilet stall|tree house|sundial|washing line|flower tub|bird perch|feed trough|pig trough|corn rows|hot dog stand|fruit stall|news kiosk|chicken house|garden gnome|garden gnome|bird bath|paddling pool|water pump|bus stop|post box|phone box|wheel barrow|patio set|beach umbrella',
  graves: 'bone pile|skull pile|knight tomb',
  floors: 'street drain|loose floorboard|carpet edge',
};
const WORDS = {
  seating:
    'sofa couch loveseat settee sectional futon armchair chair chairs stool stools bench pew ottoman footstool pouf pouffe beanbag recliner rocker throne seat lounger chaise chesterfield camelback suite wheelchair adirondack deckchair settle saddle swing glider booth sofabed',
  beds: 'bed beds cot cots bunk bunks berth mattress crib cradle hammock waterbed bedstead bedframe pod divan futonbed',
  tables:
    'table tables desk desks counter workbench nightstand bureau secretary dinette lectern pulpit podium altar-table stand-table trestle davenport escritoire console',
  storage:
    'cabinet cabinets cupboard cupboards wardrobe wardrobes armoire dresser dressers chest drawers bookcase bookshelf bookshelves shelf shelves shelving rack racks locker lockers hutch sideboard buffet credenza trunk footlocker closet curio vitrine tallboy commode cubby cubbies hatstand coatrack hallstand pegs hooks files safe kist crock',
  kitchen:
    'platter platters salt pepper fridge refrigerator freezer range stove oven cooker dishwasher washer dryer microwave kettle toaster icebox cooler sink mangle wringer churn cookstove griddle grill hob blender mixer sanitiser larder pantry dumbwaiter dryers washers pan pans pot pots teapot cup cups mug mugs plate plates dish dishes bowl bowls jug cutlery spoon fork ladle grater whisk colander sieve tray trays grinder press',
  bathroom:
    'plunger toothbrush toothpaste soap towel towels comb tub bathtub bath shower toilet basin vanity washstand bidet urinal latrine outhouse loo commode-chair cistern',
  lighting:
    'candlestick candlesticks lamp lamps lantern lanterns candle candles candelabra chandelier torch torches torchiere light lights sconce fan fans heater heaters radiator radiators fireplace hearth brazier bonfire campfire fire uplighter conditioner AC searchlight spotlight beacon',
  decor:
    'aquarium bell bells doormat perch cobweb cobwebs cushion cushions pillow pillows mannequin dummy mirror mirrors painting paintings portrait picture frame clock clocks rug rugs carpet vase vases statue statues bust figurine ornament curtain curtains tapestry banner flag wreath garland bunting plant plants aspidistra yucca fern bouquet flowers trophy mask antlers taxidermy screen globe hourglass sculpture idol-statue',
  machines:
    'radar till lever levers button buttons switch tv television radio computer terminal monitor typewriter phone telephone payphone projector camera speaker gramophone phonograph jukebox console-unit machine machines generator robot terminalunit oscilloscope sounder printer fax switchboard metronome walkman stereo amplifier transistor dynamo',
  tools:
    'catapult sander padlock shackle shackles key keys plough plow loom magnifying spatula axe hammer saw spade shovel rake hoe pitchfork scythe sickle knife knives sword swords dagger spear bow crossbow gun guns rifle pistol revolver shotgun club mace whip chainsaw drill wrench spanner pliers trowel crowbar pickaxe pick anvil vice bellows hose ladder broom mop bucket-tool polisher iron tongs harpoon cleaver machete hatchet trap tool tools nunchucks grindstone whetstone',
  containers:
    'case cases tire tyre tires tyres box boxes crate crates barrel barrels bag bags sack sacks basket baskets bin bins bucket buckets jar jars bottle bottles can cans tin tins suitcase luggage parcel package trolley junk rubbish pile heap stack bundle bundles coffer casket urn pail drum keg cage cages treasure tank tanks hamper',
  papers:
    'blackboard easel ticket tickets book books newspaper newspapers letter letters note notes map maps scroll scrolls paper papers poster posters sign-paper board catalogue journal diary ledger file folder envelope photo photograph photos document documents almanac',
  food: 'bread cake pie meat ham sausage cheese apple apples fruit vegetables pumpkin pumpkins soup stew wine beer milk sweets candy cookies biscuit loaf fish-food food drink drinks feast pizza burger egg eggs honey jam',
  clothes:
    'clogs pyjamas pajamas straitjacket hat hats cap coat coats dress dresses shoe shoes boot boots glove gloves scarf belt bag-hand handbag umbrella-hand jacket shirt trousers skirt cloak robe gown wig glasses spectacles necklace ring bracelet watch helmet crown tiara uniform apron mask-wear parasol-hand',
  toys: 'carousel skis ski toy toys doll dolls teddy puppet ball balls kite yo-yo marbles dice cards chess game games piano guitar violin drum drums trumpet accordion harp flute organ cello banjo instrument trike tricycle bicycle-toy playhouse rocking-horse',
  science:
    'steriliser sterilizer crutch crutches microscope telescope flask beaker potion potions syringe scalpel stethoscope skeleton specimen specimens jar-specimen lab trolley gurney stretcher drip incubator brain heart-jar centrifuge burner pills medicine bandage crutches iron-lung dialysis xray x-ray',
  occult:
    'altar pentagram idol totem talisman amulet charm ouija tarot rune runes sigil effigy cauldron grimoire relic shrine-occult circle obelisk orb crystal coffin-occult voodoo',
  vehicles:
    'ambulance car cars truck van bus wagon cart carriage pram buggy bicycle bike motorbike motorcycle scooter boat canoe rowboat ship tractor train tram streetcar sled sledge snowcat stagecoach caravan trailer forklift wheelbarrow minecart',
  doors:
    'door doors gate-door window windows stairs staircase steps ladder-stairs trapdoor hatch archway arch portal doorway entrance exit elevator lift',
  walls:
    'wall walls fence fences gate gates railing railings barrier barriers hedge hedges barricade bars grate grille pillar pillars column columns post posts beam roof',
  outdoors:
    'well lamppost mailbox postbox signpost sign signs scarecrow birdbath fountain playground slide seesaw swingset sandpit sandbox pump hydrant bollard kennel beehive beehives skeps doghouse shed gazebo pergola barbecue umbrella parasol planter trellis stocks gallows windmill birdhouse snowman stall kiosk tent tents trampoline cone cones trough troughs',
  graves:
    'grave graves gravestone gravestones headstone tomb tombs crypt mausoleum coffin coffins casket-grave ruin ruins bones skeleton-remains skull skulls cross crosses memorial monument cenotaph',
  nature:
    'nest nests tree trees bush bushes shrub shrubs rock rocks stone stones boulder flower-wild grass mushroom mushrooms toadstool log logs stump stumps cactus vine vines weed weeds reeds coral starfish shell shells moss leaves leaf branch branches hay haystack corn',
  floors: 'floor floors tile tiles ground path road pavement carpet-tile grass-tile dirt sand mud water lava ice snow puddle',
};

/* the dictionary, by word: the first type that names a word keeps it */
const WORD_TYPE = new Map();
for (const [type, list] of Object.entries(WORDS))
  for (const w of list.split(/\s+/)) if (w && !w.includes('-') && !WORD_TYPE.has(w)) WORD_TYPE.set(w, type);
const PHRASE_LIST = Object.entries(PHRASES)
  .flatMap(([type, list]) => list.split('|').map((p) => [p.toLowerCase(), type]))
  .sort((a, b) => b[0].length - a[0].length);

/* where a category says what its things are when their words do not */
const CAT_TYPE = {
  heroes: 'people',
  townsfolk: 'people',
  people: 'people',
  cast: 'people',
  apparitions: 'creatures',
  'ord-animals': 'animals',
  effects: 'effects',
  dreadfx: 'effects',
  weather: 'effects',
  emotes: 'signs',
  symbols: 'signs',
  tiles: 'floors',
  floors: 'floors',
  outdoor: 'floors',
  water: 'floors',
  cliffs: 'nature',
  nature: 'nature',
  wild: 'floors',
  cave: 'floors',
  dungeon: 'floors',
  house: 'walls',
  scifi: 'walls',
  barriers: 'walls',
  doors: 'doors',
  graveyard: 'graves',
  below: 'graves',
  occult: 'occult',
  madscience: 'science',
  'env-hospital': 'science',
  'env-apothecary': 'science',
  clues: 'papers',
  oldtech: 'machines',
  'env-electronics': 'machines',
  arms: 'tools',
  'ord-tools': 'tools',
  'ord-accessories': 'clothes',
  'ord-commodities': 'containers',
  'ord-decorations': 'decor',
  'ord-luxuries': 'decor',
  'ord-objects': 'containers',
  'ord-furniture': 'storage',
  'ord-appliances': 'kitchen',
  'ord-machines': 'machines',
  'ord-modern': 'machines',
  household: 'kitchen',
  yard: 'outdoors',
  bleak: 'nature',
  grimtown: 'outdoors',
  eerie: 'occult',
  attic: 'toys',
  'env-childroom': 'toys',
  'env-toilet': 'bathroom',
  'env-garden': 'outdoors',
  'env-street': 'outdoors',
  'env-urban': 'outdoors',
};
/* the haunted settings' kinds (tools/big/haunts): what most of their things are */
const HAUNT_KIND = {
  seating: 'seating',
  bedroom: 'beds',
  dining: 'tables',
  storage: 'storage',
  office: 'tables',
  appliances: 'kitchen',
  bathroom: 'bathroom',
  entryway: 'storage',
  lighting: 'lighting',
  patio: 'outdoors',
};
const ANIMAL =
  /\b(dog|dogs|cat|cats|horse|horses|pony|cow|cows|pig|pigs|sheep|goat|goats|chicken|hen|rooster|duck|goose|bird|birds|crow|crows|raven|owl|bat|bats|rat|rats|mouse|mice|snake|snakes|frog|toad|fish|spider|spiders|fox|wolf|bear|deer|stag|rabbit|hare|squirrel|hedgehog|badger|beetle|moth|butterfly|bee|wasp|fly|flies|lizard|turtle|tortoise|parrot|pigeon|gull|seagull|swan|donkey|mule|ox|bull|calf|lamb|kitten|puppy|hound|sheepdog|terrier|collie|poodle|camel|monkey|ape|lion|tiger|elephant|crab|octopus|eel|shark|whale|seal|otter|beaver|mole|weasel|ferret|boar|raccoon|skunk|possum|vulture|eagle|hawk|falcon|magpie|robin|sparrow|canary|budgie|hamster|guinea|goldfish|slug|snail|worm|worms|ant|ants|cockroach|roach|centipede|scorpion|leech)\b/;

const plural = (w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
const lookup = (w) => WORD_TYPE.get(w) || WORD_TYPE.get(plural(w)) || null;

/** The type a single phrase names, reading from its end ("orange vinyl lounge sofa" -> seating), or null. */
function typeOfPhrase(text) {
  const s =
    ' ' +
    text
      .toLowerCase()
      .replace(/[^a-z0-9' -]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() +
    ' ';
  /* what it is comes before "with …", "in …", "on …": a skull with a candle is a skull */
  const main = s.split(/ (?:with|in|on|under|from|for|full) /)[0].trim(),
    head = main.split(' of ')[0].trim(); // a crock of paddles is a crock
  for (const part of [' ' + head + ' ', ' ' + main + ' ']) {
    for (const [p, type] of PHRASE_LIST) if (part.endsWith(' ' + p + ' ')) return type;
    const words = part.trim().split(' ');
    if (
      words[words.length - 1] === 'console' &&
      /\b(tv|television|stereo|radio|record|tape|hi-fi|jukebox|computer|media|nav|comms|control|monitor|reel-to-reel|valve)\b/.test(part)
    )
      return 'machines';
    const last = lookup(words[words.length - 1]);
    if (last) return last;
  }
  /* else the last word anywhere in it that says what a thing is */
  const words = s.trim().split(' ');
  for (let i = words.length - 1; i >= 0; i--) {
    const t = lookup(words[i]);
    if (t) return t;
  }
  return null;
}

/** What a thing is: one of TYPES' ids. */
export function typeOf(thing) {
  const cat = String(thing.cat || '').replace(/^px-/, ''),
    group = thing.group || 'thing',
    slug = String(thing.slug || thing.asset || '').replace(/^[a-z]+:/, ''),
    title = thing.title || thing.t || '',
    words = `${title} ${thing.name || ''} ${slug.replace(/-/g, ' ')}`.toLowerCase();
  if (group === 'fx') return CAT_TYPE[cat] === 'signs' ? 'signs' : 'effects';
  if (group === 'tile')
    return /\b(wall|walls|roof|fence|hedge|top edge|corner|inside|pillar|column|bars|cliff)\b/.test(title.toLowerCase()) ? 'walls' : 'floors';
  if (group === 'char') {
    if (cat === 'ord-animals') return 'animals';
    if (cat.startsWith('be-') || cat === 'apparitions') return 'creatures';
    const main = title
      .toLowerCase()
      .split(/ (?:with|in|on|under|from|for|of) /)[0]
      .trim()
      .split(' ');
    return ANIMAL.test(main[main.length - 1]) ? 'animals' : 'people';
  }
  /* a thing: its title says what it is; else its other words; else its category */
  const t = (title && typeOfPhrase(title)) || typeOfPhrase(thing.name || '') || typeOfPhrase(slug.replace(/-/g, ' '));
  if (t) return t;
  const kind = cat.replace(/^(lakecamp|ashtown|culdesac|rowhouse|farmhouse|october|outpost|backwoods|minetug|fogharbour)-/, '');
  if (kind !== cat && HAUNT_KIND[kind]) return HAUNT_KIND[kind];
  if (CAT_TYPE[cat]) return CAT_TYPE[cat];
  if (/\b(ghost|spirit|phantom|apparition)\b/.test(words)) return 'occult';
  return 'misc';
}
