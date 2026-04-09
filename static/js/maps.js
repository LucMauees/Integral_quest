// ===== INTEGRAL QUEST – MAPS (Cache + API) =====
// Mapas carregados do backend Python e cacheados localmente

const Maps = (() => {
  const T = CFG.T;
  let mapCache = {};

  async function loadMap(id) {
    if (mapCache[id]) return mapCache[id];
    const result = await API.getMap(id);
    if (result && !result.error) {
      mapCache[id] = result;
    }
    return result;
  }

  function get(id) {
    return mapCache[id] || null;
  }

  function isSolid(mapId, tx, ty) {
    const map = mapCache[mapId];
    if (!map) return true;
    if (ty < 0 || ty >= map.tiles.length || tx < 0 || tx >= map.tiles[0].length) return true;
    const t = map.tiles[ty][tx];
    return t === T.TREE || t === T.WALL || t === T.ROCK || t === T.WATER;
  }

  function getPortalAt(mapId, tx, ty) {
    const map = mapCache[mapId];
    if (!map) return null;
    return (map.portals || []).find(p => p.x === tx && p.y === ty) || null;
  }

  function getEntityAt(mapId, tx, ty) {
    const map = mapCache[mapId];
    if (!map) return null;
    return (map.entities || []).find(e => e.x === tx && e.y === ty) || null;
  }

  function getMathCurveAt(mapId, tx, ty) {
    const map = mapCache[mapId];
    if (!map || !map.mathCurves) return null;
    return map.mathCurves.find(c => c.x === tx && c.y === ty) || null;
  }

  return { loadMap, get, isSolid, getPortalAt, getEntityAt, getMathCurveAt };
})();
