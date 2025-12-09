
(() => {
 
  const authView = document.getElementById("auth-view");
  const taskManagerView = document.getElementById("task-manager-view");

  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const showRegister = document.getElementById("show-register");
  const showLogin = document.getElementById("show-login");

  const logoutBtn = document.getElementById("logout-button");
  const welcomeMessage = document.getElementById("welcome-message");

  const addTaskBtn = document.getElementById("add-task-btn");
  const taskModal = document.getElementById("task-modal");
  const closeBtn = document.querySelector(".close-btn");

  const taskForm = document.getElementById("task-form");
  const taskID = document.getElementById("task-id");
  const taskTitle = document.getElementById("task-title");
  const taskDesc = document.getElementById("task-description");

  const pendingList = document.getElementById("pending-tasks-list");
  const completedList = document.getElementById("completed-tasks-list");

  const USER_KEY = "taskUser";
  const LOGGED_KEY = "loggedIn";
  const TASKS_KEY = "tasks";

  let tasks = JSON.parse(localStorage.getItem(TASKS_KEY) || "[]");


  function show(el) { if(el) el.style.display = "block"; }
  function hide(el) { if(el) el.style.display = "none"; }

 
  showRegister?.addEventListener("click", () => {
    hide(document.getElementById("login-form-container"));
    show(document.getElementById("register-form-container"));
  });

  showLogin?.addEventListener("click", () => {
    show(document.getElementById("login-form-container"));
    hide(document.getElementById("register-form-container"));
  });

 
  registerForm?.addEventListener("submit", e => {
    e.preventDefault();
    const name = document.getElementById("register-name").value;
    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;

    if(!name||!email||!password){ alert("Fill all fields"); return; }

    const user = { name,email,password };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(LOGGED_KEY,"true");
    loadDashboard();
  });

  
  loginForm?.addEventListener("submit", e => {
    e.preventDefault();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    const savedUser = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    if(!savedUser || savedUser.email!==email || savedUser.password!==password){
      alert("Invalid email or password"); return;
    }

    localStorage.setItem(LOGGED_KEY,"true");
    loadDashboard();
  });

 
  logoutBtn?.addEventListener("click", () => {
    localStorage.setItem(LOGGED_KEY,"false");
    show(authView);
    hide(taskManagerView);
  });


  function loadDashboard(){
    hide(authView);
    show(taskManagerView);

    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    welcomeMessage.innerText = user ? `Hello, ${user.name}!` : "Hello!";
    tasks = JSON.parse(localStorage.getItem(TASKS_KEY) || "[]");
    renderTasks();
  }


  addTaskBtn?.addEventListener("click", ()=>{
    taskID.value = "";
    taskTitle.value = "";
    taskDesc.value = "";
    document.getElementById("modal-title").innerText = "Add New Task";
    taskModal.classList.add("show");
  });

  closeBtn?.addEventListener("click", ()=> taskModal.classList.remove("show"));

  window.addEventListener("click", e=>{
    if(e.target === taskModal) taskModal.classList.remove("show");
  });

  taskForm?.addEventListener("submit", e=>{
    e.preventDefault();
    const id = taskID.value;
    const title = taskTitle.value.trim();
    const desc = taskDesc.value.trim();

    if(!title){ alert("Enter title"); return; }

    tasks = JSON.parse(localStorage.getItem(TASKS_KEY) || "[]");

    if(id){ 
      const t = tasks.find(t=> t.id === id);
      if(t){ t.title = title; t.description = desc; }
    }else{ 
      tasks.push({id:Date.now().toString(), title, description:desc, completed:false});
    }

    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    taskModal.classList.remove("show");
    renderTasks();
  });


  function renderTasks(){
    pendingList.innerHTML = "";
    completedList.innerHTML = "";
    let pendingNum = 1, completedNum = 1;

    tasks.forEach(task=>{
      const li = document.createElement("li");
      li.className = "task-card";
      const num = task.completed ? completedNum++ : pendingNum++;

      li.innerHTML = `
        <div class="title">#${num} ${task.title}</div>
        <div class="desc">${task.description}</div>
        <div class="task-actions">
          <button class="btn-edit">Edit</button>
          ${!task.completed?'<button class="btn-complete">Complete</button>':""}
          <button class="btn-delete">Delete</button>
        </div>
      `;

    
      li.querySelector(".btn-edit")?.addEventListener("click", ()=>{
        taskID.value = task.id;
        taskTitle.value = task.title;
        taskDesc.value = task.description;
        document.getElementById("modal-title").innerText = "Edit Task";
        taskModal.classList.add("show");
      });


      li.querySelector(".btn-complete")?.addEventListener("click", ()=>{
        const t = tasks.find(tt=>tt.id===task.id);
        if(t){ t.completed=true; localStorage.setItem(TASKS_KEY, JSON.stringify(tasks)); renderTasks(); }
      });

      li.querySelector(".btn-delete")?.addEventListener("click", ()=>{
        tasks = tasks.filter(tt=>tt.id!==task.id);
        localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
        renderTasks();
      });

      if(task.completed) completedList.appendChild(li);
      else pendingList.appendChild(li);
    });
  }

  if(localStorage.getItem(LOGGED_KEY)==="true"){ loadDashboard(); }
})();
