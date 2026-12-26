// How each vibe looks. The five published ones have their own view; the rest share a landscape in their colour.
export const VIEWS = {
  'night-drive': { scene: 'night', font: 'Tilt Neon', light: '#ff7fb6' },
  'rainy-window': { scene: 'rain', font: 'Gochi Hand', light: '#ffc98a' },
  'morning-walk-to-school': { scene: 'morning', font: 'Chango', light: '#ffe0a3' },
  'boss-fight': { scene: 'boss', font: 'New Rocker', light: '#ff8a3c' },
  'sad-robot-credits': { scene: 'robot', font: 'Michroma', light: '#a5efe2' },
};
export const PLAIN_FONT = 'Gabarito';

const ALL = {
  Mood: 'Quiet Sadness 5d6f94|Pure Joy ffc21a|Heartbreak a3213f|Hopeful 8fcf7a|Angry d62718|Dreamy b9a5e2|Nostalgic d99a5b|Calm 9cc9c4|Lonely in a Crowd 6d6a75|In Love f27a9b',
  Moment: 'Night Drive 2a2a6e|Morning Walk To School ffd65c|Early Morning f6c7a8|Late Study 3f5b4c|Gym ff5a1f|Getting Ready to Go Out e0379a|Cooking c9502b|Falling Asleep 34406b|Long Train Ride 7c9a6d|Last Song of the Party 8a2f8f',
  Place: 'Budapest at Night 8c6a1f|Empty Beach e8d3a2|Small Café 7a4a2e|Forest Cabin 2f5d3a|Desert Highway d9743a|Tokyo Backstreets e23d62|Old Bookshop 8b5e3c|Rooftop 6aa5d8',
  Weather: 'Rainy Window 6f8795|First Snow e6eef2|Heatwave ff8a3c|Thunderstorm 3b3f58|Foggy Morning b8bfc0|Golden Hour f2a93b|Autumn Leaves b5532a|Spring Is Back a9d65c|Winter Night 1f3a5f|Windy Coast 4f9aa0',
  Era: '60s Sunshine f7b538|70s Groove a8551e|80s Neon ff2e88|90s Bedroom 7b8f4b|2000s Indie c4472b|2010s Tumblr 5fb3b3|Old Jazz Club 4b1f2a|Early Internet 2a4bd8|Rave Years b6e62a',
  Scene: 'End Credits of a Sad Robot Film 2f6f73|Heist 3a3f46|Boss Fight b3121d|Space Drift 3a2a5c|Western Showdown c98a4b|Training Montage e8452c|First Kiss f4a6b5|Spy in Vienna 5a6650|Village Festival e8a51c',
};

