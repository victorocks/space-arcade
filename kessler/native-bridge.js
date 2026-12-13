/* Native Capacitor 8 + Play Games Services v2 / Game Center Bridge for KESSLER */
(function () {
  'use strict';

  var Cap = window.Capacitor;
  var isNative = !!(Cap && typeof Cap.isNativePlatform === 'function' && Cap.isNativePlatform());
  var platform = (Cap && typeof Cap.getPlatform === 'function') ? Cap.getPlatform() : 'web';
  var Plugins = (Cap && Cap.Plugins) ? Cap.Plugins : {};
  var App = Plugins.App;
  var Share = Plugins.Share;
  var StatusBar = Plugins.StatusBar;
  var SplashScreen = Plugins.SplashScreen;
  var PlayGames = Plugins.PlayGames || Plugins.CapacitorPlayGames;
  var Haptics = Plugins.Haptics;
  var InAppReview = Plugins.InAppReview;
  var Preferences = Plugins.Preferences;

  // Bridge Capacitor native Haptics into KESSLER buzz(ms, style)
  window.KL_NATIVE_HAPTIC = function (style, ms) {
    if (!isNative || !Haptics) return false;
    try {
      var st = String(style || '').toLowerCase();
      if ((st === 'success' || st === 'warning' || st === 'error') && typeof Haptics.notification === 'function') {
        Haptics.notification({ type: st.toUpperCase() }).catch(function () {});
        return true;
      }
      if (typeof Haptics.impact === 'function') {
        var imp = st === 'heavy' ? 'HEAVY' : st === 'medium' ? 'MEDIUM' : 'LIGHT';
        Haptics.impact({ style: imp }).catch(function () {});
        return true;
      }
      if (typeof Haptics.vibrate === 'function') {
        Haptics.vibrate({ duration: ms || 12 }).catch(function () {});
        return true;
      }
    } catch (e) {}
    return false;
  };

  // Expose native text Share Sheet hook for KESSLER mission/daily/custom shares
  window.KL_NATIVE_SHARE_TEXT = async function (payload) {
    if (!isNative || !Share || typeof Share.share !== 'function') return false;
    try {
      await Share.share({
        title: (payload && payload.title) || 'KESSLER',
        text: String((payload && payload.text) || ''),
        dialogTitle: 'Share KESSLER Mission'
      });
      return true;
    } catch (e) {
      return false;
    }
  };

  if (isNative) {
    try {
      if (StatusBar && typeof StatusBar.setStyle === 'function') StatusBar.setStyle({ style: 'DARK' }).catch(function () {});
      if (StatusBar && typeof StatusBar.setBackgroundColor === 'function' && platform === 'android') {
        StatusBar.setBackgroundColor({ color: '#060b18' }).catch(function () {});
      }
      if (SplashScreen && typeof SplashScreen.hide === 'function') {
        window.addEventListener('load', function () { SplashScreen.hide().catch(function () {}); });
      }
    } catch (e) {}

    if (App && typeof App.addListener === 'function') {
      App.addListener('appStateChange', function (state) {
        if (!state || typeof state.isActive !== 'boolean') return;
        if (!state.isActive) {
          try { if (typeof window.KL_ON_PAUSE === 'function') window.KL_ON_PAUSE(); } catch (e) {}
          try { if (window.KL_CLOUD && typeof window.KL_CLOUD.syncNativePush === 'function') window.KL_CLOUD.syncNativePush(); } catch (e) {}
        } else {
          try { if (typeof window.KL_ON_RESUME === 'function') window.KL_ON_RESUME(); } catch (e) {}
        }
      });
      if (platform === 'android') {
        App.addListener('backButton', function () {
          try {
            if (typeof window.KL_HANDLE_BACK === 'function' && window.KL_HANDLE_BACK()) return;
          } catch (e) {}
          try {
            if (typeof App.exitApp === 'function') App.exitApp();
          } catch (e) {}
        });
      }
    }
  }

  // Register Play Games Services v2 (Android) / GameKit (iOS) adapter into KL_CLOUD when running natively
  function setupCloudAdapter() {
    if (!isNative || !PlayGames || !window.KL_CLOUD || typeof window.KL_CLOUD.registerNativeProvider !== 'function') return false;
    var storeKey = platform === 'ios' ? 'ios' : 'android';
    var providerId = platform === 'ios' ? 'icloud' : 'play';
    var ids = (window.KL_STORE_IDS && window.KL_STORE_IDS[storeKey]) || { leaderboards: {}, achievements: {} };
    var initPromise = null;
    var signedIn = false;
    var cachedPlayerId = '';
    var cachedDisplayName = '';

    function ensureInit() {
      if (initPromise) return initPromise;
      if (typeof PlayGames.initialize !== 'function') {
        initPromise = Promise.resolve();
        return initPromise;
      }
      initPromise = Promise.resolve().then(function () {
        if (typeof PlayGames.addListener === 'function') {
          PlayGames.addListener('signInStateChanged', function (st) {
            signedIn = !!(st && st.signedIn);
            if (st && st.player) {
              cachedPlayerId = st.player.playerId || cachedPlayerId;
              cachedDisplayName = st.player.displayName || cachedDisplayName;
            }
            if (window.KL_CLOUD && typeof window.KL_CLOUD.notifyAuthChange === 'function') window.KL_CLOUD.notifyAuthChange();
          });
        }
        return PlayGames.initialize();
      }).catch(function () {});
      return initPromise;
    }

    async function ensurePlayerId() {
      if (cachedPlayerId) return cachedPlayerId;
      try {
        if (typeof PlayGames.getPlayer === 'function') {
          var p = await PlayGames.getPlayer();
          if (p && p.playerId) cachedPlayerId = p.playerId;
          if (p && p.displayName) cachedDisplayName = p.displayName;
        }
      } catch (e) {}
      return cachedPlayerId;
    }

    var adapter = {
      name: platform === 'ios' ? 'Apple Game Center' : 'Google Play Games',
      signIn: async function (silent) {
        await ensureInit();
        var res = await PlayGames.signIn({ silent: !!silent });
        signedIn = !!(res && res.signedIn);
        if (res && res.player) {
          cachedPlayerId = res.player.playerId || cachedPlayerId;
          cachedDisplayName = res.player.displayName || cachedDisplayName;
        }
        if (window.KL_CLOUD && typeof window.KL_CLOUD.notifyAuthChange === 'function') window.KL_CLOUD.notifyAuthChange();
        return res;
      },
      isSignedInSync: function () { return signedIn; },
      isSignedIn: async function () {
        await ensureInit();
        var res = await PlayGames.isSignedIn();
        signedIn = !!(res && res.signedIn);
        return signedIn;
      },
      getPlayerName: function () { return cachedDisplayName; },
      submitScore: async function (opts) {
        var mode = opts && opts.mode;
        var score = Math.max(0, Math.round(Number(opts && opts.score) || 0));
        var lbId = ids.leaderboards && ids.leaderboards[mode];
        if (!lbId) return { ok: false, reason: 'missing_id' };
        await ensureInit();
        if (typeof PlayGames.submitScore === 'function') {
          await PlayGames.submitScore({ leaderboardId: lbId, score: score });
          return { ok: true };
        }
        return { ok: false, reason: 'unsupported' };
      },
      unlockAchievement: async function (opts) {
        var key = opts && opts.id;
        var achId = ids.achievements && ids.achievements[key];
        if (!achId) return { ok: false, reason: 'missing_id' };
        await ensureInit();
        if (typeof PlayGames.unlockAchievement === 'function') {
          await PlayGames.unlockAchievement({ id: achId });
          return { ok: true };
        }
        return { ok: false, reason: 'unsupported' };
      },
      showLeaderboard: async function (opts) {
        var mode = opts && opts.mode;
        var lbId = ids.leaderboards && ids.leaderboards[mode];
        await ensureInit();
        if (lbId && typeof PlayGames.showLeaderboard === 'function') {
          return PlayGames.showLeaderboard({ leaderboardId: lbId });
        }
        if (typeof PlayGames.showAllLeaderboards === 'function') {
          return PlayGames.showAllLeaderboards();
        }
      },
      showAllLeaderboards: async function () {
        await ensureInit();
        if (typeof PlayGames.showAllLeaderboards === 'function') return PlayGames.showAllLeaderboards();
      },
      showAchievements: async function () {
        await ensureInit();
        if (typeof PlayGames.showAchievements === 'function') return PlayGames.showAchievements();
      },
      push: async function (jsonStr) {
        if (Preferences && typeof Preferences.set === 'function') {
          Preferences.set({ key: 'kessler_save_v1', value: String(jsonStr) }).catch(function () {});
        }
        await ensureInit();
        var pid = await ensurePlayerId();
        if (!pid || typeof PlayGames.saveSnapshot !== 'function') return { ok: false, reason: 'not_signed_in' };
        await PlayGames.saveSnapshot({
          name: 'kessler-save-v1',
          data: String(jsonStr),
          description: 'KESSLER Orbital Progress',
          expectedPlayerId: pid
        });
        return { ok: true };
      },
      pull: async function () {
        await ensureInit();
        var pid = await ensurePlayerId();
        if (typeof PlayGames.loadSnapshot === 'function') {
          try {
            var res = await PlayGames.loadSnapshot({
              name: 'kessler-save-v1',
              expectedPlayerId: pid || undefined
            });
            if (res && res.snapshot && res.snapshot.data) return res.snapshot.data;
          } catch (e) {}
        }
        if (Preferences && typeof Preferences.get === 'function') {
          try {
            var pref = await Preferences.get({ key: 'kessler_save_v1' });
            if (pref && pref.value) return pref.value;
          } catch (e) {}
        }
        return null;
      },
      requestReview: async function () {
        if (InAppReview && typeof InAppReview.requestReview === 'function') {
          return InAppReview.requestReview();
        }
      }
    };

    window.KL_CLOUD.registerNativeProvider(providerId, adapter);
    // Attempt silent native sign-in on boot so snapshots and leaderboards stay synced without prompting
    adapter.signIn(true).then(function (res) {
      if (res && res.signedIn && typeof window.KL_CLOUD.pullNative === 'function') {
        window.KL_CLOUD.pullNative(function (cloudData) {
          if (window.KESSLER_UI && window.KESSLER_UI.sv && cloudData && cloudData.totalStars >= (window.KESSLER_UI.sv.d.totalStars || 0)) {
            window.KESSLER_UI.sv.d = cloudData;
            if (typeof window.KESSLER_UI.sv.save === 'function') window.KESSLER_UI.sv.save();
            if (typeof window.KESSLER_UI.refreshTitle === 'function') window.KESSLER_UI.refreshTitle();
          }
        });
      }
    }).catch(function () {});
    return true;
  }

  setupCloudAdapter();
})();
