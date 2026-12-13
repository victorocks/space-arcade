/* Platform-native Store IDs for KESSLER (Google Play Games Services v2 & Apple Game Center) */
window.KL_STORE_IDS = {
  // Google Play Console -> Grow users -> Play Games Services -> Setup and management
  // Paste the generated opaque IDs (e.g. "CgkI...") for each leaderboard and achievement below.
  android: {
    leaderboards: {
      stars: '',      // CgkI... KESSLER Total Stars
      streak: '',     // CgkI... KESSLER Best Daily Streak
      rank_score: ''  // CgkI... KESSLER Director Score
    },
    achievements: {
      first_clear: '',  // CgkI... First Catch
      star3_1: '',      // CgkI... Precision Orbit
      star3_5: '',      // CgkI... Orbital Ace
      star3_all: '',    // CgkI... Flawless Skies
      no_undo: '',      // CgkI... First Try
      burn_5: '',       // CgkI... Atmospheric Cleaner
      use_laser: '',    // CgkI... Laser Operator
      use_sail: '',     // CgkI... Solar Sailor
      clear_iss: '',    // CgkI... Station Guardian
      clear_geo: '',    // CgkI... High Altitude
      clear_all: '',    // CgkI... Sky Sweeper
      daily_unlock: '', // CgkI... Certified Director
      daily_win: '',    // CgkI... Daily Shift
      streak_3: '',     // CgkI... Steady Orbit
      patches_10: ''    // CgkI... Orbital Historian
    }
  },
  // App Store Connect -> Services -> Game Center -> Leaderboards & Achievements
  ios: {
    leaderboards: {
      stars: 'kessler_stars',
      streak: 'kessler_streak',
      rank_score: 'kessler_rank_score'
    },
    achievements: {
      first_clear: 'kessler_first_clear',
      star3_1: 'kessler_star3_1',
      star3_5: 'kessler_star3_5',
      star3_all: 'kessler_star3_all',
      no_undo: 'kessler_no_undo',
      burn_5: 'kessler_burn_5',
      use_laser: 'kessler_use_laser',
      use_sail: 'kessler_use_sail',
      clear_iss: 'kessler_clear_iss',
      clear_geo: 'kessler_clear_geo',
      clear_all: 'kessler_clear_all',
      daily_unlock: 'kessler_daily_unlock',
      daily_win: 'kessler_daily_win',
      streak_3: 'kessler_streak_3',
      patches_10: 'kessler_patches_10'
    }
  }
};
