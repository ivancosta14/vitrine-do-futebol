const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

function loadUsers(){ return JSON.parse(localStorage.getItem('vitrine_users')||'[]'); }
function saveUsers(u){ localStorage.setItem('vitrine_users', JSON.stringify(u)); }
function setCurrent(u){ localStorage.setItem('vitrine_current', JSON.stringify(u)); }
function getCurrent(){ return JSON.parse(localStorage.getItem('vitrine_current')||'null'); }
function logout(){ localStorage.removeItem('vitrine_current'); window.location.href='login.html'; }

const EVENTS = [
  {id:1,title:'Peneira Sub-17 - Clube Atlético',city:'São Paulo',state:'SP',date:'25/11/2025',fee:'Gratuito',desc:'Peneira para atletas nascidos entre 2008 e 2010.'},
  {id:2,title:'Teste Técnico - Projeto Fênix',city:'Campinas',state:'SP',date:'05/12/2025',fee:'R$10',desc:'Avaliação técnica e tática.'},
  {id:3,title:'Peneira Aberta - Bola no Pé',city:'Rio de Janeiro',state:'RJ',date:'20/11/2025',fee:'Gratuito',desc:'Peneira aberta para todas as idades.'}
];


(function protect(){
  const publicPages = ['index.html','login.html','cadastro.html',''];
  const page = window.location.pathname.split('/').pop();
  if(!publicPages.includes(page) && !getCurrent()){
    window.location.href = 'login.html';
  }
})();

function updateHeader(){
  const area = document.getElementById('nav_profile_area');
  if(!area) return;
  const user = getCurrent();
  if(!user){
    area.innerHTML = `<a class="nav-btn" href="login.html">Entrar</a>`;
    return;
  }
  const img = user.photo || 'https://via.placeholder.com/150';
  area.innerHTML = `<img src="${img}" class="header-avatar" alt="avatar"><span style="color:#fff;font-weight:700;margin-left:6px">${user.name.split(' ')[0]}</span><button class="ghost" style="margin-left:10px" onclick="logout()">Sair</button>`;
}

function bindRegister(){
  const form = document.getElementById('registerForm'); if(!form) return;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const name = (document.getElementById('r_name').value||'').trim();
    const email = (document.getElementById('r_email').value||'').trim().toLowerCase();
    const pass = document.getElementById('r_pass').value||'';
    if(!name||!email||!pass){ alert('Preencha todos os campos'); return; }
    const users = loadUsers();
    if(users.some(u=>u.email===email)){ alert('Email já cadastrado'); return; }
    users.push({name, email, pass, photo: ''});
    saveUsers(users);
    alert('Conta criada com sucesso!');
    window.location.href = 'login.html';
  });
}

function bindLogin(){
  const form = document.getElementById('loginForm'); if(!form) return;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const email = (document.getElementById('l_email').value||'').trim().toLowerCase();
    const pass = document.getElementById('l_pass').value||'';
    const user = loadUsers().find(u=>u.email===email && u.pass===pass);
    if(!user){ alert('Email ou senha incorretos'); return; }
    setCurrent({name:user.name,email:user.email,photo:user.photo||''});
    window.location.href = 'home.html';
  });
}

function favKey(email){ return 'vitrine_fav_' + email; }
function getFavs(email){ return JSON.parse(localStorage.getItem(favKey(email))||'[]'); }
function setFavs(email,arr){ localStorage.setItem(favKey(email), JSON.stringify(arr)); }

function renderHome(){
  const el = document.getElementById('events_list'); if(!el) return;
  el.innerHTML = '';
  const user = getCurrent();
  const favs = user ? getFavs(user.email) : [];
  EVENTS.forEach(ev=>{
    const isFav = favs.includes(ev.id);
    const card = document.createElement('div'); card.className = 'card';
    card.innerHTML = `
      <h3>${ev.title}</h3>
      <p class="small">${ev.city} • ${ev.state} • ${ev.date}</p>
      <p style="margin-top:8px">${ev.desc}</p>
      <div style="margin-top:12px">
        <button class="nav-btn" onclick="openDetails(${ev.id})">Ver detalhes</button>
        <button class="${isFav? 'ghost':'nav-btn'}" onclick="toggleFav(${ev.id})" style="margin-left:8px">${isFav? 'Remover favorito':'Favoritar'}</button>
      </div>
    `;
    el.appendChild(card);
  });
}

function openDetails(id){
  const ev = EVENTS.find(x=>x.id===id); if(!ev) return;
  localStorage.setItem('vitrine_open_event', JSON.stringify(ev));
  window.location.href = 'detalhes.html';
}

