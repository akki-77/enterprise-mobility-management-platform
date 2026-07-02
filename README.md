## 📦 Core Modules

### 📊 1. Admin Dashboard
*   **Compliance Statistics:** Interactive analytics charts showing compliant devices vs policy violations.
*   **OS Distribution:** Platform breakdown stats (Android vs ChromeOS).
*   **Real-time Audit Ticker:** Live log notifications for device enrollment, remote command successes, and compliance check failures.

### 📱 2. Device Inventory
*   **Comprehensive Telemetry:** Detailed details page displaying battery statuses, network links, lat/lng coordinates, and applied policy maps.
*   **Remote Executive Commands:** Send remote triggers to lock device screens, restart systems, or trigger a full factory wipe.

### 📜 3. Policy Configurations
*   **Dynamic Rules Builder:** Create, update, or delete security profiles:
    *   *System Security:* Minimum passcode length rules, camera hardware access blocks.
    *   *App Management:* Whitelisting allowed application package identifiers, and blacklisting prohibited ones.
    *   *Custom Branding:* Corporate wallpaper URLs and customized lock-screen message injection.

### 🏢 4. Group & User Directory
*   **Organizational Units (OUs):** Hierarchical mapping of policies to specific departments (e.g. Sales, Engineering).

---

## ⚙️ Quick Start Installation

### Prerequisites
*   Java 17+
*   Maven (or use provided wrapper)
*   Node.js (v18+) & npm (v9+) (For frontend only)

### 1. Backend Setup
```bash
# Navigate to backend
cd backend

# Start development server using Maven wrapper
./mvnw spring-boot:run
```
The server will boot on `http://localhost:8080`.

### 2. Frontend Setup
```bash
# Navigate to frontend
cd ../frontend

# Install dependencies
npm install

# Start Vite server
npm run dev
```
Open `http://localhost:5173` to explore the admin dashboard.
