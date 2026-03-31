/* ===== DATA ===== */
var doctors = [
  { id: 1, name: 'Dr. Priya Sharma', specialty: 'General Medicine', exp: '12 years', rating: 4.8, room: 'Room 1', image: 'https://picsum.photos/seed/drpriya/200/200' },
  { id: 2, name: 'Dr. Arun Kumar', specialty: 'Dermatology', exp: '8 years', rating: 4.6, room: 'Room 2', image: 'https://picsum.photos/seed/drarun/200/200' },
  { id: 3, name: 'Dr. Meera Nair', specialty: 'Pediatrics', exp: '15 years', rating: 4.9, room: 'Room 3', image: 'https://picsum.photos/seed/drmeera/200/200' },
  { id: 4, name: 'Dr. Rajesh Menon', specialty: 'Orthopedics', exp: '10 years', rating: 4.7, room: 'Room 4', image: 'https://picsum.photos/seed/drmenon/200/200' }
];

var features = [
  { icon: 'fa-user-plus', bg: 'rgba(13,148,136,0.1)', color: 'var(--primary)', title: 'Register and Login', desc: 'Create your patient profile in seconds. No paperwork, no standing in line just to get a token.', view: 'patient-register' },
  { icon: 'fa-calendar-alt', bg: 'rgba(245,158,11,0.1)', color: 'var(--accent)', title: 'Book Your Slot', desc: 'Choose your doctor, pick a time slot, and get your digital token instantly. No more guesswork.', view: 'book-appointment' },
  { icon: 'fa-bell', bg: 'rgba(16,185,129,0.1)', color: 'var(--success)', title: 'Track and Get Notified', desc: 'Watch your queue position update live. Get notified when your turn is approaching. Walk in on time.', view: 'queue-display' },
  { icon: 'fa-bolt', bg: 'rgba(239,68,68,0.1)', color: 'var(--danger)', title: 'Emergency Priority', desc: 'Emergency cases get automatic priority placement. Critical patients never wait in a regular queue.', view: 'admin-dashboard' }
];

var timeSlotOptions = ['09:00 AM','09:15 AM','09:30 AM','09:45 AM','10:00 AM','10:15 AM','10:30 AM','10:45 AM','11:00 AM','11:15 AM','11:30 AM','11:45 AM','02:00 PM','02:15 PM','02:30 PM','02:45 PM','03:00 PM','03:15 PM','03:30 PM','03:45 PM'];
var AVG_CONSULT = 10;

var queue = [
  { token: 'A-001', patient: 'Ramesh Krishnan', doctorId: 1, time: '09:00 AM', status: 'completed', emergency: false },
  { token: 'A-002', patient: 'Sunita Devi', doctorId: 1, time: '09:15 AM', status: 'completed', emergency: false },
  { token: 'A-003', patient: 'Arjun Mehta', doctorId: 1, time: '09:30 AM', status: 'consulting', emergency: false },
  { token: 'A-004', patient: 'Lakshmi Iyer', doctorId: 1, time: '09:45 AM', status: 'waiting', emergency: false },
  { token: 'A-005', patient: 'Vikram Singh', doctorId: 1, time: '10:00 AM', status: 'waiting', emergency: false },
  { token: 'B-001', patient: 'Anitha Reddy', doctorId: 2, time: '09:00 AM', status: 'completed', emergency: false },
  { token: 'B-002', patient: 'Karthik Rajan', doctorId: 2, time: '09:15 AM', status: 'consulting', emergency: false },
  { token: 'B-003', patient: 'Divya Subramaniam', doctorId: 2, time: '09:30 AM', status: 'waiting', emergency: false },
  { token: 'C-001', patient: 'Emergency - Deepak Joshi', doctorId: 1, time: '10:05 AM', status: 'waiting', emergency: true }
];

var tokenCounter = { A: 5, B: 3, C: 1, D: 0 };
var currentUser = null;
var selectedDoctor = null;
var selectedTime = null;
var currentView = 'landing';
var flowChartInstance = null;

/* ===== UTILITY ===== */
function getDoctor(id) {
  for (var i = 0; i < doctors.length; i++) {
    if (doctors[i].id === id) return doctors[i];
  }
  return null;
}

function generateToken(doctorId) {
  var prefix = String.fromCharCode(65 + (doctorId - 1));
  if (!tokenCounter[prefix]) tokenCounter[prefix] = 0;
  tokenCounter[prefix]++;
  return prefix + '-' + String(tokenCounter[prefix]).padStart(3, '0');
}

function getWaitingForDoctor(doctorId) {
  var result = [];
  for (var i = 0; i < queue.length; i++) {
    if (queue[i].doctorId === doctorId && queue[i].status === 'waiting') {
      result.push(queue[i]);
    }
  }
  return result;
}

function calculateWaitTime(position) {
  if (position <= 0) return 0;
  return (position - 1) * AVG_CONSULT;
}

function formatMinutes(mins) {
  if (mins <= 0) return 'Now';
  if (mins < 60) return '~' + mins + ' min';
  var h = Math.floor(mins / 60);
  var m = mins % 60;
  if (m > 0) return '~' + h + 'h ' + m + 'm';
  return '~' + h + 'h';
}

