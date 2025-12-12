var PROTECTED = ["blog.html","about.html","article1.html","article2.html"];
function $id(i){return document.getElementById(i);}
function $all(s){return Array.prototype.slice.call(document.querySelectorAll(s));}
function fileName(){var p=location.pathname.split("/").pop();return (p||"index").toLowerCase();}
function isLogged(){return localStorage.getItem("techbytes_logged_in")==="true";}
function user(){return localStorage.getItem("techbytes_user")||"";}
function goSignup(){location.href="signup.html";}

function checkProtectOnLoad(){
  var f = fileName();
  for(var i=0;i<PROTECTED.length;i++){
    if(PROTECTED[i] === f && !isLogged()){
      alert("Please sign up or login first.");
      goSignup();
      return;
    }
  }
}

function wireNav(){
  var links = document.getElementsByTagName("a");
  for(var i=0;i<links.length;i++){
    (function(a){
      var h = a.getAttribute("href") || "";
      if(!h) return;
      if(h.indexOf("http")===0 || h.indexOf("mailto:")===0 || h.indexOf("tel:")===0 || h.indexOf("#")===0) return;
      var t = h.split("/").pop();
      for(var j=0;j<PROTECTED.length;j++){
        if(PROTECTED[j] === t){
          a.addEventListener("click", function(e){
            if(!isLogged()){
              e.preventDefault();
              alert("You must sign up / sign in to access that page.");
              goSignup();
            }
          });
          break;
        }
      }
    })(links[i]);
  }
}

function doSignupSubmit(form){
  var name = ($id("name") && $id("name").value || "").trim();
  var email = ($id("email") && $id("email").value || "").trim();
  var pass = ($id("password") && $id("password").value || "");
  var ageRaw = ($id("age") && $id("age").value || "").trim();
  var ne=$id("nameError"), ee=$id("emailError"), pe=$id("passwordError"), ae=$id("ageError");
  if(ne) ne.textContent=""; if(ee) ee.textContent=""; if(pe) pe.textContent=""; if(ae) ae.textContent="";
  var ok = true;
  if(!name || name.length < 2){ if(ne) ne.textContent="Enter a valid name"; ok = false; }
  var ere = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if(!email){ if(ee) ee.textContent="Email required"; ok = false; } else if(!ere.test(email)){ if(ee) ee.textContent="Invalid email"; ok = false; }
  if(!pass){ if(pe) pe.textContent="Password required"; ok = false; } else if(pass.length < 6){ if(pe) pe.textContent="Password min 6"; ok = false; }
  var age = Number(ageRaw);
  if(ageRaw === ""){ if(ae) ae.textContent="Age required"; ok = false; } else if(!Number.isInteger(age) || age <= 0){ if(ae) ae.textContent="Enter valid age"; ok = false; } else if(age > 120){ if(ae) ae.textContent="Enter realistic age"; ok = false; }
  if(!ok) return false;
  localStorage.setItem("techbytes_logged_in","true");
  localStorage.setItem("techbytes_user",name);
  localStorage.setItem("signemail",email);
  localStorage.setItem("signpass",pass);
  localStorage.setItem("signname",name);
  var s=$id("signupSuccess");
  if(s) s.textContent="Signup done. Redirecting...";
  setTimeout(function(){ location.href="blog.html"; },200);
  return true;
}

function doLoginSubmit(form){
  var le = ($id("loginEmail") && $id("loginEmail").value || "").trim();
  var lp = ($id("loginPass") && $id("loginPass").value || "");
  var leErr = $id("loginEmailError"), lpErr = $id("loginPassError"), gen = $id("loginGeneral");
  if(leErr) leErr.textContent=""; if(lpErr) lpErr.textContent=""; if(gen) gen.textContent="";
  if(!le){ if(leErr) leErr.textContent="Email required"; return false; }
  if(!lp){ if(lpErr) lpErr.textContent="Password required"; return false; }
  var se = localStorage.getItem("signemail");
  var sp = localStorage.getItem("signpass");
  var sn = localStorage.getItem("signname") || "";
  if(!se || !sp){ if(gen) gen.textContent="No account found. Create one."; return false; }
  if(se === le && sp === lp){
    localStorage.setItem("techbytes_logged_in","true");
    localStorage.setItem("techbytes_user", sn || le);
    location.href = "blog.html";
    return true;
  } else {
    if(gen) gen.textContent="Email or password incorrect.";
    return false;
  }
}

