export const WORD_GUESS_LIST = [
  'SPARK', 'BLAZE', 'STORM', 'COMIC', 'FLASH', 'CLASH', 'ARENA', 'CROWN',
  'QUEST', 'POWER', 'PULSE', 'VIBE', 'NINJA', 'PIXEL', 'GHOST', 'MAGIC',
  'FLAME', 'TURBO', 'HYPER', 'CYBER', 'LASER', 'DRIFT', 'RALLY', 'SCORE',
  'MATCH', 'BOARD', 'CHESS', 'STACK', 'BLOCK', 'HEART', 'SMILE', 'LAUGH',
  'BRAIN', 'THINK', 'SMART', 'SHARP', 'QUICK', 'SWIFT', 'BRAVE', 'LUCKY',
  'CLOUD', 'RIVER', 'OCEAN', 'BEACH', 'STONE', 'BRICK', 'STEEL', 'GLASS',
  'SPACE', 'ORBIT', 'COMET', 'EARTH', 'VENUS', 'SOLAR', 'LUNAR', 'LIGHT',
  'NIGHT', 'DREAM', 'SLEEP', 'MUSIC', 'DANCE', 'PARTY', 'PIZZA', 'CANDY',
  'MANGO', 'PEACH', 'LEMON', 'BERRY', 'GRAPE', 'APPLE', 'BREAD', 'HONEY',
  'SUGAR', 'SPICE', 'CHILI', 'TIGER', 'LION', 'EAGLE', 'SHARK', 'WHALE',
  'PANDA', 'KOALA', 'ZEBRA', 'HORSE', 'SNAKE', 'TRAIN', 'PLANE', 'SHIP',
  'CYCLE', 'WHEEL', 'TRACK', 'SPEED', 'BOOST', 'PRIZE', 'MEDAL', 'TITLE',
  'WORLD', 'NORTH', 'SOUTH', 'UNITY', 'TRUST', 'HAPPY', 'PEACE', 'GLORY',
  'FORCE', 'GUARD', 'KNIGHT', 'QUEEN', 'TOWER', 'FIELD', 'COURT', 'STAGE',
  'PAINT', 'BRUSH', 'SKETCH', 'COLOR', 'SHADE', 'FRAME', 'STYLE', 'TREND',
  'VIDEO', 'AUDIO', 'SOUND', 'VOICE', 'RADIO', 'PHONE', 'CLICK', 'TOUCH',
  'SWIPE', 'CHART', 'GRAPH', 'MODEL', 'CRAFT', 'BUILD', 'SHAPE', 'SOLID',
  'FROST', 'EMBER', 'THORN', 'BLOOM', 'PETAL', 'GREEN', 'CORAL', 'AMBER',
  'IVORY', 'EBONY', 'PEARL', 'OPAL', 'TOPAZ', 'AGATE', 'QUARTZ', 'PRISM',
].filter((w) => w.length === 5);

export const DRAW_WORDS = [
  'SPIDER', 'ROCKET', 'PIZZA', 'GUITAR', 'CASTLE', 'ROBOT', 'BANANA', 'DRAGON',
  'CAMERA', 'TROPHY', 'LIGHTNING', 'VOLCANO', 'OCTOPUS', 'SKATEBOARD', 'BICYCLE',
  'SUNGLASSES', 'ICE CREAM', 'ASTRONAUT', 'TREASURE', 'RAINBOW', 'CAMPFIRE',
  'DINOSAUR', 'HEADPHONES', 'JELLYFISH', 'PENGUIN', 'PINEAPPLE', 'SANDCASTLE',
  'SUBMARINE', 'TORNADO', 'WATERMELON', 'BUTTERFLY', 'CACTUS', 'COMPASS',
  'CUPCAKE', 'DIAMOND', 'ELEPHANT', 'FIREWORK', 'GIRAFFE', 'HAMBURGER',
  'HELICOPTER', 'KANGAROO', 'LOLLIPOP', 'MERMAID', 'MUSHROOM', 'NOTEBOOK',
  'PANCAKE', 'PARACHUTE', 'POPCORN', 'PUMPKIN', 'PYRAMID', 'SCISSORS',
  'SNOWMAN', 'STARFISH', 'TELESCOPE', 'UMBRELLA', 'UNICORN', 'ZOMBIE',
  'ANCHOR', 'BALLOON', 'BRIDGE', 'CANDLE', 'CROWN', 'DOLPHIN', 'FEATHER',
  'GHOST', 'ISLAND', 'KEY', 'LADDER', 'MAGNET', 'MOON', 'OWL', 'PALM TREE',
  'PIRATE', 'SHARK', 'SWORD', 'TENT', 'TRAIN', 'WHALE', 'WIZARD', 'YACHT',
];

export function pickRandom(arr, exclude = null) {
  const pool = exclude && arr.length > 1 ? arr.filter((x) => x !== exclude) : arr;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function pickWordChoices(count = 3) {
  const shuffled = [...DRAW_WORDS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