/* ===== TOAST ===== */
function showToast(message, type) {
  if (!type) type = 'info';
  var container = document.getElementById('toastContainer');
  var iconMap = { success: 'fa-check-circle', error: 'fa-times-circle', warning: 'fa-exclamation-circle', info: 'fa-info-circle' };
  var iconClass = iconMap[type] || iconMap.info;
  var toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.innerHTML = '<i class="fas ' + iconClass + '"></i><span>' + message + '</span>';
  container.appendChild(toast);
  setTimeout(function() {
    toast.classList.add('toast-out');
    setTimeout(function() { toast.remove(); }, 300);
  }, 4000);
}

/* ===== MODAL ===== */
function openModal(title, body, onConfirm) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').textContent = body;
  document.getElementById('modalOverlay').classList.add('active');
  document.getElementById('modalConfirmBtn').onclick = function() {
    closeModal();
    if (onConfirm) onConfirm();
  };
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('active');
}

/* ===== VIEW ROUTING ===== */
function showView(viewId) {
  currentView = viewId;
  var allViews = document.querySelectorAll('.view');
  for (var i = 0; i < allViews.length; i++) {
    allViews[i].classList.remove('active');
  }
  var target = document.getElementById('view-' + viewId);
  if (target) target.classList.add('active');
  updateNav();
  window.scrollTo(0, 0);

  if (viewId === 'queue-display') updateQueueDisplay();
  if (viewId === 'admin-dashboard') { updateAdminDashboard(); initFlowChart(); }
  if (viewId === 'patient-dashboard') updatePatientDashboard();
  if (viewId === 'book-appointment') resetBooking();
  if (viewId === 'landing') { renderHeroQueue(); renderQueuePreview(); }
}

/* ===== NAVIGATION ===== */
function updateNav() {
  var nav = document.getElementById('navLinks');
  var html = '';
  var mainViews = ['landing', 'patient-login', 'admin-login', 'queue-display'];
  var patientViews = ['patient-dashboard', 'book-appointment'];
  var adminViews = ['admin-dashboard'];
  var isMain = mainViews.indexOf(currentView) !== -1;
  var isPatient = patientViews.indexOf(currentView) !== -1;
  var isAdmin = adminViews.indexOf(currentView) !== -1;

  if (isMain) {
    html += '<button class="' + (currentView === 'landing' ? 'active' : '') + '" onclick="showView(\'landing\')"><i class="fas fa-home"></i> Home</button>';
    html += '<button onclick="showView(\'queue-display\')"><i class="fas fa-tv"></i> Live Queue</button>';
    html += '<button class="' + (currentView === 'patient-login' ? 'active' : '') + '" onclick="showView(\'patient-login\')"><i class="fas fa-user"></i> Patient</button>';
    html += '<button class="' + (currentView === 'admin-login' ? 'active' : '') + '" onclick="showView(\'admin-login\')"><i class="fas fa-user-shield"></i> Admin</button>';
  } else if (isPatient) {
    html += '<button class="' + (currentView === 'patient-dashboard' ? 'active' : '') + '" onclick="showView(\'patient-dashboard\')"><i class="fas fa-tachometer-alt"></i> Dashboard</button>';
    html += '<button class="' + (currentView === 'book-appointment' ? 'active' : '') + '" onclick="showView(\'book-appointment\')"><i class="fas fa-calendar-plus"></i> Book</button>';
    html += '<button onclick="showView(\'queue-display\')"><i class="fas fa-tv"></i> Live Queue</button>';
  } else if (isAdmin) {
    html += '<button class="active" onclick="showView(\'admin-dashboard\')"><i class="fas fa-tachometer-alt"></i> Dashboard</button>';
    html += '<button onclick="showView(\'queue-display\')"><i class="fas fa-tv"></i> Queue Display</button>';
  }
  nav.innerHTML = html;
}

/* ===== DARK MODE ===== */
var darkToggle = document.getElementById('darkToggle');
darkToggle.addEventListener('click', function() {
  var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
  darkToggle.innerHTML = isDark ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
  localStorage.setItem('theme', isDark ? 'light' : 'dark');
  if (flowChartInstance) { flowChartInstance.destroy(); flowChartInstance = null; }
  if (currentView === 'admin-dashboard') initFlowChart();
});
if (localStorage.getItem('theme') === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
  darkToggle.innerHTML = '<i class="fas fa-sun"></i>';
}

/* ===== RENDER: FEATURES GRID ===== */
function renderFeaturesGrid() {
  var grid = document.getElementById('featuresGrid');
  var html = '';
  for (var i = 0; i < features.length; i++) {
    var f = features[i];
    html += '<div class="feature-card" onclick="handleFeatureClick(\'' + f.view + '\')">';
    html += '<div class="feature-icon" style="background:' + f.bg + ';color:' + f.color + ';"><i class="fas ' + f.icon + '"></i></div>';
    html += '<h3>' + f.title + '</h3>';
    html += '<p>' + f.desc + '</p>';
    html += '</div>';
  }
  grid.innerHTML = html;
}

function handleFeatureClick(view) {
  if (view === 'admin-dashboard') {
    showView('admin-login');
  } else {
    showView(view);
  }
}