function submitHandler(e){
  var t = e.target;
  if(!t) return;
  if(t.id === "signupForm"){
    e.preventDefault();
    doSignupSubmit(t);
  } else if(t.id === "loginForm"){
    e.preventDefault();
    doLoginSubmit(t);
  }
}

function initForms(){
  document.addEventListener("submit", submitHandler, true);
  var loginBtn = $id("loginForm") && $id("loginForm").querySelector('button[type="submit"]');
  if(loginBtn){
    loginBtn.addEventListener("click", function(){});
  }
}

function commentsInit(){
  var box = $id("commentBox");
  var btn = $id("postCommentBtn") || $id("postCommentButton");
  var list = $id("commentList");

  if(!box) box = document.querySelector("textarea#commentBox") || document.querySelector("textarea[placeholder*='comment']");
  if(!btn){
    btn = $id("postCommentBtn") || Array.prototype.slice.call(document.getElementsByTagName("button")).find(function(b){
      return /post/i.test((b.textContent||"") + (b.innerText||""));
    });
  }
  if(!list) list = $id("commentList") || document.querySelector("div[id*='commentList']") || document.querySelector(".comment-list");

  if(!box || !btn || !list){
    console.log("commentsInit: missing element", { box: !!box, btn: !!btn, list: !!list, page: fileName() });
    return;
  }

  var key = "comments_" + (location.pathname.split("/").pop() || "index").toLowerCase();

  function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function render(n,t,ti){
    var d = document.createElement("div");
    d.className = "comment";
    d.innerHTML = "<p style='margin:0;'><strong>"+esc(n)+":</strong> "+esc(t)+"</p><div style='font-size:12px;color:#9ca3af;margin-top:6px;'>"+(new Date(ti).toLocaleString())+"</div><hr style='border-color:#334155;margin-top:10px;'>";
    return d;
  }

  function load(){
    try {
      var raw = localStorage.getItem(key);
      var arr = raw ? JSON.parse(raw) : [];
      list.innerHTML = "";
      for(var i=0;i<arr.length;i++){
        list.appendChild(render(arr[i].name, arr[i].text, arr[i].time));
      }
    } catch(e){
      console.error("commentsInit load error", e);
      list.innerHTML = "";
    }
  }

  function save(o){
    try {
      var raw = localStorage.getItem(key);
      var arr = raw ? JSON.parse(raw) : [];
      arr.push(o);
      localStorage.setItem(key, JSON.stringify(arr));
    } catch(e){
      console.error("commentsInit save error", e);
    }
  }

  function post(){
    var txt = (box.value || "").trim();
    if(!txt){ alert("Please write a comment first!"); return; }
    var n = user() || "Guest";
    var ti = new Date().toISOString();
    list.appendChild(render(n, txt, ti));
    save({ name: n, text: txt, time: ti });
    box.value = "";
    box.focus();
  }

  btn.addEventListener("click", function(e){ e.preventDefault(); post(); });
  box.addEventListener("keydown", function(e){ if((e.ctrlKey||e.metaKey) && e.key === "Enter"){ e.preventDefault(); post(); }});

  console.log("commentsInit active", { key: key, box: !!box, btn: !!btn, list: !!list });
  load();
}

function showUser(){
  var n = user();
  if(!n) return;
  var els = $all(".user-name");
  for(var i=0;i<els.length;i++) els[i].textContent = n;
}

document.addEventListener("DOMContentLoaded", function(){
  checkProtectOnLoad();
  wireNav();
  initForms();
  commentsInit();
  showUser();
});
window.strictSignOut = function(){ localStorage.removeItem("techbytes_logged_in"); localStorage.removeItem("techbytes_user"); alert("Signed out."); location.href="index.html"; };
