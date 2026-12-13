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
  var GS = P.GameServices || P.PlayGames;
  if (GS && window.SD_CLOUD && window.SD_CLOUD.registerNativeProvider) {
    window.SD_CLOUD.registerNativeProvider({
      submitScore: function (o) { try { GS.submitScore && GS.submitScore({ leaderboardId: o.leaderboardId, score: o.score }); } catch (e) {} },
      unlockAchievement: function (o) { try { GS.unlockAchievement && GS.unlockAchievement({ achievementId: o.achievementId }); } catch (e) {} },
      showLeaderboard: function (o) { try { GS.showLeaderboard && GS.showLeaderboard({ leaderboardId: o.leaderboardId }); } catch (e) {} }
    });
  }
})();