/* ===== RENDER: DOCTORS GRID (Landing) ===== */
function renderDoctorsGrid() {
  var grid = document.getElementById('doctorsGrid');
  var html = '';
  for (var i = 0; i < doctors.length; i++) {
    var d = doctors[i];
    html += '<div class="doctor-card" onclick="handleDoctorCardClick(' + d.id + ')">';
    html += '<img src="' + d.image + '" alt="' + d.name + '">';
    html += '<h3>' + d.name + '</h3>';
    html += '<div class="specialty">' + d.specialty + '</div>';
    html += '<div class="experience"><i class="fas fa-briefcase-medical" style="margin-right:4px;"></i>' + d.exp + ' experience</div>';
    html += '<div class="rating"><i class="fas fa-star"></i> ' + d.rating + ' / 5.0</div>';
    html += '</div>';
  }
  grid.innerHTML = html;
}

function handleDoctorCardClick(doctorId) {
  selectedDoctor = doctorId;
  showView('book-appointment');
  setTimeout(function() { selectDoctorById(doctorId); }, 100);
}

/* ===== RENDER: HERO QUEUE ===== */
function renderHeroQueue() {
  var container = document.getElementById('heroQueue');
  var activeQueue = [];
  for (var i = 0; i < queue.length; i++) {
    if (queue[i].status !== 'completed') activeQueue.push(queue[i]);
  }
  activeQueue = activeQueue.slice(0, 4);
  if (activeQueue.length === 0) {
    container.innerHTML = '<p style="text-align:center;color:var(--text-muted);">No active patients</p>';
    return;
  }
  var positions = ['active', 'pos-1', 'pos-2', 'pos-3'];
  var html = '';
  for (var j = 0; j < activeQueue.length; j++) {
    var q = activeQueue[j];
    var pos = positions[j] || 'pos-3';
    var statusClass = q.status === 'consulting' ? 'status-consulting' : 'status-waiting';
    var statusText = q.status === 'consulting' ? 'Consulting' : 'Waiting';
    var doc = getDoctor(q.doctorId);
    var docName = doc ? doc.name : '';
    html += '<div class="hero-token-card ' + pos + '">';
    html += '<div class="token-num">' + q.token + '</div>';
    html += '<div class="hero-token-info">';
    html += '<div class="name">' + q.patient + '</div>';
    html += '<div class="meta">' + docName + '</div>';
    html += '</div>';
    html += '<span class="hero-token-status ' + statusClass + '">' + statusText + '</span>';
    html += '</div>';
  }
  container.innerHTML = html;
}

/* ===== RENDER: QUEUE PREVIEW ===== */
function renderQueuePreview() {
  var container = document.getElementById('queuePreview');
  var consulting = null;
  var waiting = [];
  for (var i = 0; i < queue.length; i++) {
    if (queue[i].status === 'consulting') consulting = queue[i];
    if (queue[i].status === 'waiting') waiting.push(queue[i]);
  }
  waiting.sort(function(a, b) {
    if (a.emergency && !b.emergency) return -1;
    if (!a.emergency && b.emergency) return 1;
    return 0;
  });
  var upNext = waiting.slice(0, 3);
  var activeCount = 0;
  for (var j = 0; j < queue.length; j++) {
    if (queue[j].status !== 'completed') activeCount++;
  }

  var html = '<div class="queue-preview-header">';
  html += '<h3><span class="live-dot"></span> Live Queue Status</h3>';
  html += '<span style="font-size:13px;color:var(--text-muted);">' + activeCount + ' in queue</span>';
  html += '</div>';
  html += '<div class="preview-current">';
  html += '<div class="label">Currently Serving</div>';
  if (consulting) {
    var cDoc = getDoctor(consulting.doctorId);
    html += '<div class="token">' + consulting.token + '</div>';
    html += '<div class="doctor-name">' + consulting.patient + ' \u2014 ' + (cDoc ? cDoc.name : '') + '</div>';
  } else {
    html += '<div class="token">---</div>';
    html += '<div class="doctor-name">No active consultation</div>';
  }
  html += '</div><div class="preview-next">';
  if (upNext.length === 0) {
    html += '<p class="text-muted text-center" style="flex:1;">No patients waiting</p>';
  } else {
    for (var k = 0; k < upNext.length; k++) {
      var q = upNext[k];
      html += '<div class="preview-next-item">';
      html += '<div class="label">' + (q.emergency ? '<i class="fas fa-bolt text-danger"></i> ' : '') + 'Next ' + (k + 1) + '</div>';
      html += '<div class="token">' + q.token + '</div>';
      html += '</div>';
    }
  }
  html += '</div>';
  container.innerHTML = html;
}

/* ===== AUTH ===== */
function patientLogin() {
  var email = document.getElementById('pLoginEmail').value.trim();
  var pass = document.getElementById('pLoginPass').value.trim();
  if (!email || !pass) { showToast('Please fill in all fields', 'warning'); return; }
  var namePart = email.split('@')[0];
  var cleanName = namePart.replace(/[^a-zA-Z]/g, ' ').replace(/\b\w/g, function(c) { return c.toUpperCase(); });
  currentUser = { name: cleanName, email: email };
  showToast('Welcome back, ' + cleanName + '!', 'success');
  showView('patient-dashboard');
}

