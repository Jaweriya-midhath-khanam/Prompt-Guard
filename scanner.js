const promptInput = document.getElementById("promptInput");
const protectedPrompt = document.getElementById("protectedPrompt");

const scanBtn = document.getElementById("scanBtn");
const maskBtn = document.getElementById("maskBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");

const resultsList = document.getElementById("resultsList");
const statusBox = document.getElementById("status");

let detectedItems = [];

// Detection patterns
const patterns = [
    {
        name: "Email Address",
        regex: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi
    },
    {
        name: "Indian Mobile Number",
        regex: /(?<!\d)(?:\+91[\s-]?)?[6-9]\d{9}(?!\d)/g
    },
    {
        name: "PAN Format",
        regex: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/gi
    },
    {
        name: "Aadhaar-format Number",
        regex: /(?<!\d)\d{4}[\s-]?\d{4}[\s-]?\d{4}(?!\d)/g
    },
    {
        name: "IFSC Code",
        regex: /\b[A-Z]{4}0[A-Z0-9]{6}\b/gi
    },
    {
        name: "UPI ID",
        regex: /\b[A-Z0-9._-]+@[A-Z]{2,}\b/gi
    }
];

// Scan prompt
function scanPrompt() {

    const text = promptInput.value;

    detectedItems = [];

    if (!text.trim()) {
        statusBox.textContent = "Please enter a prompt before scanning.";
        statusBox.className = "status-box warning";
        resultsList.innerHTML = "";
        protectedPrompt.value = "";
        return;
    }

    patterns.forEach(pattern => {

        const matches = [...text.matchAll(pattern.regex)];

        matches.forEach(match => {

            detectedItems.push({
                name: pattern.name,
                value: match[0],
                index: match.index,
                length: match[0].length
            });

        });

    });

    // Remove duplicate detections at the same text position
    const uniqueItems = [];

    detectedItems.forEach(item => {

        const duplicate = uniqueItems.some(existing =>
            existing.index === item.index &&
            existing.length === item.length
        );

        if (!duplicate) {
            uniqueItems.push(item);
        }

    });

    detectedItems = uniqueItems.sort((a, b) => a.index - b.index);

    displayResults();
}

// Display results
function displayResults() {

    resultsList.innerHTML = "";

    if (detectedItems.length === 0) {

        resultsList.innerHTML =
            "<p class='small-note'>No supported sensitive patterns detected. This does not guarantee that the prompt is safe.</p>";

        statusBox.textContent =
            "No supported patterns detected. Please review your prompt manually.";

        statusBox.className = "status-box safe";

        return;
    }

    detectedItems.forEach((item, index) => {

        const div = document.createElement("div");

        div.className = "result-item";

        const label = document.createElement("strong");
        label.textContent = item.name;

        const value = document.createElement("span");
        value.textContent = maskValue(item.value);

        div.appendChild(label);
        div.appendChild(value);

        resultsList.appendChild(div);

    });

    statusBox.textContent =
        detectedItems.length + " possible sensitive item(s) detected. Review before sharing.";

    statusBox.className = "status-box danger";
}

// Partially hide a detected value in the results
function maskValue(value) {

    if (value.length <= 4) {
        return "****";
    }

    return value.substring(0, 2) +
        "*".repeat(Math.min(value.length - 4, 8)) +
        value.substring(value.length - 2);
}

// Mask all detected values
function maskAll() {

    const originalText = promptInput.value;

    if (!originalText.trim()) {
        statusBox.textContent = "Enter a prompt first.";
        statusBox.className = "status-box warning";
        return;
    }

    scanPrompt();

    let maskedText = originalText;

    // Replace from the end so earlier character positions stay valid
    [...detectedItems].reverse().forEach((item, index) => {

        const placeholder = `[SENSITIVE_DATA_${index + 1}]`;

        maskedText =
            maskedText.substring(0, item.index) +
            placeholder +
            maskedText.substring(item.index + item.length);

    });

    protectedPrompt.value = maskedText;

    statusBox.textContent =
        detectedItems.length +
        " detected item(s) replaced with placeholders. Review the result.";

    statusBox.className = "status-box warning";
}

// Clear everything
function clearScanner() {

    promptInput.value = "";
    protectedPrompt.value = "";
    resultsList.innerHTML = "<p class='small-note'>No scan performed yet.</p>";

    detectedItems = [];

    statusBox.textContent = "Ready to scan. Enter a prompt to begin.";
    statusBox.className = "status-box";
}

// Copy protected prompt
async function copyProtectedPrompt() {

    if (!protectedPrompt.value.trim()) {
        statusBox.textContent = "No protected prompt available to copy.";
        statusBox.className = "status-box warning";
        return;
    }

    try {
        await navigator.clipboard.writeText(protectedPrompt.value);

        statusBox.textContent = "Protected prompt copied successfully.";
        statusBox.className = "status-box safe";

    } catch (error) {

        statusBox.textContent =
            "Copy was blocked by the browser. Please select and copy the text manually.";

        statusBox.className = "status-box warning";
    }
}

// Button events
scanBtn.addEventListener("click", scanPrompt);
maskBtn.addEventListener("click", maskAll);
clearBtn.addEventListener("click", clearScanner);
copyBtn.addEventListener("click", copyProtectedPrompt);