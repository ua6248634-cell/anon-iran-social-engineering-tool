# ANON-IRAN — Ethical Security Engineering Platform
## Electron Desktop Application v2.5.0

### Prerequisites
- Node.js 18+ (https://nodejs.org)
- npm 9+
- Windows 10/11 x64 (for .exe build)
- Python 3.x (for node-gyp, may be needed by electron-builder)

---

### Quick Start (Development)

```bash
# 1. Install dependencies
npm install

# 2. Run in development mode
npm start
```

---

### Build Windows .exe

```bash
# Install dependencies first
npm install

# Build NSIS Installer (.exe installer + portable)
npm run build

# Build portable only (single .exe, no install needed)
npm run build-portable

# Output location: ./dist/
```

**Output files in `dist/` folder:**
- `ANON-IRAN Setup 2.5.0.exe` — Full NSIS installer
- `ANON-IRAN-Portable-2.5.0.exe` — Single portable executable

---

### Features
- 16 active security modules
- 224+ indexed security tools
- Native TCP port scanner
- Native DNS resolver (faster than browser)
- Native file save/open dialogs
- System information panel
- Clipboard integration
- Screenshot capture
- Custom frameless window with titlebar controls

---

### Modules
1. Dashboard + System Info
2. IP / DNS Finder (Native)
3. Login Page Finder
4. Shodan Intelligence
5. Vulnerability Scanner (Native TCP)
6. Exploit Lab + Reverse Shell Generator
7. Network Map + CIDR Calculator
8. Threat Intelligence
9. IOC Registry (CSV Export)
10. OSINT Collector
11. Ethics Audit
12. Authorization Manager
13. Report Builder (TXT Export)
14. Tools Arsenal (224 tools)
15. Settings
16. Documentation

---

### Credentials
- Username: `usman`
- Password: `123`

---

### Legal Notice
For authorized use only. PTES / OWASP conduct standard.
