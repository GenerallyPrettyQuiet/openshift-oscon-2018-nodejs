// Generalized, category-based opening windows. McMenamins doesn't publish a
// machine-readable hours feed, so each location is bucketed into a typical
// pattern rather than tracking exact per-location hours (which also drift
// seasonally/holidays). Always treated as verify-before-you-go estimates.
var PRESETS = {
  hotel: { allDay: true, label: 'Front desk open 24 hours' },
  pub: { open: 11, close: 24, label: 'Pub hours' },
  brewery: { open: 11, close: 23, label: 'Brewery/pub hours' },
  theaterPub: { open: 11, close: 23, label: 'Theater pub hours' },
  resort: { open: 7, close: 24, label: 'Resort grounds hours' },
  tastingRoom: { open: 12, close: 19, label: 'Tasting room hours' },
  cafe: { open: 7, close: 21, label: 'Cafe hours' },
  eventVenue: { allDay: null, label: 'No fixed hours — ticketed event venue' }
};

function pacificParts(date) {
  var fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
    weekday: 'short'
  });
  var parts = fmt.formatToParts(date);
  var hour = 0, minute = 0, weekday = '';
  parts.forEach(function(p) {
    if (p.type === 'hour') hour = parseInt(p.value, 10) % 24;
    if (p.type === 'minute') minute = parseInt(p.value, 10);
    if (p.type === 'weekday') weekday = p.value;
  });
  return { hour: hour, minute: minute, weekday: weekday };
}

function statusFor(hoursCategory, now) {
  now = now || new Date();
  var preset = PRESETS[hoursCategory] || PRESETS.pub;

  if (preset.allDay === true) {
    return { status: 'open', label: preset.label };
  }
  if (preset.allDay === null) {
    return { status: 'unknown', label: preset.label };
  }

  var parts = pacificParts(now);
  var hourDecimal = parts.hour + parts.minute / 60;
  var isOpen = hourDecimal >= preset.open && hourDecimal < preset.close;

  var fmtHour = function(h) {
    var suffix = h >= 12 ? 'pm' : 'am';
    var display = h % 12 === 0 ? 12 : h % 12;
    return display + suffix;
  };

  var closeLabel = preset.close === 24 ? 'midnight' : fmtHour(preset.close);

  if (isOpen) {
    return { status: 'open', label: 'Open now (until ' + closeLabel + ')' };
  }
  return { status: 'closed', label: 'Closed now (opens ' + fmtHour(preset.open) + ' Pacific)' };
}

module.exports = { statusFor: statusFor, PRESETS: PRESETS };
