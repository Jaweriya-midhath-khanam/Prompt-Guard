// ==================================
// SENSITIVE-DATA PROMPT GUARD
// Detection and Masking Engine
// ==================================


// GET HTML ELEMENTS

const promptInput = document.getElementById("promptInput");

const charCount = document.getElementById("charCount");

const scanStatus = document.getElementById("scanStatus");

const resultsSection = document.getElementById("resultsSection");

const findingsList = document.getElementById("findingsList");

const resultCount = document.getElementById("resultCount");

const riskBadge = document.getElementById("riskBadge");

const protectedSection = document.getElementById("protectedSection");

const protectedOutput = document.getElementById("protectedOutput");

const maskBtn = document.getElementById("maskBtn");

const clearBtn = document.getElementById("clearBtn");

const resetBtn = document.getElementById("resetBtn");

const copyBtn = document.getElementById("copyBtn");


// STORE DETECTED INFORMATION

let detectedItems = [];


// ==================================
// DETECTION PATTERNS
// ==================================

const patterns = [

    {
        type: "Aadhaar Number",
        regex: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g
    },

    {
        type: "PAN Number",
        regex: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/gi
    },

    {
        type: "Mobile Number",
        regex: /(?<!\d)(?:\+91[\s-]?)?[6-9]\d{9}(?!\d)/g
    },

    {
        type: "Email Address",
        regex: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi
    },

    {
        type: "IFSC Code",
        regex: /\b[A-Z]{4}0[A-Z0-9]{6}\b/gi
    },

    {
        type: "UPI ID",
        regex: /\b[A-Z0-9._-]+@[A-Z]{2,}\b/gi
    }

];


// ==================================
// DETECT SENSITIVE INFORMATION
// ==================================

function scanPrompt() {

    const text = promptInput.value;

    detectedItems = [];

    if (!text.trim()) {

        resultsSection.classList.add("hidden");

        scanStatus.textContent =
            "🛡️ Your prompt is ready to be scanned.";

        return;

    }


    patterns.forEach(pattern => {

        const regex = new RegExp(
            pattern.regex.source,
            pattern.regex.flags
        );

        let match;

        while ((match = regex.exec(text)) !== null) {

            detectedItems.push({

                type: pattern.type,

                value: match[0],

                start: match.index,

                end: match.index + match[0].length

            });

        }

    });


    // REMOVE OVERLAPPING DETECTIONS

    detectedItems.sort((a, b) => {

        return a.start - b.start;

    });

    const filteredItems = [];

    detectedItems.forEach(item => {

        const overlaps = filteredItems.some(existing => {

            return item.start < existing.end &&
                   item.end > existing.start;

        });

        if (!overlaps) {

            filteredItems.push(item);

        }

    });

    detectedItems = filteredItems;


    displayResults();

}


// ==================================
// DISPLAY RESULTS
// ==================================

function displayResults() {

    resultsSection.classList.remove("hidden");

    findingsList.innerHTML = "";

    resultCount.textContent =
        `${detectedItems.length} sensitive items found`;


    if (detectedItems.length === 0) {

        scanStatus.textContent =
            "✓ No supported sensitive patterns detected.";

        riskBadge.textContent = "No Match";

        riskBadge.className = "risk-badge";

        findingsList.innerHTML = `
            <p style="color:#54e6b0; padding:10px;">
                No supported sensitive information was detected.
                This does not guarantee the prompt is safe.
            </p>
        `;

        maskBtn.disabled = true;

        return;

    }


    scanStatus.textContent =
        "⚠️ Sensitive information detected!";


    maskBtn.disabled = false;


    // SIMPLE RISK INDICATOR

    if (detectedItems.length >= 3) {

        riskBadge.textContent = "High Risk";

        riskBadge.className = "risk-badge high";

    }

    else {

        riskBadge.textContent = "Medium Risk";

        riskBadge.className = "risk-badge medium";

    }


    // SHOW EACH DETECTED ITEM

    detectedItems.forEach(item => {

        const div = document.createElement("div");

        div.className = "finding-item";


        const type = document.createElement("span");

        type.textContent = item.type;


        const risk = document.createElement("span");

        risk.textContent = "Detected";


        div.appendChild(type);

        div.appendChild(risk);

        findingsList.appendChild(div);

    });

}


// ==================================
// MASK SENSITIVE INFORMATION
// ==================================

function maskSensitiveData() {

    let text = promptInput.value;

    const counters = {};

    // REPLACE FROM RIGHT TO LEFT

    const reversedItems = [...detectedItems].reverse();

    reversedItems.forEach(item => {

        if (!counters[item.type]) {

            counters[item.type] = 0;

        }

        counters[item.type]++;

        const placeholder =

            `[${item.type.toUpperCase().replaceAll(" ", "_")}_${counters[item.type]}]`;


        text =

            text.substring(0, item.start) +

            placeholder +

            text.substring(item.end);

    });


    protectedOutput.value = text;

    protectedSection.classList.remove("hidden");

    protectedSection.scrollIntoView({

        behavior: "smooth",

        block: "center"

    });

}


// ==================================
// CHARACTER COUNTER
// ==================================

promptInput.addEventListener("input", () => {

    charCount.textContent =

        `${promptInput.value.length} characters`;

    clearTimeout(window.scanTimer);

    window.scanTimer = setTimeout(() => {

        scanPrompt();

    }, 300);

});


// ==================================
// MASK BUTTON
// ==================================

maskBtn.addEventListener("click", () => {

    maskSensitiveData();

});


// ==================================
// CLEAR BUTTON
// ==================================

clearBtn.addEventListener("click", () => {

    promptInput.value = "";

    detectedItems = [];

    charCount.textContent = "0 characters";

    resultsSection.classList.add("hidden");

    protectedSection.classList.add("hidden");

    scanStatus.textContent =
        "🛡️ Your prompt is ready to be scanned.";

});


// ==================================
// RESET BUTTON
// ==================================

resetBtn.addEventListener("click", () => {

    protectedSection.classList.add("hidden");

});


// ==================================
// COPY PROTECTED PROMPT
// ==================================

copyBtn.addEventListener("click", async () => {

    try {

        await navigator.clipboard.writeText(
            protectedOutput.value
        );

        copyBtn.textContent = "Copied Successfully!";

        setTimeout(() => {

            copyBtn.textContent = "Copy Protected Prompt";

        }, 2000);

    }

    catch (error) {

        protectedOutput.select();

        document.execCommand("copy");

        copyBtn.textContent = "Copied!";

    }

});