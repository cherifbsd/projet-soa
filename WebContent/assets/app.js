var API_BASE = "http://localhost:8080/tp333/api";

var ENDPOINTS = {
  list: API_BASE + "/users/affiche",
  add: function(age, name){
    return API_BASE + "/users/add/" + encodeURIComponent(age) + "/" + encodeURIComponent(name);
  },
  update: function(id, age, name){
    return API_BASE + "/users/update/" + encodeURIComponent(id) + "/" + encodeURIComponent(age) + "/" + encodeURIComponent(name);
  },
  remove: function(id){
    return API_BASE + "/users/remove/" + encodeURIComponent(id);
  }
};

var persons = [];
var mode = "add";
var editingId = null;

var tbody = document.getElementById("personsTbody");
var emptyState = document.getElementById("emptyState");
var countBadge = document.getElementById("countBadge");
var searchInput = document.getElementById("searchInput");
var btnRefresh = document.getElementById("btnRefresh");
var btnOpenAdd = document.getElementById("btnOpenAdd");

var modalTitle = document.getElementById("modalTitle");
var btnSubmit = document.getElementById("btnSubmit");
var personId = document.getElementById("personId");
var personName = document.getElementById("personName");
var personAge = document.getElementById("personAge");
var form = document.getElementById("personForm");

function fetchAny(url, options){
  options = options || {};
  options.headers = { "Accept": "application/json" };
  return fetch(url, options).then(function(res){
    if(!res.ok) throw new Error(res.status);
    return res.json();
  });
}

function render(list){
  tbody.innerHTML = "";
  countBadge.textContent = list.length;

  if(list.length === 0){
    emptyState.classList.remove("d-none");
    return;
  }
  emptyState.classList.add("d-none");

  for(var i=0;i<list.length;i++){
    var p = list[i];
    var tr = document.createElement("tr");
    tr.innerHTML =
      "<td>"+p.id+"</td>"+
      "<td>"+p.name+"</td>"+
      "<td>"+p.age+"</td>"+
      "<td class='text-end'>" +
        "<button class='btn btn-sm btn-outline-primary me-2' data-action='edit' data-id='"+p.id+"'>Modifier</button>" +
        "<button class='btn btn-sm btn-outline-danger' data-action='del' data-id='"+p.id+"'>Supprimer</button>" +
      "</td>";
    tbody.appendChild(tr);
  }
}

function applyFilter(){
  var q = (searchInput.value || "").toLowerCase().trim();
  if(!q){ render(persons); return; }
  var f = [];
  for(var i=0;i<persons.length;i++){
    var idStr = String(persons[i].id).toLowerCase();
    var nameStr = String(persons[i].name).toLowerCase();
    if(idStr === q || nameStr.indexOf(q) !== -1) f.push(persons[i]);
  }
  render(f);
}

function load(){
  fetchAny(ENDPOINTS.list).then(function(data){
    persons = data || [];
    applyFilter();
  });
}

function openAdd(){
  mode = "add";
  editingId = null;
  modalTitle.textContent = "Ajouter une personne";
  btnSubmit.textContent = "Ajouter";
  if(personId){ personId.classList.add("d-none"); personId.value = ""; }
  personName.value = "";
  personAge.value = "";
}

function openEdit(id){
  var p = null;
  for(var i=0;i<persons.length;i++){
    if(String(persons[i].id) === String(id)) { p = persons[i]; break; }
  }
  if(!p) return;

  mode = "edit";
  editingId = p.id;

  modalTitle.textContent = "Modifier une personne";
  btnSubmit.textContent = "Modifier";

  if(personId){
    personId.classList.remove("d-none");
    personId.value = p.id;
  }
  personName.value = p.name;
  personAge.value = p.age;

  bootstrap.Modal.getOrCreateInstance(document.getElementById("personModal")).show();
}

tbody.addEventListener("click", function(e){
  var btn = e.target.closest("button[data-action]");
  if(!btn) return;

  var action = btn.getAttribute("data-action");
  var id = btn.getAttribute("data-id");

  if(action === "edit"){
    openEdit(id);
    return;
  }

  if(action === "del"){
    if(!confirm("Supprimer ?")) return;
    fetchAny(ENDPOINTS.remove(id), {method:"DELETE"}).then(load);
  }
});

btnRefresh.addEventListener("click", load);
searchInput.addEventListener("input", applyFilter);

btnOpenAdd.addEventListener("click", openAdd);

form.addEventListener("submit", function(e){
  e.preventDefault();
  if(!form.checkValidity()) return;

  var name = personName.value.trim();
  var age = Number(personAge.value);

  if(mode === "add"){
    fetchAny(ENDPOINTS.add(age, name), {method:"PUT"}).then(function(){
      bootstrap.Modal.getInstance(document.getElementById("personModal")).hide();
      openAdd();
      load();
    });
    return;
  }

  if(mode === "edit"){
    fetchAny(ENDPOINTS.update(editingId, age, name), {method:"PUT"}).then(function(){
      bootstrap.Modal.getInstance(document.getElementById("personModal")).hide();
      openAdd();
      load();
    });
  }
});

load();
