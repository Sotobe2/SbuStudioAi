async function generateProject() {

    const prompt = document.getElementById("prompt").value;

    if (!prompt.trim()) {
        document.getElementById("output").innerHTML = "Please describe your project first.";
        return;
    }

    try {
        const response = await fetch("http://127.0.0.1:5000/api/generate", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                prompt: prompt
            })

        });

        if (!response.ok) {
            throw new Error("Generation request failed");
        }

        const result = await response.json();

        document.getElementById("output").innerHTML =
            "✅ Project Created: " + result.project;
    } catch (error) {
        document.getElementById("output").innerHTML =
            "Could not connect to SBU Studio AI backend. Start the Flask server with: python app.py";
    }
}