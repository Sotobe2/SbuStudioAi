async function generateProject() {

    const prompt = document.getElementById("prompt").value;

    const response = await fetch("http://127.0.0.1:5000/generate", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            prompt: prompt
        })

    });

    const result = await response.json();

    document.getElementById("output").innerHTML =
        "✅ Project Created: " + result.project;
}