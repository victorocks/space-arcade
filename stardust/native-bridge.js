/* Capacitor Native Bridge for STARDUST (iOS App Store & Google Play) */
(function () {
  var C = window.Capacitor;
  if (!C || !C.Plugins) return;
  var P = C.Plugins;
  if (P.StatusBar && P.StatusBar.setStyle) {
    try { P.StatusBar.setStyle({ style: 'DARK' }); } catch (e) {}
    try { if (P.StatusBar.setBackgroundColor) P.StatusBar.setBackgroundColor({ color: '#03041a' }); } catch (e) {}
  }
  if (P.SplashScreen && P.SplashScreen.hide) {
    setTimeout(function () { try { P.SplashScreen.hide(); } catch (e) {} }, 250);
  }
  if (P.App && P.App.addListener) {
    P.App.addListener('appStateChange', function (st) {
      if (st && !st.isActive && window.SD_CLOUD && window.SD_CLOUD.syncCloud) window.SD_CLOUD.syncCloud();
    });
    P.App.addListener('backButton', function () {
      if (typeof window.SD_HANDLE_BACK === 'function' && window.SD_HANDLE_BACK()) return;
      if (P.App.exitApp) P.App.exitApp();
    });
  }
  var GS = P.GameServices || P.PlayGames || P.GameCenter;
  var RV = P.InAppReview || P.AppReview || P.StoreReview || P.RateApp;
  var signedIn = false;
  if ((GS || RV) && window.SD_CLOUD && window.SD_CLOUD.registerNativeProvider) {
    window.SD_CLOUD.registerNativeProvider({
      signIn: function () {
        if (!GS || !GS.signIn) return false;
        try {
          var res = GS.signIn();
          if (res && typeof res.then === 'function') res.then(function () { signedIn = true; }, function () {});
          else signedIn = true;
          return true;
        } catch (e) { return false; }
      },
      isSignedIn: function () { return signedIn; },
      submitScore: function (o) { try { GS && GS.submitScore && GS.submitScore({ leaderboardId: o.leaderboardId, score: o.score }); } catch (e) {} },
      unlockAchievement: function (o) { try { GS && GS.unlockAchievement && GS.unlockAchievement({ achievementId: o.achievementId }); } catch (e) {} },
      showLeaderboard: function (o) { try { GS && GS.showLeaderboard && GS.showLeaderboard({ leaderboardId: o.leaderboardId }); } catch (e) {} },
      requestReview: function () {
        try {
          if (RV && RV.requestReview) { RV.requestReview(); return true; }
          if (RV && RV.requestStoreReview) { RV.requestStoreReview(); return true; }
        } catch (e) {}
        return false;
      }
    });
  }
})();
