const firebaseConfig = {
  apiKey: "AIzaSyA81edlbofBtJGnjNdREYaNDBhrbqWrIXQ",
  authDomain: "chatgroup-c6cfd.firebaseapp.com",
  projectId: "chatgroup-c6cfd",
  storageBucket: "chatgroup-c6cfd.firebasestorage.app",
  messagingSenderId: "624791529925",
  appId: "1:624791529925:web:9fbd8880a2e1150c9143ac",
  measurementId: "G-EFK68RRQXV"};
// ==================================================================

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// DOM
const joinBtn = document.getElementById('joinBtn');
const schoolCodeInput = document.getElementById('SKTK2025');
const nameInput = document.getElementById('nameInput');
const chatContainer = document.getElementById('chatContainer');
const chatEl = document.getElementById('chat');
const msgInput = document.getElementById('msgInput');
const sendBtn = document.getElementById('sendBtn');

let currentSchool = null;
let displayName = null;

// simple escape
function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function timeAgo(ts){ return new Date(ts).toLocaleString(); }

// Anonymous auth
async function ensureAuth(){
  if (!firebase.auth().currentUser) {
    try {
      await firebase.auth().signInAnonymously();
      console.log('Signed in anonymously');
    } catch(e){ console.error('Auth failed', e); }
  }
}

joinBtn.addEventListener('click', async ()=>{
  const code = (schoolCodeInput.value||'').trim();
  const name = (nameInput.value||'').trim() || 'Unknown';
  if(!code || !name){ alert('Isi kod sekolah dan nama.'); return; }

  // NOTE: for closed group, set allowedSchoolCode in server or keep the variable below
  // const allowedSchoolCode = 'SMK123'; // if you want single-code lock
  currentSchool = code;
  displayName = name;

  await ensureAuth();

  chatContainer.style.display = 'block';
  schoolCodeInput.disabled = true; nameInput.disabled = true; joinBtn.disabled = true;
  startListeningMessages();
});

sendBtn.addEventListener('click', sendMessage);
msgInput.addEventListener('keydown', (e)=>{ if(e.key === 'Enter') sendMessage(); });

function sendMessage(){
  const text = (msgInput.value||'').trim();
  if(!text || !currentSchool) return;
  const payload = { name: displayName, text: text, ts: Date.now() };
  const ref = db.ref('schools/' + currentSchool + '/messages');
  ref.push(payload).then(()=>{ msgInput.value = ''; }).catch(err=>{ console.error(err); alert('Gagal hantar'); });
}

function startListeningMessages(){
  const ref = db.ref('schools/' + currentSchool + '/messages');
  ref.limitToLast(200).on('child_added', snapshot=>{
    const m = snapshot.val(); renderMessage(m);
  });
}

function renderMessage(m){
  const isMe = m.name === displayName;
  const wrapper = document.createElement('div');
  wrapper.className = 'message ' + (isMe? 'me':'other');

  const meta = document.createElement('div'); meta.className = 'msg-meta';
  const nameLabel = document.createElement('span'); nameLabel.className='name-label'; nameLabel.textContent = escapeHtml(m.name||'Unknown');
  const timeLabel = document.createElement('span'); timeLabel.className='time-label'; timeLabel.textContent = timeAgo(m.ts || Date.now());
  meta.appendChild(nameLabel); meta.appendChild(timeLabel);

  const bubble = document.createElement('div'); bubble.className='msg-bubble'; bubble.textContent = escapeHtml(m.text||'');

  wrapper.appendChild(meta); wrapper.appendChild(bubble);
  chatEl.appendChild(wrapper);
  chatEl.scrollTop = chatEl.scrollHeight;
}