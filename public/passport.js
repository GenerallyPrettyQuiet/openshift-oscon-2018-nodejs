(function() {
  var statusBar = document.getElementById('status-bar');
  var list = document.getElementById('location-list');
  var openNowToggle = document.getElementById('filter-open-now');
  var hideTicketedToggle = document.getElementById('filter-hide-ticketed');
  var showCompletedToggle = document.getElementById('filter-show-completed');
  var refreshBtn = document.getElementById('refresh-location-btn');

  var coords = null;

  function setStatus(msg) {
    statusBar.textContent = msg;
  }

  function fetchLocations() {
    var url = '/api/passport/locations';
    if (coords) {
      url += '?lat=' + encodeURIComponent(coords.lat) + '&lng=' + encodeURIComponent(coords.lng);
    }
    fetch(url)
      .then(function(r) { return r.json(); })
      .then(render)
      .catch(function(err) {
        setStatus('Could not load locations: ' + err.message);
      });
  }

  function render(locations) {
    var showOpenOnly = openNowToggle.checked;
    var hideTicketed = hideTicketedToggle.checked;
    var showCompleted = showCompletedToggle.checked;

    var filtered = locations.filter(function(loc) {
      if (!showCompleted && loc.completed) return false;
      if (showOpenOnly && loc.hours.status !== 'open') return false;
      if (hideTicketed && loc.ticketed) return false;
      return true;
    });

    list.innerHTML = '';
    if (filtered.length === 0) {
      list.innerHTML = '<p>No locations match your filters. Nice work if that\'s because you\'ve completed them all!</p>';
      return;
    }

    filtered.forEach(function(loc) {
      var card = document.createElement('div');
      card.className = 'card' + (loc.completed ? ' completed' : '');

      var left = document.createElement('div');
      var title = document.createElement('h3');
      title.textContent = loc.name;
      left.appendChild(title);

      var meta = document.createElement('p');
      meta.className = 'meta';
      var metaText = loc.city + ', ' + loc.state;
      if (typeof loc.distanceMiles === 'number') {
        metaText = loc.distanceMiles + ' mi away · ' + metaText;
      }
      meta.textContent = metaText;
      left.appendChild(meta);

      var badges = document.createElement('div');
      var hoursBadge = document.createElement('span');
      hoursBadge.className = 'badge ' + loc.hours.status;
      hoursBadge.textContent = loc.hours.label;
      badges.appendChild(hoursBadge);
      if (loc.ticketed) {
        var ticketBadge = document.createElement('span');
        ticketBadge.className = 'badge ticketed';
        ticketBadge.textContent = 'Ticketed venue';
        badges.appendChild(ticketBadge);
      }
      left.appendChild(badges);

      if (loc.ticketed) {
        var tip = document.createElement('div');
        tip.className = 'tip';
        tip.textContent = loc.stampTip;
        left.appendChild(tip);
      }

      var actions = document.createElement('div');
      actions.className = 'actions';
      var btn = document.createElement('button');
      if (loc.completed) {
        btn.textContent = 'Mark not visited';
      } else {
        btn.className = 'primary';
        btn.textContent = 'Mark visited';
      }
      btn.addEventListener('click', function() {
        toggleComplete(loc);
      });
      actions.appendChild(btn);

      card.appendChild(left);
      card.appendChild(actions);
      list.appendChild(card);
    });
  }

  function toggleComplete(loc) {
    var action = loc.completed ? 'uncomplete' : 'complete';
    fetch('/api/passport/locations/' + encodeURIComponent(loc.id) + '/' + action, { method: 'POST' })
      .then(function(r) { return r.json(); })
      .then(function() { fetchLocations(); });
  }

  function locate() {
    if (!navigator.geolocation) {
      setStatus('Geolocation not supported by this browser — showing all locations alphabetically.');
      fetchLocations();
      return;
    }
    setStatus('Finding your location…');
    navigator.geolocation.getCurrentPosition(
      function(pos) {
        coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setStatus('Showing locations sorted by distance from your current position.');
        fetchLocations();
      },
      function() {
        setStatus('Location permission denied — showing all locations alphabetically.');
        fetchLocations();
      },
      { timeout: 8000 }
    );
  }

  refreshBtn.addEventListener('click', locate);
  openNowToggle.addEventListener('change', fetchLocations);
  hideTicketedToggle.addEventListener('change', fetchLocations);
  showCompletedToggle.addEventListener('change', fetchLocations);

  locate();
})();
