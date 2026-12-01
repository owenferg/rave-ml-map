// The playlist, in order: "SONGS ABOUT A LOCATION"
// https://open.spotify.com/playlist/4IcGe5pEUUgKPv6L9HI3ap
//
// Each song needs song/artist/place, plus ONE way of locating it:
//
//   1. Nothing extra → `place` (or `geocode`) is looked up on OpenStreetMap (Nominatim).
//      The map frames the whole area and outlines it. Best for countries, states, cities.
//   2. bbox: [west, south, east, north] → frame exactly this box (no lookup).
//   3. coords: [lng, lat] (+ optional zoom, default 10) → fly to a point (no lookup).
//      Best for single spots: a building, a street, a coordinate.
//
// Optional:
//   wiki:    exact English Wikipedia article title for the place summary
//   cover:   album art URL (these are Spotify's); album name is found on iTunes if `album` is left out
//   lastfm:  { artist, track } extra names to match if Last.fm/Spotify title the song differently
//   spotify: track id, kept for reference
const PLAYLIST = [
  {
    song: 'Beverly Hills',
    artist: 'Weezer',
    place: 'Beverly Hills, California',
    wiki: 'Beverly Hills, California',
    cover: 'https://i.scdn.co/image/ab67616d0000b273a9def696688b8353ad8511ad',
    spotify: '1yKu2MhpwzDXXH2tzG6xoa'
  },
  {
    song: 'Twelve Mile Train Tracks',
    artist: 'First Day Back',
    // TODO: best guess. The band is from Santa Cruz; the coast rail line ends at
    // Davenport, ~11-12 miles north of town. Ask the submitter at the reveal and fix.
    place: 'Santa Cruz Branch Line, Davenport, California',
    wiki: 'Santa Cruz Branch',
    coords: [-122.1919, 37.0119],
    zoom: 13,
    cover: 'https://i.scdn.co/image/ab67616d0000b27395be210d3b58d0796e577798',
    spotify: '2NEUltTtPJLgn4dOStFjGS'
  },
  {
    song: 'Seville',
    artist: 'Pinback',
    place: 'Seville, Spain',
    wiki: 'Seville',
    cover: 'https://i.scdn.co/image/ab67616d0000b273308a4eaf05d15e6269b4364a',
    spotify: '3bhF5GkzLFC5X7xIcd3dhW'
  },
  {
    song: 'Kyoto (feat. Sirah)',
    artist: 'Skrillex, Sirah',
    place: 'Kyoto, Japan',
    wiki: 'Kyoto',
    cover: 'https://i.scdn.co/image/ab67616d0000b2736081278cb62df2757d55633b',
    spotify: '3FUZpoj9VV0sgc8RqbS3xQ'
  },
  {
    song: 'Minas Geraes',
    artist: 'Milton Nascimento',
    place: 'Minas Gerais, Brazil',
    wiki: 'Minas Gerais',
    cover: 'https://i.scdn.co/image/ab67616d0000b2736cad3239a79ec88cfb0addbf',
    spotify: '3YfLhFpdbH8HCaVjPGYkUe'
  },
  {
    song: '27a Pitfield St',
    artist: 'Bassvictim',
    // Exact number not mapped in OpenStreetMap; this is the street itself
    place: 'Pitfield Street, Hoxton, London',
    wiki: 'Hoxton',
    coords: [-0.08344, 51.52926],
    zoom: 16.5,
    cover: 'https://i.scdn.co/image/ab67616d0000b27316c65ee88a72a9d2df2b1aa1',
    spotify: '3zakxPIQHKsT9gbzahvFeI'
  },
  {
    song: 'She Makes Me Think Of Endicott',
    artist: 'Gary Wilson',
    place: 'Endicott, New York',
    wiki: 'Endicott, New York',
    cover: 'https://i.scdn.co/image/ab67616d0000b273ab2b3453f98e84cb2a952aca',
    spotify: '4jup3TgjWiAu0HsR3YzzV0'
  },
  {
    song: 'The Start of Your Ending (41st Side)',
    artist: 'Mobb Deep',
    // "41st Side" = Queensbridge Houses, along 41st Avenue in Long Island City
    place: 'Queensbridge Houses, Queens, New York',
    wiki: 'Queensbridge Houses',
    coords: [-73.9435, 40.7555],
    zoom: 16,
    cover: 'https://i.scdn.co/image/ab67616d0000b2733789f564b75140c1fd2228cc',
    spotify: '5DGnlowf1fjT7VWsoeRDlb'
  },
  {
    song: 'Snow is Falling in Manhattan',
    artist: 'Purple Mountains',
    place: 'Manhattan, New York',
    wiki: 'Manhattan',
    cover: 'https://i.scdn.co/image/ab67616d0000b27388cea355ba046594ed548eff',
    spotify: '5M9urPA8G6ogiqaEwGSqua'
  },
  {
    song: 'Map Ref. 41°N 93°W',
    artist: 'Wire',
    lastfm: { track: 'Map Ref 41 Degrees N 93 Degrees W' }, // Spotify's spelling
    // The exact coordinate: farmland in Monroe County, Iowa
    place: '41°N 93°W, Monroe County, Iowa',
    wiki: 'Monroe County, Iowa',
    coords: [-93, 41],
    zoom: 9,
    cover: 'https://i.scdn.co/image/ab67616d0000b2731b686012471336aa93fd0c7d',
    spotify: '6q6ONvx8Dc3qC7YjfMLF0o'
  },
  {
    song: 'Summertime In The LBC',
    artist: 'Dove Shack',
    place: 'Long Beach, California',
    wiki: 'Long Beach, California',
    cover: 'https://i.scdn.co/image/ab67616d0000b2731f194f839005ff748976a6a9',
    spotify: '7yOze3trRklt4gGPGyjVwN'
  }
];
