//! The games on the Games page. Newest first. A cover is assets/games/<cover>.webp, 340 by 510 pixels.
//! The ones at the top of the page also need a 600 by 900 one in assets/games/large/.

pub struct Game {
    pub name: &'static str,
    pub cover: &'static str,
    pub genre: &'static str,
    /// Where it was played. Empty in the top rows, which stay short.
    pub on: &'static str,
    /// Expansions, or how far it got.
    pub note: &'static str,
    /// A page that helped: its address and the text to show.
    pub help: Option<(&'static str, &'static str)>,
}

const fn game(name: &'static str, cover: &'static str, genre: &'static str, on: &'static str) -> Game {
    Game { name, cover, genre, on, note: "", help: None }
}

impl Game {
    const fn note(self, note: &'static str) -> Self { Game { note, ..self } }
    const fn help(self, href: &'static str, text: &'static str) -> Self { Game { help: Some((href, text)), ..self } }
}

/// In order, best first.
pub const TOP: &[Game] = &[
    game("Armored Core 6", "armored-core-6", "Vehicular combat, Linear", ""),
    game("Hollow Knight", "hollow-knight", "Metroidvania, Soulslike", ""),
    game("Final Fantasy 15", "final-fantasy-15", "JRPG, Open World", ""),
];

pub const PLAYING: &[Game] = &[
    game("Path of Exile 2", "path-of-exile-2", "Action RPG, Hack and Slash", ""),
    game("Kingdom Come: Deliverance", "kingdom-come", "RPG, Open World", ""),
];

pub const COMPLETED: &[Game] = &[
    game("Hollow Knight", "hollow-knight", "Metroidvania, Soulslike", "Steam"),
    game("Indiana Jones and the Great Circle", "indiana-jones", "Action, Adventure", "Xbox"),
    game("Where Winds Meet", "where-winds-meet", "Action, RPG, Open World", "Steam").note("Main story so far"),
    game("Gears of War: Ultimate Edition", "gears-of-war", "TPS, Linear", "Xbox"),
    game("Call of Duty: Black Ops 7", "black-ops-7", "FPS", "Xbox"),
    game("Clair Obscur: Expedition 33", "expedition-33", "Turn-based RPG", "Xbox"),
    game("Battlefield 6", "battlefield-6", "FPS, Linear", "Steam"),
    game("Sekiro: Shadows Die Twice", "sekiro", "Action, Adventure, Soulslike", "Steam"),
    game("Wuchang: Fallen Feathers", "wuchang", "Action, RPG, Soulslike", "Xbox"),
    game("Hellblade: Senua's Sacrifice", "hellblade", "Action, Adventure, Linear", "Steam"),
    game("The Gunk", "the-gunk", "Action, Adventure, Linear", "Steam"),
    game("Star Wars Battlefront 2", "battlefront-2", "FPS, TPS, Linear", "Steam"),
    game("Vanquish", "vanquish", "TPS, Linear", "Steam"),
    game("Quantum Break", "quantum-break", "TPS, Linear", "Steam"),
    game("High on Life", "high-on-life", "FPS, Adventure", "Steam").note("DLC: High on Knife"),
    game("Metro 2033 Redux", "metro-2033", "FPS, Linear", "Steam"),
    game("Gungrave G.O.R.E", "gungrave-gore", "TPS, Linear", "Steam"),
    game("Star Wars: The Force Unleashed", "force-unleashed", "Action, Hack and Slash, Linear", "Steam"),
    game("Mirror's Edge", "mirrors-edge", "Action, Parkour, Linear", "Steam"),
    game("Nier: Automata", "nier-automata", "Action, RPG, Open World", "Steam"),
    game("Metal Gear Solid 5: Ground Zeroes", "ground-zeroes", "Action, Stealth", "Steam"),
    game("Marvel's Guardians of the Galaxy", "guardians-of-the-galaxy", "Action, Adventure, Linear", "Steam"),
    game("Evil West", "evil-west", "Action, TPS, Linear", "Steam"),
    game("Saints Row: Gat out of Hell", "gat-out-of-hell", "Action, TPS, Open World", "Steam"),
    game("Devil May Cry", "devil-may-cry", "Action, Hack and Slash, Linear", "Steam"),
    game("Final Fantasy 16", "final-fantasy-16", "Action, RPG", "Steam"),
    game("Warhammer 40,000: Space Marine", "space-marine", "TPS, Hack and Slash, Linear", "Steam"),
    game("Final Fantasy 15", "final-fantasy-15", "JRPG, Open World", "Steam"),
    game("Assassin's Creed Rogue", "ac-rogue", "Action, Stealth, Open World", "Steam"),
    game("Assassin's Creed Mirage", "ac-mirage", "Action, Stealth, Open World", "Steam"),
    game("Borderlands", "borderlands", "Action, Adventure, Semi-open World", "Steam"),
    game("Bulletstorm: Full Clip Edition", "bulletstorm", "FPS, Linear", "Steam"),
    game("Deadpool", "deadpool", "Action, Adventure, Linear", "PC"),
    game("Suicide Squad: Kill the Justice League", "suicide-squad", "Action, Adventure, TPS, Open World", "Steam"),
    game("Marlow Briggs and the Mask of Death", "marlow-briggs", "Action, Adventure, Hack and Slash, Linear", "Steam"),
    game("Sleeping Dogs", "sleeping-dogs", "Action, Adventure, Open World", "Steam").note("DLC: Nightmare in North Point, Year of the Snake"),
    game("Mad Max", "mad-max", "Action, Adventure, Open World", "Steam").help("https://steamcommunity.com/sharedfiles/filedetails/?id=515121221", "Map and guide"),
    game("Batman: Arkham Asylum", "arkham-asylum", "Action, Adventure, Linear", "Steam"),
    game("Call of Duty: Black Ops 6", "black-ops-6", "FPS, Linear", "Xbox"),
    game("Wo Long: Fallen Dynasty", "wo-long", "Action, RPG, Soulslike, Linear", "Xbox"),
    game("Dragon Ball: Sparking! Zero", "sparking-zero", "Fighting, Linear", "Steam"),
    game("Warhammer 40,000: Space Marine 2", "space-marine-2", "TPS, Hack and Slash, Linear", "PC"),
    game("Call of Duty: Modern Warfare 2 (2022)", "modern-warfare-2", "FPS, Linear", "Steam"),
    game("Titanfall 2", "titanfall-2", "FPS, Vehicular combat, Linear", "Steam"),
    game("Armored Core 6", "armored-core-6", "Vehicular combat, Linear", "PC").note("Good ending done, 2 more in NG+ and NG++").help("https://ac-companion.app/", "AC Companion"),
    game("Lies of P", "lies-of-p", "Action, RPG, Soulslike, Linear", "PC"),
    game("Dark Souls 3", "dark-souls-3", "Action, RPG, Soulsborne, Linear", "PC").note("DLC: Ashes of Ariandel, The Ringed City"),
    game("Doom (2016)", "doom", "FPS, Linear", "Steam"),
    game("Black Myth: Wukong", "black-myth-wukong", "Action, RPG, Linear", "Steam"),
    game("Ghost of Tsushima", "ghost-of-tsushima", "Action, Adventure, Open World", "PC").note("DLC: Iki Island"),
    game("Elden Ring", "elden-ring", "JRPG, Soulsborne, Open World", "Steam").note("DLC: Shadow of the Erdtree"),
    game("It Takes Two", "it-takes-two", "Co-op, Action, Adventure, Linear", "PS5"),
    game("Call of Duty: Infinite Warfare", "infinite-warfare", "FPS, Linear", "PC"),
    game("Battlefield 4", "battlefield-4", "FPS, Linear", "PC"),
];
