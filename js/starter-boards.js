// The starter boards: every word, its picture and its permanent place.
// SPDX-License-Identifier: GPL-3.0-only
//
// RULE: never change the row or column of a button that's already here. People learn where words live.
// New words go in empty places. A test fails if anything moves (tests/starter-boards.test.mjs).
//
// Every board has 6 rows and 8 columns, counted from 0. "Level" says when a button first shows:
//   1 = the first 12 big buttons, 2 = 24 buttons, 3 = all 48 (its places are planned in docs/VOCABULARY.md).

export const ROWS = 6;
export const COLS = 8;

const M = (name) => `mulberry/EN-symbols/${name}`;
const O = (name) => `openmoji/${name}`;
const T = (name) => `open-talker/${name}`;

const word = (row, col, level, type, label, picture) => ({ action: "word", row, col, level, type, label, speak: label, picture: `symbols/${picture}.svg` });
const folder = (row, col, level, label, picture, opens) => ({ action: "folder", row, col, level, type: "folder", label, opens, picture: `symbols/${picture}.svg` });

export const BOARDS = {
  home: {
    name: "Home",
    buttons: [
      word(0, 1, 1, "action", "want", M("want_,_to")),
      word(0, 2, 1, "action", "go", M("go_,_to")),
      word(0, 4, 1, "describe", "more", M("more")),
      folder(0, 6, 1, "Food", M("food"), "food"),
      word(2, 1, 1, "action", "like", O("1F44D")),
      word(2, 2, 1, "negation", "stop", O("1F6D1")),
      word(2, 4, 1, "describe", "all done", O("1F450")),
      folder(2, 6, 1, "Drinks", O("1F964"), "drinks"),
      word(4, 1, 1, "action", "help", M("help_,_to")),
      word(4, 2, 1, "describe", "hurt", O("1F915")),
      folder(4, 4, 1, "Bathroom", M("toilet"), "bathroom"),
      folder(4, 6, 1, "Play", O("1F9F8"), "play"),

      word(0, 0, 2, "person", "I", O("1F64B")),
      word(0, 3, 2, "action", "look", M("look_,_to")),
      word(0, 5, 2, "describe", "different", M("change_,_to")),
      folder(0, 7, 2, "People", M("family"), "people"),
      word(2, 0, 2, "person", "you", O("1FAF5")),
      word(2, 3, 2, "negation", "not", O("1F6AB")),
      word(2, 5, 2, "action", "break", M("relax_3_,_to")),
      folder(2, 7, 2, "Feelings", T("feelings"), "feelings"),
      word(4, 0, 2, "social", "yes", O("2705")),
      folder(4, 3, 2, "Body", O("1F9CD"), "body"),
      word(4, 5, 2, "social", "no", O("274C")),
      folder(4, 7, 2, "Places", O("1F3D8"), "places"),
    ],
  },

  food: {
    name: "Food",
    buttons: [
      word(0, 0, 1, "action", "eat", M("eat_,_to")),
      word(0, 2, 1, "thing", "pizza", M("pizza")),
      word(0, 4, 1, "thing", "chicken", M("chicken_nuggets")),
      word(0, 6, 1, "thing", "fries", M("chips_packet")),
      word(2, 0, 1, "thing", "snack", M("pretzel")),
      word(2, 2, 1, "thing", "cookie", M("biscuit_chocolate_chip")),
      word(2, 4, 1, "thing", "apple", M("apple")),
      word(2, 6, 1, "thing", "banana", M("banana")),
      word(4, 0, 1, "thing", "sandwich", M("sandwich")),
      word(4, 2, 1, "thing", "cereal", M("cereal")),
      word(4, 4, 1, "thing", "chips", M("crisps")),
      word(4, 6, 1, "thing", "ice cream", O("1F366")),

      word(0, 1, 2, "thing", "mac and cheese", M("macaroni_cheese")),
      word(0, 3, 2, "thing", "hot dog", M("hot_dog")),
      word(0, 5, 2, "thing", "hamburger", M("hamburger")),
      word(0, 7, 2, "thing", "pasta", M("pasta")),
      word(2, 1, 2, "thing", "cheese", M("cheese")),
      word(2, 3, 2, "thing", "candy", M("sweet")),
      word(2, 5, 2, "thing", "grapes", M("grapes")),
      word(2, 7, 2, "thing", "strawberry", M("strawberry")),
      word(4, 1, 2, "thing", "toast", M("toast")),
      word(4, 3, 2, "thing", "egg", M("egg_fried")),
      word(4, 5, 2, "thing", "popcorn", O("1F37F")),
      word(4, 7, 2, "thing", "yogurt", M("yogurt")),
    ],
  },

  drinks: {
    name: "Drinks",
    buttons: [
      word(0, 0, 1, "action", "drink", M("drink_,_to")),
      word(0, 2, 1, "thing", "water", T("water")),
      word(0, 4, 1, "thing", "juice", O("1F9C3")),
      word(0, 6, 1, "thing", "milk", M("milk")),
      word(2, 0, 1, "thing", "cup", M("cup_non_spill")),
      word(2, 2, 1, "thing", "ice", O("1F9CA")),
      word(2, 4, 1, "thing", "soda", M("orange_fizzy_drink")),
      word(2, 6, 1, "thing", "chocolate milk", M("milkshake_chocolate")),

      word(0, 7, 2, "thing", "milkshake", M("milkshake")),
      word(2, 1, 2, "thing", "straw", M("straw")),
      word(2, 5, 2, "thing", "lemonade", M("lemonade")),
      word(2, 7, 2, "thing", "hot chocolate", M("hot_chocolate")),
    ],
  },

  bathroom: {
    name: "Bathroom",
    buttons: [
      word(0, 0, 1, "thing", "toilet", M("toilet_,_go_to_the")),
      word(0, 2, 1, "action", "wash hands", M("wash_hands_,_to")),
      word(0, 4, 1, "thing", "bath", M("bathe_,_to")),
      word(0, 6, 1, "thing", "shower", M("shower")),
      word(2, 0, 1, "action", "brush teeth", M("brush_teeth_,_to")),
      word(2, 2, 1, "describe", "wet", M("wet")),
      word(2, 4, 1, "describe", "dirty", M("dirty")),
      word(2, 6, 1, "thing", "towel", M("towel")),

      word(0, 1, 2, "thing", "toilet paper", M("toilet_roll")),
      word(0, 3, 2, "thing", "soap", M("soap")),
      word(2, 1, 2, "action", "flush", M("flush_toilet_,_to")),
      word(2, 3, 2, "thing", "diaper", M("nappy")),
    ],
  },

  play: {
    name: "Play",
    buttons: [
      word(0, 0, 1, "action", "play", M("play_,_to")),
      word(0, 2, 1, "thing", "ball", M("ball")),
      word(0, 4, 1, "thing", "music", M("music")),
      word(0, 6, 1, "thing", "bubbles", O("1FAE7")),
      word(2, 0, 1, "thing", "book", M("read_book_,_to")),
      word(2, 2, 1, "action", "tickle", M("tickle_,_to")),
      word(2, 4, 1, "action", "swing", M("swing_,_to")),
      word(2, 6, 1, "thing", "TV", O("1F4FA")),
      word(4, 0, 1, "thing", "toy car", M("car_toy")),
      word(4, 2, 1, "thing", "blocks", M("bricks")),
      word(4, 4, 1, "action", "draw", M("draw_,_to")),
      word(4, 6, 1, "action", "dance", M("dance_,_to")),

      word(0, 1, 2, "action", "run", M("run_,_to")),
      word(0, 3, 2, "thing", "bike", M("bicycle")),
      word(0, 5, 2, "action", "sing", M("sing_,_to")),
      word(0, 7, 2, "thing", "balloon", M("balloon")),
      word(2, 1, 2, "thing", "puzzle", M("jigsaw_puzzle")),
      word(2, 3, 2, "action", "hug", M("hug_,_to")),
      word(2, 5, 2, "thing", "slide", O("1F6DD")),
      word(2, 7, 2, "thing", "game", M("computer_game")),
      word(4, 1, 2, "thing", "trampoline", M("trampoline_,_to")),
      word(4, 3, 2, "thing", "playdough", M("playdough")),
      word(4, 5, 2, "action", "chase", M("chase_,_to")),
      word(4, 7, 2, "action", "jump", M("jump_,_to")),
    ],
  },

  people: {
    name: "People",
    buttons: [
      word(0, 0, 1, "person", "mom", O("1F469-200D-1F466")),
      word(0, 2, 1, "person", "dad", O("1F468-200D-1F466")),
      word(0, 4, 1, "person", "brother", O("1F466")),
      word(0, 6, 1, "person", "sister", O("1F467")),
      word(2, 0, 1, "person", "grandma", O("1F475")),
      word(2, 2, 1, "person", "grandpa", O("1F474")),
      word(2, 4, 1, "person", "friend", O("1F9D1-200D-1F91D-200D-1F9D1")),
      word(2, 6, 1, "person", "teacher", O("1F9D1-200D-1F3EB")),
      word(4, 0, 1, "person", "baby", O("1F476")),
      word(4, 2, 1, "person", "doctor", O("1F9D1-200D-2695-FE0F")),
      word(4, 4, 1, "social", "hi", M("hello")),
      word(4, 6, 1, "social", "bye", O("1F44B")),
    ],
  },

  feelings: {
    name: "Feelings",
    buttons: [
      word(0, 0, 1, "describe", "happy", O("1F603")),
      word(0, 2, 1, "describe", "sad", O("1F622")),
      word(0, 4, 1, "describe", "mad", O("1F621")),
      word(0, 6, 1, "describe", "scared", O("1F628")),
      word(2, 0, 1, "describe", "tired", O("1F971")),
      word(2, 2, 1, "describe", "sick", O("1F922")),
      word(2, 4, 1, "describe", "hungry", M("hungry")),
      word(2, 6, 1, "describe", "thirsty", M("thirsty")),
      word(4, 0, 1, "describe", "excited", O("1F929")),
      word(4, 2, 1, "describe", "silly", O("1F92A")),
      word(4, 4, 1, "action", "love", O("2764")),
      word(4, 6, 1, "describe", "calm", O("1F60C")),

      word(0, 1, 2, "describe", "worried", O("1F61F")),
      word(2, 1, 2, "describe", "bored", O("1F611")),
      word(2, 5, 2, "describe", "hot", O("1F975")),
      word(2, 7, 2, "describe", "cold", O("1F976")),
      word(4, 7, 2, "social", "I don't know", O("1F937")),
    ],
  },

  places: {
    name: "Places",
    buttons: [
      word(0, 0, 1, "thing", "home", M("house")),
      word(0, 2, 1, "thing", "school", M("school")),
      word(0, 4, 1, "thing", "outside", M("go_outside_,_to")),
      word(0, 6, 1, "thing", "car", M("car")),
      word(2, 0, 1, "thing", "store", M("shop_2")),
      word(2, 2, 1, "thing", "playground", M("jungle_gym")),
      word(2, 4, 1, "thing", "pool", M("swim_,_to")),
      word(2, 6, 1, "thing", "bed", M("single_bed")),
      word(4, 0, 1, "thing", "bus", M("bus")),
      word(4, 2, 1, "thing", "beach", M("beach")),
      word(4, 4, 1, "thing", "restaurant", M("cafe")),
    ],
  },

  body: {
    name: "Body",
    buttons: [
      word(0, 0, 1, "thing", "head", M("head")),
      word(0, 2, 1, "thing", "tummy", M("stomach_1")),
      word(0, 4, 1, "thing", "ear", M("ear")),
      word(0, 6, 1, "thing", "mouth", M("mouth")),
      word(2, 0, 1, "thing", "tooth", O("1F9B7")),
      word(2, 2, 1, "thing", "throat", M("throat")),
      word(2, 4, 1, "thing", "eye", M("eye")),
      word(2, 6, 1, "thing", "nose", O("1F443")),
      word(4, 0, 1, "thing", "arm", M("arm")),
      word(4, 2, 1, "thing", "hand", O("1F590")),
      word(4, 4, 1, "thing", "leg", M("leg")),
      word(4, 6, 1, "thing", "foot", M("foot")),

      word(0, 1, 2, "thing", "neck", M("neck")),
      word(0, 3, 2, "thing", "back", M("back_1")),
      word(4, 3, 2, "thing", "finger", M("finger")),
      word(4, 5, 2, "thing", "knee", M("knee")),
    ],
  },
};

// One tap away from anywhere. Three huge buttons that always fill the screen.
export const YES_NO = [
  { action: "word", type: "social", label: "yes", speak: "yes", picture: "symbols/openmoji/2705.svg" },
  { action: "word", type: "social", label: "no", speak: "no", picture: "symbols/openmoji/274C.svg" },
  { action: "word", type: "social", label: "maybe", speak: "maybe", picture: "symbols/openmoji/1F914.svg" },
];

export const allButtons = () => [...Object.values(BOARDS).flatMap(({ buttons }) => buttons), ...YES_NO];

// "I don't know" is saved as "i-dont-know.mp3"
export const clipName = (text) => text.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
