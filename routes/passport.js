var express = require('express');
var fs = require('fs');
var path = require('path');
var geo = require('../lib/geo');
var hours = require('../lib/hours');
var store = require('../lib/passportStore');

var LOCATIONS_FILE = path.join(__dirname, '..', 'data', 'locations.json');
var locations = JSON.parse(fs.readFileSync(LOCATIONS_FILE, 'utf8'));

var router = express.Router();

router.get('/api/passport/locations', function(req, res) {
  var completedMap = store.getCompletedMap();
  var lat = parseFloat(req.query.lat);
  var lng = parseFloat(req.query.lng);
  var hasCoords = !isNaN(lat) && !isNaN(lng);

  var enriched = locations.map(function(loc) {
    var out = {
      id: loc.id,
      name: loc.name,
      city: loc.city,
      state: loc.state,
      lat: loc.lat,
      lng: loc.lng,
      types: loc.types,
      ticketed: loc.ticketed,
      stampTip: loc.stampTip,
      completed: Boolean(completedMap[loc.id]),
      completedAt: completedMap[loc.id] || null
    };
    out.hours = hours.statusFor(loc.hoursCategory);
    if (hasCoords) {
      out.distanceMiles = Math.round(geo.distanceMiles(lat, lng, loc.lat, loc.lng) * 10) / 10;
    }
    return out;
  });

  if (hasCoords) {
    enriched.sort(function(a, b) { return a.distanceMiles - b.distanceMiles; });
  } else {
    enriched.sort(function(a, b) {
      return (a.state + a.city + a.name).localeCompare(b.state + b.city + b.name);
    });
  }

  res.json(enriched);
});

router.post('/api/passport/locations/:id/complete', function(req, res) {
  var loc = locations.filter(function(l) { return l.id === req.params.id; })[0];
  if (!loc) {
    res.status(404).json({ error: 'Unknown location id' });
    return;
  }
  store.markComplete(loc.id);
  res.json({ id: loc.id, completed: true });
});

router.post('/api/passport/locations/:id/uncomplete', function(req, res) {
  var loc = locations.filter(function(l) { return l.id === req.params.id; })[0];
  if (!loc) {
    res.status(404).json({ error: 'Unknown location id' });
    return;
  }
  store.markIncomplete(loc.id);
  res.json({ id: loc.id, completed: false });
});

router.get('/passport', function(req, res) {
  res.render('passport.html', {});
});

module.exports = router;