function patientRegister() {
  var name = document.getElementById('pRegName').value.trim();
  var phone = document.getElementById('pRegPhone').value.trim();
  var email = document.getElementById('pRegEmail').value.trim();
  var pass = document.getElementById('pRegPass').value.trim();
  if (!name || !phone || !email || !pass) { showToast('Please fill in all fields', 'warning'); return; }
  if (pass.length < 4) { showToast('Password must be at least 4 characters', 'error'); return; }
  currentUser = { name: name, email: email, phone: phone };
  showToast('Account created successfully! Welcome, ' + name, 'success');
  showView('patient-dashboard');
}

function adminLogin() {
  var user = document.getElementById('adminUser').value.trim();
  var pass = document.getElementById('adminPass').value.trim();
  if (user === 'admin' && pass === 'admin123') {
    currentUser = { name: 'Admin', role: 'admin' };
    showToast('Admin access granted', 'success');
    showView('admin-dashboard');
  } else {
    showToast('Invalid admin credentials', 'error');
  }
}

function logout() {
  currentUser = null;
  showToast('Logged out successfully', 'info');
  showView('landing');
}

/* ===== PATIENT DASHBOARD ===== */
function updatePatientDashboard() {
  if (!currentUser) return;
  document.getElementById('patientGreeting').textContent = 'Welcome back, ' + currentUser.name;

  var myActive = null;
  for (var i = 0; i < queue.length; i++) {
    if (queue[i].patient.toLowerCase().indexOf(currentUser.name.toLowerCase()) !== -1 && queue[i].status !== 'completed') {
      myActive = queue[i];
      break;
    }
  }

  if (myActive) {
    var doc = getDoctor(myActive.doctorId);
    document.getElementById('patientTokenDisplay').textContent = myActive.token;
    document.getElementById('myTokenNum').textContent = myActive.token;
    var metaText = '';
    if (doc) metaText = doc.name + ' \u2022 ' + doc.room;
    metaText += ' \u2022 ' + myActive.time;
    document.getElementById('myTokenMeta').textContent = metaText;

    if (myActive.status === 'consulting') {
      document.getElementById('patientQueuePos').textContent = 'Now';
      document.getElementById('patientWaitTime').textContent = '0 min';
      document.getElementById('progressText').textContent = 'Your turn now!';
      document.getElementById('progressPercent').textContent = '100%';
      document.getElementById('progressFill').style.width = '100%';
    } else {
      var waitingList = [];
      for (var j = 0; j < queue.length; j++) {
        if (queue[j].doctorId === myActive.doctorId && queue[j].status === 'waiting') {
          waitingList.push(queue[j]);
        }
      }
      waitingList.sort(function(a, b) {
        if (a.emergency && !b.emergency) return -1;
        if (!a.emergency && b.emergency) return 1;
        return 0;
      });
      var pos = 0;
      for (var k = 0; k < waitingList.length; k++) {
        if (waitingList[k].token === myActive.token) { pos = k + 1; break; }
      }
      if (pos === 0) pos = waitingList.length;
      var wait = calculateWaitTime(pos);
      document.getElementById('patientQueuePos').textContent = '#' + pos;
      document.getElementById('patientWaitTime').textContent = formatMinutes(wait);
      var totalInQueue = waitingList.length + 1;
      var pct = Math.round(((totalInQueue - pos) / totalInQueue) * 100);
      document.getElementById('progressText').textContent = pos + ' ahead of you';
      document.getElementById('progressPercent').textContent = pct + '%';
      document.getElementById('progressFill').style.width = pct + '%';
    }
    document.getElementById('myTokenProgress').style.display = 'block';
  } else {
    document.getElementById('patientTokenDisplay').textContent = '--';
    document.getElementById('patientQueuePos').textContent = '--';
    document.getElementById('patientWaitTime').textContent = '--';
    document.getElementById('myTokenNum').textContent = '--';
    document.getElementById('myTokenMeta').textContent = 'No active appointment';
    document.getElementById('myTokenProgress').style.display = 'none';
  }

  var myAll = [];
  for (var m = 0; m < queue.length; m++) {
    if (queue[m].patient.toLowerCase().indexOf(currentUser.name.toLowerCase()) !== -1) {
      myAll.push(queue[m]);
    }
  }
  myAll = myAll.slice(-5).reverse();
  var apptDiv = document.getElementById('recentAppointments');
  if (myAll.length === 0) {
    apptDiv.innerHTML = '<p class="text-muted" style="font-size:14px;">No appointments yet. Book your first one!</p>';
  } else {
    var apptHtml = '';
    for (var n = 0; n < myAll.length; n++) {
      var q = myAll[n];
      var aDoc = getDoctor(q.doctorId);
      var pillClass = 'pill-waiting';
      if (q.status === 'completed') pillClass = 'pill-completed';
      else if (q.status === 'consulting') pillClass = 'pill-consulting';
      else if (q.status === 'skipped') pillClass = 'pill-skipped';
      apptHtml += '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--border);">';
      apptHtml += '<div><span class="token-badge ' + (q.emergency ? 'emergency' : '') + '">' + (q.emergency ? '<i class="fas fa-bolt"></i>' : '') + q.token + '</span>';
      apptHtml += '<span style="font-size:14px;margin-left:10px;">' + (aDoc ? aDoc.name : '') + '</span></div>';
      apptHtml += '<span class="status-pill ' + pillClass + '">' + q.status + '</span></div>';
    }
    apptDiv.innerHTML = apptHtml;
  }
}

