import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, doc, deleteDoc } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";
import { firebaseConfig } from './firebase-config.js';

// --- Configuration & Initialization ---

// Check if pdfjsLib is available
if (!window.pdfjsLib) {
    console.error("pdf.js library is not loaded. Please check the script tag in your HTML.");
} else {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
}
const pdfjsLib = window.pdfjsLib;

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- DOM Element References ---
const startButton = document.getElementById('start-button');
const unlockButton = document.getElementById('unlock-button');
const timerInput = document.getElementById('timer-minutes');
const lockScreen = document.getElementById('lock-screen');
const appContainer = document.getElementById('app');
const readonlySection = document.getElementById('readonly-section');
const timerDisplay = document.getElementById('timer-display');
const pdfUploadInput = document.getElementById('pdf-upload');
const contentTextArea = document.getElementById('content-text');
const readonlyContentTextArea = document.getElementById('readonly-content');
const clearButton = document.getElementById('clear-button');
const wordCountDisplay = document.getElementById('word-count-display');
const footer = document.getElementById('main-footer');
const saveButton = document.getElementById('save-button');
const savedTextsList = document.getElementById('saved-texts-list');
const reloadButton = document.getElementById('reload-button');

// --- State Variables ---
let timer = null;
let countdownInterval = null;

// --- Core Functions ---

function showLockScreen() {
    if (timer) clearTimeout(timer);
    if (countdownInterval) clearInterval(countdownInterval);
    readonlySection.style.display = 'none'; // Oculta la vista de solo lectura
    lockScreen.style.display = 'flex';      // Muestra la pantalla de bloqueo
}

function showReadonlyScreen() {
    appContainer.style.display = 'none';
    footer.style.display = 'none';
    readonlyContentTextArea.value = contentTextArea.value;
    readonlySection.style.display = 'flex';
}

function hideAllScreens() {
    lockScreen.style.display = 'none';
    readonlySection.style.display = 'none';
    appContainer.style.display = 'block';
    footer.style.display = 'block';
    startButton.textContent = 'Iniciar Temporizador y Bloquear';
    startButton.disabled = false;
}

function updateWordCount(text) {
    const words = text.trim().split(/\s+/).filter(word => word.length > 0);
    wordCountDisplay.textContent = words.length;
}

async function extractTextFromPDF(file) {
    contentTextArea.value = "Extrayendo texto del PDF...";
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            
            // More intelligent text joining
            let lastX = 0;
            let textLine = '';
            for (const item of textContent.items) {
                if (lastX > 0 && item.transform[4] - lastX > 5) { // 5 is a threshold, adjust as needed
                    textLine += ' ';
                }
                textLine += item.str;
                lastX = item.transform[4];
            }
            fullText += textLine + '\n';
        }
        
        contentTextArea.value = fullText.trim();
        updateWordCount(contentTextArea.value);
    } catch (error) {
        console.error('Error extracting text from PDF:', error);
        contentTextArea.value = `Error al extraer texto del PDF.`;
        updateWordCount('');
    }
}

// --- Firestore Functions ---

async function saveText() {
    const textToSave = contentTextArea.value.trim();
    if (textToSave) {
        try {
            await addDoc(collection(db, 'texts'), {
                content: textToSave,
                createdAt: new Date()
            });
            loadSavedTexts();
        } catch (e) {
            console.error('Error adding document: ', e);
        }
    }
}

async function loadSavedTexts() {
    savedTextsList.innerHTML = '';
    try {
        const querySnapshot = await getDocs(collection(db, 'texts'));
        querySnapshot.forEach((docu) => {
            const textData = docu.data();
            const listItem = document.createElement('li');
            listItem.className = 'flex items-center justify-between bg-gray-200 dark:bg-gray-700 p-2 rounded-lg';

            const textSpan = document.createElement('span');
            textSpan.textContent = textData.content.substring(0, 50) + (textData.content.length > 50 ? '...' : '');
            textSpan.className = 'cursor-pointer hover:underline';
            textSpan.onclick = () => {
                contentTextArea.value = textData.content;
                updateWordCount(textData.content);
            };

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Eliminar';
            deleteBtn.className = 'bg-red-500 text-white px-2 py-1 rounded-md hover:bg-red-600';
            deleteBtn.onclick = async () => {
                try {
                    await deleteDoc(doc(db, 'texts', docu.id));
                    loadSavedTexts();
                } catch (e) {
                    console.error('Error deleting document: ', e);
                }
            };

            listItem.appendChild(textSpan);
            listItem.appendChild(deleteBtn);
            savedTextsList.appendChild(listItem);
        });
    } catch (e) {
        console.error('Error loading documents: ', e);
    }
}

// --- Event Listeners ---

startButton.addEventListener('click', () => {
    showReadonlyScreen();
    const minutes = parseInt(timerInput.value, 10);
    if (minutes > 0) {
        const endTime = Date.now() + minutes * 60 * 1000;

        countdownInterval = setInterval(() => {
            const remaining = endTime - Date.now();
            if (remaining <= 0) {
                clearInterval(countdownInterval);
                timerDisplay.textContent = '0:00';
                showLockScreen();
            } else {
                const mins = Math.floor(remaining / 60000);
                const secs = Math.floor((remaining % 60000) / 1000);
                timerDisplay.textContent = `${mins}:${String(secs).padStart(2, '0')}`;
            }
        }, 1000);

        startButton.textContent = 'Temporizador iniciado';
        startButton.disabled = true;
    }
});

unlockButton.addEventListener('click', hideAllScreens);

pdfUploadInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
        extractTextFromPDF(file);
    }
});

contentTextArea.addEventListener('input', () => updateWordCount(contentTextArea.value));
clearButton.addEventListener('click', () => {
    contentTextArea.value = '';
    updateWordCount('');
});

saveButton.addEventListener('click', saveText);
reloadButton.addEventListener('click', loadSavedTexts);

// Initial Load
document.addEventListener('DOMContentLoaded', loadSavedTexts);
