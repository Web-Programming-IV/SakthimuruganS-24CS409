
# EXPERIMENT 01

## Title
Introduction to Full Stack Application Development Using React Native, Flask and SQLite.

## Aim
To study and understand the architecture and working of a full-stack application using React Native (Expo) for the frontend, Python Flask for the backend, and SQLite for database management by developing a Local Service Booking System.

## Algorithm

1. Start the application development environment.
2. Install Node.js, Python and the required dependencies.
3. Create the frontend using React Native and Expo.
4. Develop the backend REST API using Python Flask.
5. Configure SQLite as the database.
6. Implement user authentication for Customer, Provider and Admin roles.
7. Connect the frontend application to the Flask backend using API requests.
8. Execute the application and verify the login screen.
9. Test the application functionalities.
10. Stop the application after successful execution.

## Software Required

1. Visual Studio Code
2. Node.js and npm
3. Python 3.11 or later
4. React Native
5. Expo
6. Flask
7. SQLite
8. Web Browser / Android Emulator

## Program

### Step 1: Backend Installation

Open the VS Code terminal and execute:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Step 2: Run the Backend

```powershell
$env:JWT_SECRET_KEY = "my-development-secret-key"
flask --app app run --host 0.0.0.0 --port 5000
```

Backend URL:

```text
http://127.0.0.1:5000
```

### Step 3: Run the Frontend

Open another terminal in the main project folder.

```powershell
npm install
npm run start
```

To run the application in a browser:

```powershell
npm run web
```

To run the application on Android:

```powershell
npm run android
```

### Step 4: Frontend and Backend Connection

The React Native frontend communicates with the Python Flask backend using REST API requests.

Example:

```javascript
const response = await fetch(
  "http://127.0.0.1:5000/api/services"
);

const data = await response.json();
console.log(data);
```

### Step 5: Database

SQLite is used to store:

- User details
- Service details
- Booking details
- Payment records

## Output

The following screenshots are attached after successful execution:

1. Backend Flask server running successfully.
2. Frontend Expo server running successfully.
3. Local Service Booking System login page.
4. Customer registration page.
5. Customer dashboard.
6. Provider dashboard.
7. Admin dashboard.

## Result

Thus, the full-stack application development environment was successfully studied and understood. The Local Service Booking System uses React Native with Expo for the frontend, Python Flask for the backend, and SQLite for database management.

## Date of Submission

DD/MM/YYYY
