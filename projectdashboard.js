const newProjectButton = document.getElementById("newProject");
const generateButton = document.getElementById("generateAI");
const projectTree = document.getElementById("projectTree");
const codeEditor = document.getElementById("codeEditor");
const livePreview = document.getElementById("livePreview");
const promptInput = document.getElementById("prompt");
const editorTabs = document.getElementById("editorTabs");

const API_BASE = "http://127.0.0.1:5000/api";

let openTabs = [];

let modifiedFiles = [];

let currentFile = "index.html";

let currentProjectSlug = "";

let currentProjectDisplayName = "";

let projectFiles = {
    "index.html": "",
    "style.css": "",
    "script.js": ""
};

function slugifyProjectName(name) {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s_-]/g, "")
        .replace(/[\s-]+/g, "_") || "new_project";
}

function renderProjectTree(displayName) {
    projectTree.innerHTML = `
        <li>📁 ${displayName}</li>

        <li class="project-file" data-file="index.html">
            📄 index.html
        </li>

        <li>📁 css</li>

        <li class="project-file" data-file="style.css">
            📄 style.css
        </li>

        <li>📁 js</li>

        <li class="project-file" data-file="script.js">
            📄 script.js
        </li>
    `;

    addFileEvents();
}

function loadProjectIntoEditor(displayName, slug, files) {
    currentProjectDisplayName = displayName;
    currentProjectSlug = slug;
    projectFiles = {
        "index.html": files["index.html"] || "",
        "style.css": files["style.css"] || "",
        "script.js": files["script.js"] || ""
    };

    openTabs = [];
    modifiedFiles = [];
    renderProjectTree(displayName);
    openFile("index.html");
    updatePreview();
}

function createNewProject() {

    const projectName = window.prompt("Enter project name:");

    if (!projectName) {
        return;
    }

    currentProjectDisplayName = projectName;
    currentProjectSlug = slugifyProjectName(projectName);

    projectFiles["index.html"] = `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <title>${projectName}</title>
    <link rel="stylesheet" href="style.css">
</head>

<body>

    <h1>${projectName}</h1>

    <p>Created with SBU Studio AI</p>

    <button onclick="welcomeUser()">Click Me</button>

    <script src="script.js"><\/script>

</body>

</html>`;

    projectFiles["style.css"] = `body {
    margin: 0;
    padding: 40px;
    font-family: Arial, sans-serif;
    background: #f4f6fb;
}

h1 {
    color: #2563eb;
}

button {
    padding: 12px 20px;
    background: #2563eb;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
}`;

    projectFiles["script.js"] = `function welcomeUser() {
    alert("Welcome to ${projectName}!");
}`;

    openTabs = [];
    modifiedFiles = [];
    renderProjectTree(projectName);
    openFile("index.html");
    updatePreview();
}

function addFileEvents() {

    const files = document.querySelectorAll(".project-file");

    files.forEach(function (file) {

        file.addEventListener("click", function () {

            saveCurrentFile();

            openFile(file.dataset.file);

        });

    });
}

function openFile(fileName) {

    currentFile = fileName;

    if (!openTabs.includes(fileName)) {
        openTabs.push(fileName);
    }

    codeEditor.value = projectFiles[fileName];

    renderTabs();
}


function renderTabs() {

    editorTabs.innerHTML = "";

    openTabs.forEach(function (fileName) {

        const tab = document.createElement("div");

        tab.className = "editor-tab";

        if (fileName === currentFile) {
            tab.classList.add("active");
        }

        const fileLabel = document.createElement("span");

        fileLabel.textContent = fileName;

        fileLabel.addEventListener("click", function () {

            saveCurrentFile();

            openFile(fileName);

        });


        const closeButton = document.createElement("span");

        closeButton.textContent = "×";

        closeButton.className = "tab-close";

        closeButton.addEventListener("click", function (event) {

            event.stopPropagation();

            closeTab(fileName);

        });


        tab.appendChild(fileLabel);

        tab.appendChild(closeButton);

        editorTabs.appendChild(tab);

    });

}


function closeTab(fileName) {

    saveCurrentFile();

    const tabIndex = openTabs.indexOf(fileName);

    openTabs = openTabs.filter(function (file) {

        return file !== fileName;

    });


    if (currentFile === fileName) {

        if (openTabs.length > 0) {

            const nextIndex = Math.min(
                tabIndex,
                openTabs.length - 1
            );

            openFile(openTabs[nextIndex]);

        } else {

            currentFile = null;

            codeEditor.value = "";

            renderTabs();

        }

    } else {

        renderTabs();

    }

}


function saveCurrentFile() {

    if (!currentFile) {
        return;
    }

    projectFiles[currentFile] = codeEditor.value;
}

function updatePreview() {

    saveCurrentFile();

    let previewCode = projectFiles["index.html"];

    previewCode = previewCode.replace(
        /<link[^>]*href=["']css\/style\.css["'][^>]*>/i,
        `<style>${projectFiles["style.css"]}</style>`
    );

    previewCode = previewCode.replace(
        /<link[^>]*href=["']style\.css["'][^>]*>/i,
        `<style>${projectFiles["style.css"]}</style>`
    );

    previewCode = previewCode.replace(
        /<script[^>]*src=["']js\/script\.js["'][^>]*><\/script>/i,
        `<script>${projectFiles["script.js"]}<\/script>`
    );

    previewCode = previewCode.replace(
        /<script[^>]*src=["']script\.js["'][^>]*><\/script>/i,
        `<script>${projectFiles["script.js"]}<\/script>`
    );

    livePreview.srcdoc = previewCode;
}

async function generateFromBackend() {

    const userPrompt = promptInput.value.trim()
        || window.prompt("Describe your project:");

    if (!userPrompt) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/generate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                prompt: userPrompt
            })
        });

        if (!response.ok) {
            throw new Error("Generation request failed");
        }

        const result = await response.json();

        if (result.status !== "success") {
            alert(result.message || "SBU Studio AI could not generate the project.");
            return;
        }

        loadProjectIntoEditor(
            result.display_name || result.project,
            result.project,
            result.files
        );

        promptInput.value = "";
    } catch (error) {
        alert("Could not connect to SBU Studio AI backend. Start the Flask server with: python app.py");
    }
}

async function sendPrompt() {

    const userPrompt = promptInput.value.trim();

    if (!userPrompt) {
        return;
    }

    if (!currentProjectSlug) {
        alert("Create or generate a project first.");
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/edit`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                project_name: currentProjectSlug,
                prompt: userPrompt
            })
        });

        if (!response.ok) {
            throw new Error("Edit request failed");
        }

        const result = await response.json();

        if (result.success !== true) {
            alert(result.message || "SBU Studio AI could not edit the project.");
            return;
        }

        projectFiles["index.html"] = result.files["index.html"];
        projectFiles["style.css"] = result.files["style.css"];
        projectFiles["script.js"] = result.files["script.js"];

        codeEditor.value = projectFiles[currentFile];

        updatePreview();

        promptInput.value = "";
    } catch (error) {
        alert("Could not connect to SBU Studio AI backend. Start the Flask server with: python app.py");
    }
}

newProjectButton.addEventListener(
    "click",
    createNewProject
);

generateButton.addEventListener(
    "click",
    generateFromBackend
);

codeEditor.addEventListener("input", function () {

    if (
        currentFile &&
        !modifiedFiles.includes(currentFile)
    ) {
        modifiedFiles.push(currentFile);
    }

    saveCurrentFile();

    renderTabs();

    updatePreview();

});
