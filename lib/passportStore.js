var fs = require('fs');
var path = require('path');

var COMPLETED_FILE = path.join(__dirname, '..', 'data', 'completed.json');

function load() {
  try {
    return JSON.parse(fs.readFileSync(COMPLETED_FILE, 'utf8'));
  } catch (err) {
    return {};
  }
}

function save(map) {
  fs.writeFileSync(COMPLETED_FILE, JSON.stringify(map, null, 2));
}

function getCompletedMap() {
  return load();
}

function markComplete(id) {
  var map = load();
  map[id] = new Date().toISOString();
  save(map);
  return map;
}

function markIncomplete(id) {
  var map = load();
  delete map[id];
  save(map);
  return map;
}

module.exports = {
  getCompletedMap: getCompletedMap,
  markComplete: markComplete,
  markIncomplete: markIncomplete
};
