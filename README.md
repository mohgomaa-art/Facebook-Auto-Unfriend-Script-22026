<div align="center">

<img src="https://img.shields.io/badge/Facebook-Auto_Unfriend_Script-1877F2?style=for-the-badge&logo=facebook&logoColor=white" alt="FB Auto Unfriend Script"/>

<br/>
<br/>

![Tampermonkey](https://img.shields.io/badge/Tampermonkey-Compatible-00485B?style=flat-square&logo=tampermonkey&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-All_Rights_Reserved-red?style=flat-square)
![Status](https://img.shields.io/badge/Status-Active-brightgreen?style=flat-square)
![Platform](https://img.shields.io/badge/Platform-Chrome_%7C_Edge_%7C_Firefox-4285F4?style=flat-square&logo=googlechrome&logoColor=white)

<br/>

> **A smart, safe, and automated Tampermonkey script to mass-unfriend users from your Facebook Friends page.**

<br/>

© Copyright **Mohamed Gomaa** · All Rights Reserved

</div>

---

##  Features

| Feature | Description |
|---|---|
|  **Smart Detection** | Automatically finds **"Friends"** or **"More Options"** (⋯) buttons, regardless of Facebook's UI language — supports **English**, **Arabic**, and **French** variants |
|  **Anti-Ban Engine** | Randomized min/max delays between every action, plus **batch pause** after N removals to mimic human behavior |
|  **Live Stats Panel** | Real-time **removed count**, **session timer**, and **rate (removals/min)** with animated counter |
|  **Advanced Controls** | Configurable batch size, batch pause duration, and session limit — all from the GUI |
|  **Draggable GUI** | Floating panel can be repositioned anywhere on screen — mouse and touch supported |
|  **Auto-Scroll** | Automatically scrolls down to load more friends once the current viewport is processed |

---

## 🖼️ Screenshots

### Ready State
> GUI on load — all controls available before starting.

<div align="center">
  <img src="screenshots/Screenshot_2026-03-03_052537.jpg" width="260" alt="GUI - Ready state"/>
</div>

---

### Running — Script Active on Facebook
> Panel shown live on the Facebook friends page while the script is running.

<div align="center">
  <img src="screenshots/Screenshot_2026-03-03_052348.jpg" width="600" alt="Script running on Facebook"/>
</div>

---

### Anti-Ban Cooldown in Progress
> The status bar shows a live countdown during the randomized delay between actions.

<div align="center">
  <img src="screenshots/Screenshot_2026-03-03_052702.jpg" width="260" alt="Anti-ban cooldown active"/>
</div>

---

### Advanced Settings Panel (Expanded)
> Batch control and session limit settings revealed by clicking "Advanced settings".

<div align="center">
  <img src="screenshots/Screenshot_2026-03-03_052608.jpg" width="260" alt="Advanced settings expanded"/>
</div>

---

### Console View — Tampermonkey Injection
> The script loaded correctly via Tampermonkey. The code visible in DevTools confirms the script is running as a userscript — **not** pasted into the console.

<div align="center">
  <img src="screenshots/Screenshot_2026-03-03_052620.jpg" width="700" alt="DevTools console showing script injection"/>
</div>

---

### ⚠️ Facebook Self-XSS Warning — Expected & Normal
> Facebook shows this warning when DevTools is open. This is a **browser security feature** and does **not** affect the script. The script runs via Tampermonkey, not the console.

<div align="center">
  <img src="screenshots/Screenshot_2026-03-03_052423.jpg" width="360" alt="Facebook Stop self-XSS warning"/>
</div>

> [!NOTE]
> The **"Stop!"** message is displayed by Facebook to warn against social engineering scams that trick users into pasting malicious code into the console. Since this script is installed via **Tampermonkey**, it is injected safely and automatically — you never need to paste anything into the console.

---

## 🚀 Installation

> **Prerequisites:** A userscript manager browser extension is required.

**Step 1 —** Install [Tampermonkey](https://www.tampermonkey.net/) for your browser:

[![Chrome](https://img.shields.io/badge/Chrome-Tampermonkey-4285F4?style=flat-square&logo=googlechrome&logoColor=white)](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
[![Firefox](https://img.shields.io/badge/Firefox-Tampermonkey-FF7139?style=flat-square&logo=firefox&logoColor=white)](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/)
[![Edge](https://img.shields.io/badge/Edge-Tampermonkey-0078D7?style=flat-square&logo=microsoftedge&logoColor=white)](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd)

**Step 2 —** Click the Tampermonkey icon → **"Create a new script..."**

**Step 3 —** Copy the entire content of `fb_unfriend.js` from this repository

**Step 4 —** Paste it into the Tampermonkey editor, replacing any default code

**Step 5 —** Save with `Ctrl + S` (Windows/Linux) or `Cmd + S` (Mac)

---

## 📖 How to Use

```
Navigate to → https://www.facebook.com/me/friends
```

1. **Open** your Facebook Friends page at the URL above
2. A floating **dark panel** labeled `Auto Unfriend` will appear at the bottom-right
3. *(Optional)* Adjust **Min / Max delay**, **batch size**, and **session limit** in the GUI
4. **Click `▶ Start Unfriending`** — the script will automatically:
   - Scroll through your friends list
   - Open the options menu for each friend
   - Select **"Unfriend"** and confirm the action
   - Pause between actions using your configured anti-ban delays
5. The button turns **🟢 green** and displays `Pause` while running
6. Click **`Pause`** at any time to stop — click again to resume

---

## ⚠️ Disclaimer

> [!WARNING]
> **Use at your own risk.** This script is provided for **educational purposes and personal use only.**

Running automated scripts on Facebook **violates their [Terms of Service](https://www.facebook.com/terms)**. While this script implements human-like delays, mass-unfriending large numbers of accounts in a single session may still trigger Facebook's anti-bot algorithms, resulting in **temporary action blocks**.

> [!TIP]
> **Recommended:** Use the built-in **batch pause** feature and keep sessions under 50 removals to minimize the risk of triggering automated restrictions.

---

## 📄 License & Copyright

<div align="center">

Developed with ❤️ by **[Mohamed Gomaa](https://github.com/mohgomaa-art/)**

**© All Rights Reserved**

*Unauthorized copying, modification, or distribution of this script is strictly prohibited.*

</div>