/* ===== BOOKING FLOW ===== */
function resetBooking() {
  selectedDoctor = null;
  selectedTime = null;
  goToBookStep(1);
}

function goToBookStep(step) {
  document.getElementById('bookStep1').classList.toggle('hidden', step !== 1);
  document.getElementById('bookStep2').classList.toggle('hidden', step !== 2);
  document.getElementById('bookStep3').classList.toggle('hidden', step !== 3);

  var steps = document.querySelectorAll('#bookingSteps .step');
  for (var i = 0; i < steps.length; i++) {
    var sNum = parseInt(steps[i].getAttribute('data-step'));
    steps[i].classList.remove('active', 'done');
    if (sNum === step) steps[i].classList.add('active');
    if (sNum < step) steps[i].classList.add('done');
  }
  var connectors = document.querySelectorAll('#bookingSteps .step-connector');
  for (var j = 0; j < connectors.length; j++) {
    connectors[j].style.background = (j + 1 < step) ? 'var(--success)' : 'var(--border)';
  }

  if (step === 1) renderDoctorSelect();
  if (step === 2) renderTimeSlots();
  if (step === 3) revealToken();
}

function renderDoctorSelect() {
  var grid = document.getElementById('doctorSelectGrid');
  var html = '';
  for (var i = 0; i < doctors.length; i++) {
    var d = doctors[i];
    var wc = getWaitingForDoctor(d.id).length;
    var wt = formatMinutes(calculateWaitTime(wc + 1));
    var selClass = (selectedDoctor === d.id) ? ' selected' : '';
    html += '<div class="doctor-select-card' + selClass + '" onclick="selectDoctor(' + d.id + ', this)">';
    html += '<img src="' + d.image + '" alt="' + d.name + '">';
    html += '<div style="flex:1;">';
    html += '<div style="font-weight:700;font-size:15px;">' + d.name + '</div>';
    html += '<div style="font-size:13px;color:var(--primary);font-weight:500;">' + d.specialty + '</div>';
    html += '<div style="font-size:12px;color:var(--text-muted);margin-top:4px;"><i class="fas fa-clock"></i> Est. wait: ' + wt + '</div>';
    html += '<div style="font-size:12px;color:var(--text-muted);"><i class="fas fa-users"></i> ' + wc + ' waiting</div>';
    html += '</div></div>';
  }
  grid.innerHTML = html;
  document.getElementById('btnStep1Next').disabled = !selectedDoctor;
}

function selectDoctor(id, el) {
  selectedDoctor = id;
  var cards = document.querySelectorAll('.doctor-select-card');
  for (var i = 0; i < cards.length; i++) cards[i].classList.remove('selected');
  if (el) el.classList.add('selected');
  document.getElementById('btnStep1Next').disabled = false;
}

function selectDoctorById(id) {
  selectedDoctor = id;
  var cards = document.querySelectorAll('.doctor-select-card');
  for (var i = 0; i < cards.length; i++) {
    cards[i].classList.remove('selected');
  }
  if (cards[id - 1]) cards[id - 1].classList.add('selected');
  document.getElementById('btnStep1Next').disabled = false;
}

function renderTimeSlots() {
  var doc = getDoctor(selectedDoctor);
  document.getElementById('selectedDoctorName').textContent = doc.name;
  document.getElementById('selectedDoctorSpec').textContent = doc.specialty + ' \u2022 ' + doc.room;
  var taken = ['09:00 AM','09:15 AM','09:30 AM','09:45 AM','10:00 AM','10:15 AM','02:00 PM'];
  var container = document.getElementById('timeSlots');
  var html = '';
  for (var i = 0; i < timeSlotOptions.length; i++) {
    var t = timeSlotOptions[i];
    var isTaken = false;
    for (var j = 0; j < taken.length; j++) {
      if (taken[j] === t) { isTaken = true; break; }
    }
    if (isTaken) {
      html += '<div class="time-slot disabled">' + t + ' <i class="fas fa-ban" style="font-size:11px;"></i></div>';
    } else {
      html += '<div class="time-slot" onclick="selectTime(\'' + t + '\', this)">' + t + '</div>';
    }
  }
  container.innerHTML = html;
  selectedTime = null;
  document.getElementById('btnStep2Next').disabled = true;
}

function selectTime(time, el) {
  selectedTime = time;
  var slots = document.querySelectorAll('.time-slot');
  for (var i = 0; i < slots.length; i++) slots[i].classList.remove('selected');
  el.classList.add('selected');
  document.getElementById('btnStep2Next').disabled = false;
}

