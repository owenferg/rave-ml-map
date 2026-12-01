// Last.fm API key, used to follow what a listener is playing.
// Get a free one at https://www.last.fm/api/account/create (only the "API key" is needed,
// never the shared secret). It's fine for this to be public: it only reads public data.
const LASTFM_API_KEY = 'f2c239c2ce57f4aa070509862b4356f5';

// How often to check Last.fm for the current song, in milliseconds
const LASTFM_POLL_MS = 10000;
