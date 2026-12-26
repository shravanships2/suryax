/* only on the branch of the trials: after the files of the look, before the scene */
(function () {
  const LK = window.RP.look, T = window.TRY;
  if (T.off('lit')) LK.bake.lit = false;
  if (T.off('tab')) LK.surface.table = null;
  if (T.off('sun')) LK.light.setup = null;
  if (T.off('glint')) LK.glint = null;
  if (T.off('wear')) LK.surface.wear = (m) => m;
  if (T.off('skies')) LK.sky = null;
})();