function revealToken() {
  var doc = getDoctor(selectedDoctor);
  var token = generateToken(selectedDoctor);
  var wl = getWaitingForDoctor(selectedDoctor);
  var pos = wl.length + 1;
  var wait = calculateWaitTime(pos);

  queue.push({
    token: token,
    patient: currentUser ? currentUser.name : 'Walk-in Patient',
    doctorId: selectedDoctor,
    time: selectedTime,
    status: 'waiting',
    emergency: false
  });

  document.getElementById('revealedToken').textContent = token;
  document.getElementById('revealedDoctor').textContent = doc.name + ' \u2022 ' + doc.specialty;
  document.getElementById('revealedTime').textContent = selectedTime + ' \u2022 ' + doc.room;
  document.getElementById('revealedWait').innerHTML = '<i class="fas fa-clock"></i> Estimated wait: ' + formatMinutes(wait) + ' (' + pos + ' in queue)';
  spawnConfetti();
  showToast('Token ' + token + ' booked successfully!', 'success');
}

function spawnConfetti() {
  var card = document.getElementById('tokenRevealCard');
  var colors = ['#0D9488','#F59E0B','#EF4444','#6366F1','#10B981','#EC4899'];
  for (var i = 0; i < 30; i++) {
    var piece = document.createElement('div');
    piece.className = 'confetti-burst';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.left = '50%';
    piece.style.top = '40%';
    piece.style.setProperty('--cx', (Math.random() - 0.5) * 400 + 'px');
    piece.style.setProperty('--cy', (Math.random() - 0.5) * 300 + 'px');
    piece.style.animationDelay = (Math.random() * 0.3) + 's';
    card.appendChild(piece);
    (function(p) { setTimeout(function() { p.remove(); }, 1500); })(piece);
  }
}

/* ===== ADMIN DASHBOARD ===== */
function updateAdminDashboard() {
  var total = queue.length;
  var completed = 0, waiting = 0, emergencies = 0;
  for (var i = 0; i < queue.length; i++) {
    if (queue[i].status === 'completed') completed++;
    if (queue[i].status === 'waiting' || queue[i].status === 'consulting') waiting++;
    if (queue[i].emergency && queue[i].status !== 'completed') emergencies++;
  }
  document.getElementById('statTotal').textContent = total;
  document.getElementById('statCompleted').textContent = completed;
  document.getElementById('statWaiting').textContent = waiting;
  document.getElementById('statEmergency').textContent = emergencies;

  var sorted = queue.slice().sort(function(a, b) {
    if (a.emergency && !b.emergency) return -1;
    if (!a.emergency && b.emergency) return 1;
    var so = { consulting: 0, waiting: 1, skipped: 2, completed: 3 };
    return (so[a.status] || 0) - (so[b.status] || 0);
  });

  var bodyHtml = '';
  for (var j = 0; j < sorted.length; j++) {
    var q = sorted[j];
    var doc = getDoctor(q.doctorId);
    var pillClass = 'pill-waiting';
    if (q.status === 'completed') pillClass = 'pill-completed';
    else if (q.status === 'consulting') pillClass = 'pill-consulting';
    else if (q.status === 'skipped') pillClass = 'pill-skipped';
    var actions = '';
    if (q.status === 'waiting') {
      actions = '<button class="btn btn-primary btn-sm" onclick="adminCallToken(\'' + q.token + '\')"><i class="fas fa-bullhorn"></i></button>';
      actions += '<button class="btn btn-ghost btn-sm" onclick="adminSkipToken(\'' + q.token + '\')"><i class="fas fa-forward"></i></button>';
    }
    if (q.status === 'consulting') {
      actions = '<button class="btn btn-sm" style="background:var(--success-bg);color:var(--success);" onclick="adminCompleteToken(\'' + q.token + '\')"><i class="fas fa-check"></i></button>';
    }
    bodyHtml += '<tr class="' + (q.emergency ? 'emergency-row' : '') + '">';
    bodyHtml += '<td><span class="token-badge ' + (q.emergency ? 'emergency' : '') + '">' + (q.emergency ? '<i class="fas fa-bolt"></i>' : '') + q.token + '</span></td>';
    bodyHtml += '<td>' + q.patient + '</td>';
    bodyHtml += '<td style="font-size:13px;">' + (doc ? doc.name : '') + '</td>';
    bodyHtml += '<td>' + q.time + '</td>';
    bodyHtml += '<td><span class="status-pill ' + pillClass + '">' + q.status + '</span></td>';
    bodyHtml += '<td><div class="flex gap-8">' + actions + '</div></td>';
    bodyHtml += '</tr>';
  }
  document.getElementById('adminQueueBody').innerHTML = bodyHtml;

  var docHtml = '';
  for (var k = 0; k < doctors.length; k++) {
    var d = doctors[k];
    var w = getWaitingForDoctor(d.id).length;
    var hasC = false;
    for (var m = 0; m < queue.length; m++) {
      if (queue[m].doctorId === d.id && queue[m].status === 'consulting') { hasC = true; break; }
    }
    docHtml += '<div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--border);">';
    docHtml += '<img src="' + d.image + '" style="width:40px;height:40px;border-radius:50%;object-fit:cover;" alt="' + d.name + '">';
    docHtml += '<div style="flex:1;"><div style="font-weight:600;font-size:14px;">' + d.name + '</div>';
    docHtml += '<div style="font-size:12px;color:var(--text-muted);">' + d.specialty + ' \u2022 ' + d.room + '</div></div>';
    docHtml += '<div style="text-align:right;"><div style="font-size:13px;font-weight:600;">' + w + ' waiting</div>';
    docHtml += '<div style="font-size:12px;color:' + (hasC ? 'var(--success)' : 'var(--text-muted)') + ';">' + (hasC ? 'Consulting' : 'Free') + '</div></div></div>';
  }
  document.getElementById('adminDoctorsList').innerHTML = docHtml;

  var sumHtml = '';
  for (var p = 0; p < doctors.length; p++) {
    var dd = doctors[p];
    var ww = getWaitingForDoctor(dd.id).length;
    var wwt = formatMinutes(calculateWaitTime(ww + 1));
    var sn = dd.name.split(' ').slice(1).join(' ');
    sumHtml += '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);">';
    sumHtml += '<span style="font-size:14px;font-weight:500;">' + sn + '</span>';
    sumHtml += '<span style="font-size:13px;color:var(--accent);font-weight:600;"><i class="fas fa-clock" style="margin-right:4px;"></i>' + wwt + '</span></div>';
  }
  document.getElementById('queueSummary').innerHTML = sumHtml;
}

