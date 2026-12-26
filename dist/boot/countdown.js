
    /* Days left before the CNC written exams. Same estimate as the Accueil card (14 May, rolling to next year a week after). */
    (function () {
      var box = document.getElementById('authCountdown');
      if (!box) return;
      var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      var exam = new Date(today.getFullYear(), 4, 14);
      if ((exam - today) / 864e5 < -7) exam = new Date(today.getFullYear() + 1, 4, 14);
      var days = Math.round((exam - today) / 864e5);
      var value = days > 0 ? 'J−' + days : days === 0 ? 'Jour J' : 'J+' + (-days);
      var label = days > 0 ? 'avant le début des écrits du CNC' : days === 0 ? 'Les écrits du CNC commencent aujourd’hui' : 'depuis le début des écrits du CNC';
      var el = document.getElementById('authCountdownValue');
      el.textContent = value;
      el.setAttribute('aria-label', days > 0 ? days + ' jours' : value);
      document.getElementById('authCountdownLabel').textContent = label;
      try { document.getElementById('authCountdownDate').textContent = 'Date estimée : ' + new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(exam); } catch (e) {}
      box.hidden = false;
    })();
    