// Starter search words. When a vibe gets its playlist, its full list in vibes.json takes over: remove its line here.
const WORDS = {
  'Quiet Sadness': 'sad, feeling down, crying, lonely, tears, blue, depressed, numb, cry, empty, grief, rough day, hurt, died, funeral, loss',
  'Pure Joy': 'happy, joyful, cheerful, good mood, dancing, cleaning, smiling, best day ever, celebrate, birthday, laughing, excited, great news',
  'Heartbreak': 'breakup, broke up, my ex, dumped, missing you, crying, broken heart, moving on, heartbroken, cheated, lost her, lost him, single again, divorce, betrayed',
  'Hopeful': 'hope, optimistic, new beginning, fresh start, better days, motivation, believe, things get better, recovery, graduation, starting over, positive',
  'Angry': 'mad, furious, rage, pissed off, hate, annoyed, screaming, frustrated, annoying, irritated, argument, revenge, fed up, slam the door',
  'Dreamy': 'dream, daydream, daydreaming, floating, clouds, hazy, shoegaze, soft, magical, fairy tale, drifting, surreal, zoned out',
  'Nostalgic': 'nostalgia, memories, childhood, throwback, old times, growing up, remember, old photos, used to be, grandma, grandparents, the good old days, reunion, hometown, school days',
  'Calm': 'relax, relaxing, chill, peaceful, quiet, meditation, slow, breathe, stress, yoga, spa, bath, unwind, anxious, anxiety, stressed, rest, bored, painting, drawing',
  'Lonely in a Crowd': 'lonely, alone, crowd, party, invisible, left out, outsider, strangers, disappear, shy, nobody understands, awkward, left alone, isolated',
  'In Love': 'love, crush, romantic, butterflies, date, valentine, girlfriend, boyfriend, said yes, engaged, wedding, anniversary, soulmate, holding hands, falling for, cuddling, cuddle, hugging',
  'Early Morning': 'dawn, sunrise, waking up, quiet morning, breakfast, first light, 5am, morning, pancakes, sunday morning, wake up, alarm, early',
  'Late Study': 'study, studying, homework, exam, exams, focus, library, concentration, lofi, concentrate, working, deadline, essay, coding, assignment, writing, chess, puzzle',
  'Gym': 'workout, training, running, lifting, hyped, pumped up, sweat, energy, cardio, boxing, exercise, jogging, push ups, muscle, sport, football',
  'Getting Ready to Go Out': 'getting ready, going out, makeup, friday night, mirror, party, outfit, confident, hyped, main character, dressing up, perfume, saturday night, feeling myself, hair',
  'Cooking': 'kitchen, dinner, baking, food, recipe, lunch, cleaning, hungry, pancakes, pasta, family dinner, chopping, oven, eating, dishes',
  'Falling Asleep': 'sleep, sleepy, tired, bedtime, insomnia, lullaby, in bed, nap, ceiling, cannot sleep, dozing, pillow, awake, midnight, rest',
  'Long Train Ride': 'train, travel, trip, journey, window seat, station, commute, countryside, plane, flight, airport, bus ride, backpacking, passenger, traveling',
  'Last Song of the Party': 'party, friends, dancing, last dance, end of the night, singing along, goodbye, drunk, house party, birthday party, prom, karaoke, last call, everyone singing',
  'Budapest at Night': 'budapest, danube, tram, bridges, hungary, city at night, night walk',
  'Empty Beach': 'beach, sea, ocean, sand, waves, swimming, vacation, holiday, island, shore, tropical, seaside, summer is over',
  'Small Café': 'coffee, coffee shop, cafe, latte, espresso, croissant, slow morning, acoustic, brunch, tea shop, bakery, barista, pastry',
  'Forest Cabin': 'forest, cabin, woods, campfire, fireplace, nature, trees, hiking, folk, camping, lost in the woods, mountains, lake, wooden house, outdoors',
  'Desert Highway': 'desert, road trip, dust, america, route 66, sunburnt, guitar, open road',
  'Tokyo Backstreets': 'tokyo, japan, japanese, city pop, anime, ramen, neon alley, vending machine',
  'Old Bookshop': 'books, bookshop, library, dusty, antique, poetry, quiet corner, dark academia',
  'Rooftop': 'roof, skyline, view, summer night, city view, sunset, stars, above the city, watching the city, balcony, fireworks, on top of the world, height',
  'First Snow': 'snow, snowing, snowfall, winter, christmas, cold, december, snowflakes, snowman, sledding, skiing, holidays, gloves, chilly',
  'Heatwave': 'summer, hot, heat, sweating, sunny, vacation, holiday, pool, ice cream, barbecue, bbq, sunburn, water fight, july, august',
  'Thunderstorm': 'storm, stormy, thunder, lightning, dark, scary, power cut, dramatic, hurricane, heavy rain, horror, haunted, creepy, danger, ghost, ghosts',
  'Foggy Morning': 'fog, foggy, mist, misty, grey, hazy, eerie, silence',
  'Golden Hour': 'sunset, golden, warm light, evening sun, dusk, late summer, glow',
  'Autumn Leaves': 'autumn, fall, leaves, october, november, halloween, pumpkin, sweater',
  'Spring Is Back': 'spring, flowers, april, blossom, picnic, birds, green, bike ride',
  'Winter Night': 'winter, cold night, snow, fireplace, christmas, january, frozen, northern lights, cold outside, freezing, new year, cold, hot chocolate',
  'Windy Coast': 'wind, windy, coast, cliffs, sea, seagulls, lighthouse, sailing',
  '60s Sunshine': '60s, sixties, 1960s, summer, hippie, flower power, surf, oldies',
  '70s Groove': '70s, seventies, 1970s, disco, funk, soul, dancing, roller skates',
  '80s Neon': '80s, eighties, 1980s, synth, synthpop, arcade, retro, new wave, vhs, stranger things, aerobics, power ballad, hair spray',
  '90s Bedroom': '90s, nineties, 1990s, grunge, posters, cassette, teenager, alternative, hip hop, old school, boy band, mixtape, mtv',
  '2000s Indie': '2000s, noughties, early 2000s, indie rock, guitars, skinny jeans, garage rock',
  '2010s Tumblr': '2010s, tumblr, indie pop, sad girl, aesthetic, flower crown, teenage',
  'Old Jazz Club': 'jazz, saxophone, piano, whiskey, smoky, swing, trumpet, blues',
  'Early Internet': 'internet, computer, windows xp, dial up, msn, 2000s, online, chatroom, y2k, minecraft, video games, myspace, old games, forum, pixel',
  'Rave Years': 'rave, techno, club, clubbing, warehouse, dancing, strobe, trance, edm, festival, bass, dj, all night, dance floor',
  'Heist': 'robbery, bank, stealing, thief, getaway, casino, sneaking, crime, illegal, break in, stole, criminal, smooth, sneaky, escape, chased, chase, on the run',
  'Space Drift': 'space, floating, astronaut, zero gravity, stars, galaxy, ambient, universe, planets, rocket, moon, weightless, cosmic, alien',
  'Western Showdown': 'western, cowboy, wild west, duel, saloon, horse, gunslinger, desert',
  'Training Montage': 'training, montage, motivation, never give up, running, hyped, rocky, comeback, boxing match, underdog, winning, champion, work hard, race, marathon',
  'First Kiss': 'kiss, crush, butterflies, young love, nervous, prom, romance, teenage, first date, first love, blushing, shy, movie night',
  'Spy in Vienna': 'spy, spies, secret agent, undercover, cold war, mission, vienna, mystery, detective, noir, james bond, suspicious, secret, following someone',
  'Village Festival': 'festival, village, folk, folk dance, medieval, tavern, fair, wedding, accordion, knights, dragons, castle, fantasy',
};

const rgb = hex => [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

export function allVibes(made, playlists) {
  let n = 0;
  return Object.entries(ALL).flatMap(([category, row]) => row.split('|').map(entry => {
    const vibe = entry.slice(0, -7), hex = entry.slice(-6), full = made.find(m => m.vibe === vibe), list = full && playlists[full.id], ready = list?.songs > 0;
    return {
      vibe, category, words: full?.words ?? WORDS[vibe]?.split(', ') ?? [], about: full?.about ?? '', songs: ready ? full.songs : [], url: ready ? list.url : undefined, count: list?.songs,
      view: { scene: 'land', font: PLAIN_FONT, light: '#' + hex, ...VIEWS[full?.id], seed: ++n * 1.37, rgb: rgb(hex) },
    };
  }));
}