function adminCallToken(token) {
  var item = null;
  for (var i = 0; i < queue.length; i++) {
    if (queue[i].token === token) { item = queue[i]; break; }
  }
  if (!item) return;
  for (var j = 0; j < queue.length; j++) {
    if (queue[j].doctorId === item.doctorId && queue[j].status === 'consulting') {
      queue[j].status = 'completed';
    }
  }
  item.status = 'consulting';
  showToast('Now calling ' + token + ' \u2014 ' + item.patient, 'success');
  updateAdminDashboard();
}

function adminSkipToken(token) {
  for (var i = 0; i < queue.length; i++) {
    if (queue[i].token === token) { queue[i].status = 'skipped'; break; }
  }
  showToast(token + ' skipped', 'warning');
  updateAdminDashboard();
}

function adminCompleteToken(token) {
  for (var i = 0; i < queue.length; i++) {
    if (queue[i].token === token) { queue[i].status = 'completed'; break; }
  }
  showToast(token + ' consultation completed', 'success');
  updateAdminDashboard();
}

function adminCallNext() {
  for (var d = 0; d < doctors.length; d++) {
    var doc = doctors[d];
    var hasConsulting = false;
    for (var i = 0; i < queue.length; i++) {
      if (queue[i].doctorId === doc.id && queue[i].status === 'consulting') { hasConsulting = true; break; }
    }
    if (hasConsulting) continue;
    var waiting = getWaitingForDoctor(doc.id);
    if (waiting.length === 0) continue;
    var emergency = null;
    for (var j = 0; j < waiting.length; j++) {
      if (waiting[j].emergency) { emergency = waiting[j]; break; }
    }
    var next = emergency || waiting[0];
    next.status = 'consulting';
    showToast('Calling ' + next.token + ' to ' + doc.room, 'success');
  }
  updateAdminDashboard();
}

function adminAddEmergency() {
  openModal('Add Emergency Patient', 'Add a new emergency patient to the front of the queue?', function() {
    if (!tokenCounter['E']) tokenCounter['E'] = 0;
    tokenCounter['E']++;
    var token = 'E-' + String(tokenCounter['E']).padStart(3, '0');
    var now = new Date();
    var hours = now.getHours();
    var mins = now.getMinutes();
    var ampm = hours >= 12 ? 'PM' : 'AM';
    var timeStr = ((hours % 12) || 12) + ':' + String(mins).padStart(2, '0') + ' ' + ampm;
    queue.push({ token: token, patient: 'Emergency Patient', doctorId: 1, time: timeStr, status: 'waiting', emergency: true });
    showToast('Emergency patient added: ' + token, 'error');
    updateAdminDashboard();
  });
}

/* ===== CHART ===== */
function initFlowChart() {
  var ctx = document.getElementById('flowChart');
  if (!ctx) return;
  if (flowChartInstance) { flowChartInstance.destroy(); flowChartInstance = null; }
  var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  var textColor = isDark ? '#94A3B8' : '#64748B';
  var gridColor = isDark ? 'rgba(148,163,184,0.1)' : 'rgba(100,116,139,0.1)';
  flowChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['8 AM','9 AM','10 AM','11 AM','12 PM','1 PM','2 PM','3 PM','4 PM'],
      datasets: [
        { label: 'Patients', data: [3,8,12,10,6,4,9,11,7], backgroundColor: 'rgba(13,148,136,0.7)', borderRadius: 8, borderSkipped: false },
        { label: 'Completed', data: [3,8,10,7,5,4,6,4,2], backgroundColor: 'rgba(16,185,129,0.5)', borderRadius: 8, borderSkipped: false }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: textColor, font: { family: 'Poppins', size: 12 } } } },
      scales: {
        x: { ticks: { color: textColor, font: { family: 'Poppins' } }, grid: { color: gridColor } },
        y: { ticks: { color: textColor, font: { family: 'Poppins' } }, grid: { color: gridColor }, beginAtZero: true }
      }
    }
  });
}

