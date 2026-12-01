# AI Application Monitoring

Full-stack Java 21, Spring Boot, React, Vite, and MySQL monitoring application.

## Prerequisites

- Java 21
- Maven
- Node.js 18 or newer
- MySQL 8
- A Gemini API key for AI log analysis

Create the database:

```sql
CREATE DATABASE ai_monitoring_db;
```

Set the Gemini key in a PowerShell terminal:

```powershell
$env:GEMINI_API_KEY="YOUR_REAL_GEMINI_API_KEY"
```

## Run in VS Code

Use three separate VS Code terminals.

### Terminal 1: MySQL

Start MySQL through MySQL Workbench, XAMPP, or Windows Services. Confirm port `3306` is listening.

### Terminal 2: Backend

```powershell
cd C:\Users\spars\Documents\Ai-Application-Monitoring\AIApplicationMonitoring\backend
```

Set the key in this same backend terminal before the backend command:

```powershell
$env:GEMINI_API_KEY="YOUR_REAL_GEMINI_API_KEY"
mvn spring-boot:run
```

Keep this terminal open. Wait for:

```text
Tomcat started on port 8080
Started AiMonitoringApplication
```

### Terminal 3: Frontend

```powershell
cd C:\Users\spars\Documents\Ai-Application-Monitoring\AIApplicationMonitoring\frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

Keep this terminal open.

### Terminal 4: API checks

Use a fourth terminal only for checks:

```powershell
curl.exe http://127.0.0.1:8080/actuator/health
curl.exe http://127.0.0.1:8080/api/monitoring/metrics
```

## API

| Method | URL | Purpose |
|---|---|---|
| POST | `/api/users/register` | Register |
| POST | `/api/users/login` | Login |
| POST | `/api/users/logout` | Logout |
| GET | `/api/dashboard` | Dashboard statistics |
| GET | `/api/logs/recent` | Recent logs |
| POST | `/api/logs/upload` | Upload TXT, LOG, or CSV logs |
| POST | `/api/logs` | Create one log |
| GET | `/api/incidents/recent` | Recent incidents |
| GET | `/api/incidents/summary` | Incident summary |
| PUT | `/api/incidents/{id}` | Update or resolve incident |
| DELETE | `/api/incidents/{id}` | Delete incident |
| GET | `/api/monitoring/metrics` | Live CPU and RAM metrics |
| GET | `/actuator/health` | Backend and database health |
| POST | `/api/documents/extract` | Extract PDF, DOCX, or TXT text |
| POST | `/api/ai/analyze` | Analyze logs with Gemini |

Log upload accepts up to 10 MB and imports up to 1,000 lines.
