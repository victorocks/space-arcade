/* Platform-native Store IDs for STARDUST (Google Play Games Services v2 & Apple Game Center) */
window.SD_STORE_IDS = {
  // Google Play Console -> Grow users -> Play Games Services -> Setup and management
  // Paste the generated opaque IDs (e.g. "CgkI...") for each leaderboard and achievement below.
  android: {
    leaderboards: {
      classic: '', // CgkI... (STARDUST Classic Best Score)
      daily: '',   // CgkI... (STARDUST Daily Challenge)
      tide: '',    // CgkI... (STARDUST Tidal Shift)
      rush: ''     // CgkI... (STARDUST 90s Rush)
    },
    achievements: {
      first_merge: '',  // CgkI... First Accretion
      make_moon: '',    // CgkI... Lunar Forge
      make_mars: '',    // CgkI... Red Planet
      make_earth: '',   // CgkI... Pale Blue Dot
      make_saturn: '',  // CgkI... Lord of the Rings
      make_jupiter: '', // CgkI... King of Worlds
      make_star: '',    // CgkI... Stellar Ignition
      combo_3: '',      // CgkI... Chain Reaction
      combo_5: '',      // CgkI... Supernova Chain
      use_pulse: '',    // CgkI... Shockwave
      wild_merge: '',   // CgkI... Wild Alchemy
      codex_8: '',      // CgkI... Cosmic Scholar
      codex_all: '',    // CgkI... Master Astronomer
      score_2500: '',   // CgkI... Score Hunter
      score_10k: '',    // CgkI... Galactic Legend
      daily_win: ''     // CgkI... Daily Explorer
    }
  },
  // App Store Connect -> Services -> Game Center -> Leaderboards & Achievements
  ios: {
    leaderboards: {
      classic: 'stardust_classic',
      daily: 'stardust_daily',
      tide: 'stardust_tide',
      rush: 'stardust_rush'
    },
    achievements: {
      first_merge: 'stardust_first_merge',
      make_moon: 'stardust_make_moon',
      make_mars: 'stardust_make_mars',
      make_earth: 'stardust_make_earth',
      make_saturn: 'stardust_make_saturn',
      make_jupiter: 'stardust_make_jupiter',
      make_star: 'stardust_make_star',
      combo_3: 'stardust_combo_3',
      combo_5: 'stardust_combo_5',
      use_pulse: 'stardust_use_pulse',
      wild_merge: 'stardust_wild_merge',
      codex_8: 'stardust_codex_8',
      codex_all: 'stardust_codex_all',
      score_2500: 'stardust_score_2500',
      score_10k: 'stardust_score_10k',
      daily_win: 'stardust_daily_win'
    }
  }
};
