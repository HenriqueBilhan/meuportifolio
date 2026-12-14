const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const username = "HenriqueBilhan";
const email = "bilhanhenrique19@gmail.com";

function toast(message){
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(()=>el.classList.remove("show"), 2300);
}

$("#year").textContent = new Date().getFullYear();
if (window.lucide) lucide.createIcons();

$("#themeToggle").addEventListener("click", ()=>{
  document.body.classList.toggle("light");
  localStorage.setItem("henrique-theme", document.body.classList.contains("light") ? "light" : "dark");
});
if(localStorage.getItem("henrique-theme")==="light") document.body.classList.add("light");

$("#menuToggle").addEventListener("click", ()=>$("#nav").classList.toggle("open"));
$$(".nav a").forEach(a=>a.addEventListener("click", ()=>$("#nav").classList.remove("open")));

window.addEventListener("scroll", ()=>{
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#progress").style.width = `${max > 0 ? scrollY/max*100 : 0}%`;
});

const observer = new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}
  });
},{threshold:.12});
$$(".reveal").forEach(el=>observer.observe(el));

$$(".filter").forEach(button=>{
  button.addEventListener("click", ()=>{
    $$(".filter").forEach(b=>b.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;
    $$(".project-card").forEach(card=>{
      card.classList.toggle("hidden", filter!=="all" && card.dataset.category!==filter);
    });
  });
});

$("#copyEmail").addEventListener("click", async ()=>{
  try{
    await navigator.clipboard.writeText(email);
    toast("E-mail copiado!");
  }catch{
    window.location.href = `mailto:${email}`;
  }
});

async function loadGitHub(){
  try{
    const [userResponse, reposResponse] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`),
      fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6&type=owner`)
    ]);
    if(!userResponse.ok || !reposResponse.ok) throw new Error("GitHub API indisponível");
    const user = await userResponse.json();
    const repos = await reposResponse.json();

    $("#repoCount").textContent = user.public_repos ?? "—";
    $("#followerCount").textContent = user.followers ?? "—";
    $("#followingCount").textContent = user.following ?? "—";
    if(user.avatar_url) $("#profileAvatar").src = user.avatar_url;

    const grid = $("#repoGrid");
    const ownProjects = new Set(["Projeto-Hackathon","LojaRoupas","HenriqueBilhan"]);
    const visibleRepos = repos.filter(repo=>!ownProjects.has(repo.name)).slice(0,6);
    if(!visibleRepos.length){
      grid.innerHTML = '<div class="repo-loading">Acesse meu GitHub para ver todos os repositórios.</div>';
      return;
    }
    grid.innerHTML = visibleRepos.map(repo=>{
      const language = repo.language || "Código";
      const description = repo.description || "Repositório de estudos e desenvolvimento.";
      return `<a class="repo-card" href="${repo.html_url}" target="_blank" rel="noreferrer">
        <div class="repo-card-head"><h4>${escapeHTML(repo.name)}</h4><i data-lucide="external-link"></i></div>
        <p>${escapeHTML(description)}</p>
        <div class="repo-card-foot"><span><i></i>${escapeHTML(language)}</span><span>☆ ${repo.stargazers_count}</span><span>⑂ ${repo.forks_count}</span></div>
      </a>`;
    }).join("");
    if(window.lucide) lucide.createIcons();
  }catch(error){
    $("#repoGrid").innerHTML = '<div class="repo-loading">Não foi possível carregar os repositórios agora. <a class="text-link" href="https://github.com/HenriqueBilhan" target="_blank" rel="noreferrer">Abrir GitHub ↗</a></div>';
    console.warn(error);
  }
}
function escapeHTML(value){
  return String(value).replace(/[&<>"']/g, char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
loadGitHub();

const roles = ["Desenvolvedor de Sistemas","Python Developer em formação","Construindo ideias com código"];
let roleIndex=0, charIndex=0, deleting=false;
const roleElement=$("#typedRole");
function typeRole(){
  const current=roles[roleIndex];
  charIndex += deleting ? -1 : 1;
  roleElement.textContent=current.slice(0,charIndex);
  let delay=deleting?35:70;
  if(!deleting && charIndex===current.length){deleting=true;delay=1500;}
  else if(deleting && charIndex===0){deleting=false;roleIndex=(roleIndex+1)%roles.length;delay=350;}
  setTimeout(typeRole,delay);
}
setTimeout(typeRole,1000);
