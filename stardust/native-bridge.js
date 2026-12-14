/* Capacitor 8 Native Bridge for STARDUST (Play Games Services v2 & Apple Game Center) */
(function () {
  var C = window.Capacitor;
  if (!C || !C.Plugins) return;
  var P = C.Plugins;
  var isNative = !!(C.isNativePlatform && C.isNativePlatform());
  var plat = (C.getPlatform && C.getPlatform()) || 'web';

  if (isNative && P.StatusBar && P.StatusBar.setStyle) {
    try { P.StatusBar.setStyle({ style: 'DARK' }); } catch (e) {}
    try { if (P.StatusBar.setBackgroundColor) P.StatusBar.setBackgroundColor({ color: '#03041a' }); } catch (e) {}
  }
  if (isNative && P.SplashScreen && P.SplashScreen.hide) {
    setTimeout(function () { try { P.SplashScreen.hide(); } catch (e) {} }, 250);
  }
  if (isNative && P.App && P.App.addListener) {
    P.App.addListener('appStateChange', function (st) {
      if (st && !st.isActive) {
        if (typeof window.SD_ON_PAUSE === 'function') window.SD_ON_PAUSE();
        if (window.SD_CLOUD && window.SD_CLOUD.scheduleCloudSave) window.SD_CLOUD.scheduleCloudSave(true);
      } else if (st && st.isActive && typeof window.SD_ON_RESUME === 'function') {
        window.SD_ON_RESUME();
      }
    });
    P.App.addListener('backButton', function () {
      if (typeof window.SD_HANDLE_BACK === 'function' && window.SD_HANDLE_BACK()) return;
      if (P.App.exitApp) P.App.exitApp();
    });
  }
  if (isNative && P.App && typeof P.App.getInfo === 'function') {
    try {
      var gi = P.App.getInfo();
      if (gi && typeof gi.then === 'function') {
        gi.then(function (info) {
          if (info && (info.version || info.build)) {
            window.SD_APP_INFO = {
              version: String(info.version || ''),
              build: String(info.build || ''),
              id: String(info.id || '')
            };
            if (window.SD_CLOUD && window.SD_CLOUD.notifyAuthChange) window.SD_CLOUD.notifyAuthChange();
          }
        }, function () {});
      }
    } catch (e) {}
  }

  window.SD_PUBLIC_URL = 'https://victorocks.github.io/space-arcade/stardust/';
  if (isNative && P.Share && typeof P.Share.share === 'function') {
    window.SD_NATIVE_SHARE_TEXT = function (opts) {
      try {
        var o = opts || {};
        if (!o.text) return Promise.resolve(false);
        return P.Share.share({
          title: o.title || 'STARDUST',
          text: String(o.text),
          dialogTitle: o.dialogTitle || 'Challenge a Friend'
        }).then(function () { return true; }, function () { return false; });
      } catch (e) {
        return Promise.resolve(false);
      }
    };
  }
  if (isNative && P.Filesystem && P.Share && typeof P.Filesystem.writeFile === 'function' && typeof P.Share.share === 'function') {
    window.SD_NATIVE_SHARE_IMAGE = function (opts) {
      try {
        var o = opts || {};
        var name = String(o.filename || 'stardust_snapshot.png').replace(/[^a-zA-Z0-9._-]/g, '_');
        if (!o.base64) return Promise.resolve(false);
        return P.Filesystem.writeFile({ path: name, data: o.base64, directory: 'CACHE' }).then(function (wres) {
          var uriPromise = (wres && wres.uri) ? Promise.resolve(wres.uri)
            : (typeof P.Filesystem.getUri === 'function'
              ? P.Filesystem.getUri({ path: name, directory: 'CACHE' }).then(function (u) { return u && u.uri; })
              : Promise.resolve(''));
          return uriPromise.then(function (uri) {
            if (!uri) return false;
            return P.Share.share({
              title: o.title || 'STARDUST',
              text: o.text || '',
              files: [uri],
              dialogTitle: 'Share STARDUST Snapshot'
            }).then(function () { return true; });
          });
        }).catch(function () { return false; });
      } catch (e) {
        return Promise.resolve(false);
      }
    };
  }

  var GS = P.PlayGames || P.GameServices || P.GameCenter;
  var RV = P.InAppReview || P.AppReview || P.StoreReview || P.RateApp;
  if (!isNative || (!GS && !RV) || !window.SD_CLOUD || !window.SD_CLOUD.registerNativeProvider) return;

  var IDS = (window.SD_STORE_IDS && window.SD_STORE_IDS[plat]) || { leaderboards: {}, achievements: {} };
  function mapLb(mode) {
    var m = IDS.leaderboards || {};
    return m[mode || 'classic'] || m.classic || '';
  }
  function mapAch(id) {
    var a = IDS.achievements || {};
    return a[id] || '';
  }

  var signedIn = false, playerId = '', playerName = '', lastAuthError = '', lastAuthReason = '';
  function fmtAuthErr(err) {
    if (!err) return 'unknown_error';
    var code = (err.code !== undefined && err.code !== null && err.code !== '') ? String(err.code) : '';
    var msg = err.message ? String(err.message) : '';
    if (code && msg && msg.indexOf(code) === -1) return 'code ' + code + ': ' + msg;
    return msg || (code ? 'code ' + code : String(err));
  }
  function syncPlayerAndBackfill() {
    if (!window.SD_CLOUD) return;
    if (window.SD_CLOUD.onNativeSignIn) window.SD_CLOUD.onNativeSignIn();
    else {
      if (window.SD_CLOUD.notifyAuthChange) window.SD_CLOUD.notifyAuthChange();
      if (window.SD_CLOUD.hydrateNativeStore) window.SD_CLOUD.hydrateNativeStore();
      if (window.SD_CLOUD.pushLocalToNative) window.SD_CLOUD.pushLocalToNative();
    }
  }
  function applyAuth(res) {
    var wasSignedIn = signedIn;
    signedIn = !!(res && res.signedIn);
    var pl = res && res.player;
    playerId = (signedIn && pl && pl.playerId) ? String(pl.playerId) : '';
    playerName = (signedIn && pl && pl.displayName) ? String(pl.displayName) : '';
    if (signedIn) {
      lastAuthError = '';
      lastAuthReason = '';
    } else if (res && res.reason) {
      lastAuthReason = String(res.reason);
      lastAuthError = '';
    }
    if (signedIn && !playerId && GS && typeof GS.getPlayer === 'function') {
      try {
        var gp = GS.getPlayer();
        if (gp && typeof gp.then === 'function') {
          gp.then(function (p) {
            if (p && p.playerId) playerId = String(p.playerId);
            if (p && p.displayName) playerName = String(p.displayName);
            syncPlayerAndBackfill();
          }, function () {
            if (window.SD_CLOUD && window.SD_CLOUD.notifyAuthChange) window.SD_CLOUD.notifyAuthChange();
          });
          return signedIn;
        }
      } catch (e) {}
    }
    if (signedIn) syncPlayerAndBackfill();
    else if ((wasSignedIn || lastAuthReason) && window.SD_CLOUD && window.SD_CLOUD.notifyAuthChange) window.SD_CLOUD.notifyAuthChange();
    return signedIn;
  }

  if (GS) {
    try { if (typeof GS.initialize === 'function') GS.initialize(); } catch (e) {}
    try {
      if (typeof GS.addListener === 'function') {
        GS.addListener('signInStateChanged', function (st) { applyAuth(st); });
      }
    } catch (e) {}
  }

  window.SD_CLOUD.registerNativeProvider({
    name: plat === 'android' ? 'GooglePlayGames' : plat === 'ios' ? 'AppleGameCenter' : 'NativeGameServices',
    signIn: function () {
      if (!GS || typeof GS.signIn !== 'function') return { ok: false, reason: 'unavailable' };
      try {
        var res = GS.signIn({ silent: false });
        if (res && typeof res.then === 'function') {
          return res.then(function (r) {
            if (applyAuth(r)) return { ok: true };
            lastAuthReason = (r && r.reason) ? String(r.reason) : 'not_authenticated';
            lastAuthError = '';
            if (window.SD_CLOUD && window.SD_CLOUD.notifyAuthChange) window.SD_CLOUD.notifyAuthChange();
            return { ok: false, reason: lastAuthReason };
          }, function (err) {
            lastAuthReason = 'error';
            lastAuthError = fmtAuthErr(err);
            if (window.SD_CLOUD && window.SD_CLOUD.notifyAuthChange) window.SD_CLOUD.notifyAuthChange();
            return { ok: false, reason: 'error', error: lastAuthError };
          });
        }
        signedIn = !!res;
        if (signedIn) {
          lastAuthError = '';
          lastAuthReason = '';
          syncPlayerAndBackfill();
          return { ok: true };
        }
        lastAuthReason = 'not_authenticated';
        return { ok: false, reason: lastAuthReason };
      } catch (e) {
        lastAuthReason = 'error';
        lastAuthError = fmtAuthErr(e);
        return { ok: false, reason: 'error', error: lastAuthError };
      }
    },
    isSignedIn: function () { return signedIn; },
    getPlayerName: function () { return playerName; },
    getLastAuthError: function () { return lastAuthError || lastAuthReason || ''; },
    submitScore: function (o) {
      try {
        var lb = mapLb(o && o.mode);
        if (signedIn && lb && GS && GS.submitScore) {
          var p = GS.submitScore({ leaderboardId: lb, score: Math.floor(o.score) });
          if (p && typeof p.catch === 'function') p.catch(function () {});
        }
      } catch (e) {}
    },
    unlockAchievement: function (o) {
      try {
        var aid = mapAch(o && o.id);
        if (signedIn && aid && GS && GS.unlockAchievement) {
          var p = GS.unlockAchievement({ id: aid });
          if (p && typeof p.catch === 'function') p.catch(function () {});
        }
      } catch (e) {}
    },
    showLeaderboard: function (o) {
      try {
        var lb = mapLb(o && o.mode);
        if (lb && GS && GS.showLeaderboard) {
          var p = GS.showLeaderboard({ leaderboardId: lb });
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } else if (GS && GS.showAllLeaderboards) {
          var pa = GS.showAllLeaderboards();
          if (pa && typeof pa.catch === 'function') pa.catch(function () {});
        }
      } catch (e) {}
    },
    showAllLeaderboards: function () {
      try {
        if (GS && GS.showAllLeaderboards) {
          var p = GS.showAllLeaderboards();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } else {
          var lb = mapLb('classic');
          if (lb && GS && GS.showLeaderboard) GS.showLeaderboard({ leaderboardId: lb });
        }
      } catch (e) {}
    },
    showAchievements: function () {
      try {
        if (GS && GS.showAchievements) {
          var p = GS.showAchievements();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        }
      } catch (e) {}
    },
    loadCloud: function () {
      try {
        if (!signedIn || !playerId || !GS || typeof GS.loadSnapshot !== 'function') {
          return Promise.resolve({ ok: false, error: 'not_signed_in' });
        }
        return GS.loadSnapshot({ name: 'stardust_main', expectedPlayerId: playerId }).then(function (r) {
          var parsed = null;
          if (r && r.snapshot && typeof r.snapshot.data === 'string' && r.snapshot.data) {
            try { parsed = JSON.parse(r.snapshot.data); } catch (e) {}
          }
          return { ok: true, data: parsed };
        }, function (err) {
          return { ok: false, error: String((err && err.message) || err || 'load_failed') };
        });
      } catch (e) {
        return Promise.resolve({ ok: false, error: String((e && e.message) || e || 'load_failed') });
      }
    },
    saveCloud: function (payload) {
      try {
        if (!signedIn || !playerId || !GS || typeof GS.saveSnapshot !== 'function' || !payload) {
          return Promise.resolve({ ok: false, error: 'not_signed_in' });
        }
        return GS.saveSnapshot({
          name: 'stardust_main',
          data: JSON.stringify(payload),
          description: 'Best ' + (payload.best || 0),
          progressValue: Math.max(0, Math.floor(Number(payload.best) || 0)),
          expectedPlayerId: playerId
        }).then(function () {
          return { ok: true };
        }, function (err) {
          return { ok: false, error: String((err && err.message) || err || 'save_failed') };
        });
      } catch (e) {
        return Promise.resolve({ ok: false, error: String((e && e.message) || e || 'save_failed') });
      }
    },
    requestReview: function () {
      try {
        if (RV && RV.requestReview) {
          var pr = RV.requestReview();
          if (pr && typeof pr.catch === 'function') pr.catch(function () {});
          return true;
        }
        if (RV && RV.requestStoreReview) {
          var ps = RV.requestStoreReview();
          if (ps && typeof ps.catch === 'function') ps.catch(function () {});
          return true;
        }
      } catch (e) {}
      return false;
    }
  });

  if (GS && typeof GS.signIn === 'function') {
    try {
      var si = GS.signIn({ silent: true });
      if (si && typeof si.then === 'function') {
        si.then(applyAuth, function (err) {
          lastAuthReason = 'error';
          lastAuthError = fmtAuthErr(err);
          if (window.SD_CLOUD && window.SD_CLOUD.notifyAuthChange) window.SD_CLOUD.notifyAuthChange();
        });
      }
    } catch (e) {}
  }
})();
