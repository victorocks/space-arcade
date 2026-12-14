/* Platform-native Store IDs for STARDUST (Google Play Games Services v2 & Apple Game Center) */
window.SD_STORE_IDS = {
  // Google Play Console -> Grow users -> Play Games Services -> Setup and management
  // Paste the generated opaque IDs (e.g. "CgkI...") for each leaderboard and achievement below.
  android: {
    leaderboards: {
      classic: 'CgkIw6e-0pcCEAIQAQ', // STARDUST Classic Best Score
      daily: 'CgkIw6e-0pcCEAIQAg',   // STARDUST Daily Challenge
      tide: 'CgkIw6e-0pcCEAIQAw',    // STARDUST Tidal Shift
      rush: 'CgkIw6e-0pcCEAIQBA'     // STARDUST 90s Rush
    },
    achievements: {
      first_merge: '',     // CgkI... First Accretion
      merges_50: '',       // CgkI... Orbital Alchemist
      merges_250: '',      // CgkI... Cosmic Veteran
      combo_3: '',         // CgkI... Chain Reaction
      combo_5: '',         // CgkI... Supernova Chain
      use_pulse: '',       // CgkI... Shockwave
      wild_merge: '',      // CgkI... Wild Alchemy
      twin_worlds: '',     // CgkI... Binary System
      close_call: '',      // CgkI... Event Horizon
      star_overdrive: '',  // CgkI... Supernova Overdrive
      tide_3000: '',       // CgkI... Tidal Navigator
      rush_2500: '',       // CgkI... Lightspeed Sprint
      score_2500: '',      // CgkI... Score Hunter
      score_10k: '',       // CgkI... Galactic Legend
      daily_win: '',       // CgkI... Daily Explorer
      daily_streak_3: ''   // CgkI... Solar Cycle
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
      merges_50: 'stardust_merges_50',
      merges_250: 'stardust_merges_250',
      combo_3: 'stardust_combo_3',
      combo_5: 'stardust_combo_5',
      use_pulse: 'stardust_use_pulse',
      wild_merge: 'stardust_wild_merge',
      twin_worlds: 'stardust_twin_worlds',
      close_call: 'stardust_close_call',
      star_overdrive: 'stardust_star_overdrive',
      tide_3000: 'stardust_tide_3000',
      rush_2500: 'stardust_rush_2500',
      score_2500: 'stardust_score_2500',
      score_10k: 'stardust_score_10k',
      daily_win: 'stardust_daily_win',
      daily_streak_3: 'stardust_daily_streak_3'
    }
  }
};