function toggleFav(id){
  const user = getCurrent(); if(!user){ alert('Faça login para favoritar'); window.location.href='login.html'; return; }
  let favs = getFavs(user.email);
  if(favs.includes(id)) favs = favs.filter(x=>x!==id); else favs.push(id);
  setFavs(user.email, favs);
  renderHome();
}

function renderDetails(){
  const container = document.getElementById('detail_container'); if(!container) return;
  const ev = JSON.parse(localStorage.getItem('vitrine_open_event')||'null');
  if(!ev){ container.innerHTML = '<p>Nenhum evento selecionado.</p>'; return; }
  const user = getCurrent();
  const favs = user ? getFavs(user.email) : [];
  const isFav = favs.includes(ev.id);
  container.innerHTML = `
    <div class="card" style="padding:22px">
      <h2 style="color:var(--laranja)">${ev.title}</h2>
      <p class="small">${ev.city} • ${ev.state} • ${ev.date} • ${ev.fee}</p>
      <p style="margin-top:12px">${ev.desc}</p>
      <div style="margin-top:14px">
        <button class="nav-btn" onclick="window.open('https://www.google.com/maps','_blank')">Como chegar</button>
        <button class="${isFav? 'ghost':'nav-btn'}" onclick="toggleFav(${ev.id})" style="margin-left:10px">${isFav? 'Remover favorito':'Favoritar'}</button>
      </div>
    </div>
  `;
}

function renderFavs(){
  const el = document.getElementById('fav_list'); if(!el) return;
  const user = getCurrent(); if(!user){ el.innerHTML = '<p class="small">Faça login para ver favoritos.</p>'; return; }
  const favs = getFavs(user.email);
  if(!favs.length){ el.innerHTML = '<p class="small">Nenhum favorito salvo.</p>'; return; }
  el.innerHTML = '';
  favs.forEach(id=>{
    const ev = EVENTS.find(x=>x.id===id); if(!ev) return;
    const div = document.createElement('div'); div.className='card';
    div.innerHTML = `<h3>${ev.title}</h3><p class="small">${ev.city} • ${ev.date}</p>
      <div style="margin-top:10px">
        <button class="nav-btn" onclick="openDetails(${ev.id})">Ver</button>
        <button class="ghost" onclick="toggleFav(${ev.id})" style="margin-left:8px">Remover</button>
      </div>`;
    el.appendChild(div);
  });
}

function renderProfile(){
  const box = document.getElementById('profile_box'); if(!box) return;
  const user = getCurrent(); if(!user){ box.innerHTML='<p class="small">Faça login para ver o perfil.</p>'; return; }
  box.innerHTML = `
    <img id="profile-img-preview" src="${user.photo||'https://via.placeholder.com/150'}" alt="avatar">
    <div style="margin-top:10px">
      <input id="profileImg" type="file" accept="image/*" style="margin-bottom:10px">
      <input id="editName" class="input" value="${user.name}" placeholder="Nome">
      <input id="editEmail" class="input" value="${user.email}" placeholder="Email">
      <input id="editPass" class="input" type="password" placeholder="Nova senha (opcional)">
      <div style="display:flex;gap:8px;margin-top:12px">
        <button class="nav-btn" onclick="saveProfile()">Salvar alterações</button>
        <button class="ghost" onclick="logout()">Sair</button>
      </div>
    </div>
  `;
  const fileInput = document.getElementById('profileImg');
  fileInput.addEventListener('change', function(){
    const f = this.files[0]; if(!f) return;
    const reader = new FileReader();
    reader.onload = ()=> {
      document.getElementById('profile-img-preview').src = reader.result;
      const cur = getCurrent(); cur.photo = reader.result; setCurrent(cur);
    };
    reader.readAsDataURL(f);
  });
}

function saveProfile(){
  const cur = getCurrent(); if(!cur) return alert('Erro de sessão');
  const users = loadUsers();
  const idx = users.findIndex(u=>u.email===cur.email);
  if(idx===-1) return alert('Erro interno');
  const newName = document.getElementById('editName').value.trim();
  const newEmail = document.getElementById('editEmail').value.trim().toLowerCase();
  const newPass = document.getElementById('editPass').value;
  const photo = document.getElementById('profile-img-preview').src || '';

  if(newEmail !== cur.email && loadUsers().some(u=>u.email===newEmail)) { alert('Email já é usado por outra conta'); return; }
  users[idx].name = newName; users[idx].email = newEmail; if(newPass.trim()!=='') users[idx].pass = newPass; users[idx].photo = photo;
  saveUsers(users);
  setCurrent({name:newName,email:newEmail,photo});
  alert('Perfil atualizado!');
  updateHeader();
  renderProfile();
}

document.addEventListener('DOMContentLoaded', ()=>{
  updateHeader();
  bindRegister();
  bindLogin();
  renderHome();
  renderDetails();
  renderFavs();
  renderProfile();
});
