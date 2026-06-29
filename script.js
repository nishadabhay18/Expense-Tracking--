// SWITCH FORMS
const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");

document.querySelector("#showRegister").onclick = () => {
    loginForm.classList.remove("active");
    registerForm.classList.add("active");
};

document.querySelector("#showLogin").onclick = () => {
    registerForm.classList.remove("active");
    loginForm.classList.add("active");
};

// REGISTER LOGIC
registerForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const usernameInp = document.querySelector("#regUsername")
    const passwordInp = document.querySelector("#regPassword")

    const username=usernameInp.value.trim()
    const password=passwordInp.value.trim()

    if (!username || !password) {
        alert("All fields required");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.find(u => u.username === username)) {
        alert("User already exists");
        usernameInp.value=""
        passwordInp.value=""
        return;
    }

    users.push({ username, password });
    localStorage.setItem("users", JSON.stringify(users));

    alert("Registered Successfully");

    registerForm.classList.remove("active");
    loginForm.classList.add("active");
});

// LOGIN LOGIC
loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const usernameInp = document.querySelector("#loginUsername")
    const passwordInp = document.querySelector("#loginPassword")

    const username=usernameInp.value.trim()
    const password=passwordInp.value.trim()

    if (!username || !password) {
        alert("All fields required");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        localStorage.setItem("isLoggedIn", "true");
        window.location.href="dashboard.html"
    } else {
        alert("Invalid credentials");
        usernameInp.value=""
        passwordInp.value=""
    }
});