/* ===== QUEUE DISPLAY TV ===== */
function updateQueueDisplay() {
  updateQDClock();
  var consulting = null;
  var waiting = [];
  for (var i = 0; i < queue.length; i++) {
    if (queue[i].status === 'consulting') consulting = queue[i];
    if (queue[i].status === 'waiting') waiting.push(queue[i]);
  }
  waiting.sort(function(a, b) {
    if (a.emergency && !b.emergency) return -1;
    if (!a.emergency && b.emergency) return 1;
    return 0;
  });
  var upNext = waiting.slice(0, 3);

  document.getElementById('qdNowToken').textContent = consulting ? consulting.token : '---';
  var doc = consulting ? getDoctor(consulting.doctorId) : null;
  document.getElementById('qdNowDoctor').innerHTML = doc ? '<span>' + doc.name + '</span>' : '---';
  document.getElementById('qdNowRoom').textContent = doc ? doc.room + ' \u2022 ' + consulting.patient : '';

  var upHtml = '';
  for (var j = 0; j < 3; j++) {
    if (j < upNext.length) {
      var q = upNext[j];
      var emStyle = q.emergency ? 'border-color:rgba(239,68,68,0.5);background:rgba(239,68,68,0.1);' : '';
      var numStyle = q.emergency ? 'color:#FCA5A5;' : '';
      var posText = q.emergency ? 'Emergency' : 'Position ' + (j + 1);
      var emIcon = q.emergency ? '<i class="fas fa-bolt" style="font-size:14px;margin-right:4px;"></i>' : '';
      upHtml += '<div class="qd-next-token" style="' + emStyle + '"><div class="num" style="' + numStyle + '">' + emIcon + q.token + '</div><div class="pos">' + posText + '</div></div>';
    } else {
      upHtml += '<div class="qd-next-token"><div class="num" style="color:#334155;">---</div><div class="pos">--</div></div>';
    }
  }
  document.getElementById('qdUpNext').innerHTML = upHtml;

  var dqHtml = '';
  for (var k = 0; k < doctors.length; k++) {
    var d = doctors[k];
    var w = getWaitingForDoctor(d.id).length;
    var hasC = false;
    for (var m = 0; m < queue.length; m++) {
      if (queue[m].doctorId === d.id && queue[m].status === 'consulting') { hasC = true; break; }
    }
    var wait = formatMinutes(calculateWaitTime(w + (hasC ? 1 : 0)));
    var sn = d.name.split(' ').slice(1).join(' ');
    dqHtml += '<div class="qd-dq-item"><div class="doc-name">' + sn + '</div>';
    dqHtml += '<div class="doc-specialty">' + d.specialty + '</div>';
    dqHtml += '<div class="doc-wait"><i class="fas fa-clock"></i> ' + wait + ' \u2022 ' + w + ' waiting</div></div>';
  }
  document.getElementById('qdDoctorQueues').innerHTML = dqHtml;

  var emCount = 0;
  for (var n = 0; n < queue.length; n++) {
    if (queue[n].emergency && queue[n].status !== 'completed') emCount++;
  }
  document.getElementById('qdEmergencyCount').textContent = emCount;
  document.getElementById('qdEmergency').style.display = emCount > 0 ? 'block' : 'none';
}

function updateQDClock() {
  var now = new Date();
  var hours = now.getHours();
  var mins = String(now.getMinutes()).padStart(2, '0');
  var secs = String(now.getSeconds()).padStart(2, '0');
  var ampm = hours >= 12 ? 'PM' : 'AM';
  document.getElementById('qdClock').textContent = ((hours % 12) || 12) + ':' + mins + ':' + secs + ' ' + ampm;
  var options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('qdDate').textContent = now.toLocaleDateString('en-IN', options);
}

/* ===== AUTO REFRESH ===== */
setInterval(function() {
  if (currentView === 'queue-display') updateQueueDisplay();
  if (currentView === 'patient-dashboard') updatePatientDashboard();
  if (currentView === 'admin-dashboard') updateAdminDashboard();
  if (currentView === 'landing') { renderQueuePreview(); renderHeroQueue(); }
}, 5000);

/* ===== AUTO SIMULATION ===== */
setInterval(function() {
  var consulting = null;
  for (var i = 0; i < queue.length; i++) {
    if (queue[i].status === 'consulting') { consulting = queue[i]; break; }
  }
  if (!consulting) return;
  consulting.status = 'completed';
  var waiting = getWaitingForDoctor(consulting.doctorId);
  if (waiting.length > 0) {
    var emergency = null;
    for (var j = 0; j < waiting.length; j++) {
      if (waiting[j].emergency) { emergency = waiting[j]; break; }
    }
    var next = emergency || waiting[0];
    next.status = 'consulting';
  }
  if (currentView === 'queue-display') updateQueueDisplay();
  if (currentView === 'admin-dashboard') updateAdminDashboard();
  if (currentView === 'patient-dashboard') updatePatientDashboard();
}, 20000);

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', function() {
  setTimeout(function() {
    document.getElementById('loader').classList.add('hidden');
  }, 1200);
  renderFeaturesGrid();
  renderDoctorsGrid();
  renderHeroQueue();
  renderQueuePreview();
  updateNav();
});