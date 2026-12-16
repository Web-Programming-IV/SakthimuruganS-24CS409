
# EXPERIMENT 02

## Title
Building REST APIs Using Python Flask and SQLite for Local Service Booking System.

## Aim
To develop and understand RESTful APIs using Python Flask and SQLite for performing CRUD (Create, Read, Update and Delete) operations in a Local Service Booking System.

## Algorithm

1. Start the Visual Studio Code environment.
2. Open the Local Service Booking System project.
3. Navigate to the backend directory.
4. Install the required Flask dependencies.
5. Initialize the Flask application.
6. Configure SQLite as the database using Flask-SQLAlchemy.
7. Create REST API endpoints for users, services, bookings and payments.
8. Implement authentication using JWT.
9. Connect the React Native frontend with the Flask backend.
10. Run the Flask server.
11. Test the REST API endpoints.
12. Display the API responses in JSON format.

## Software Required

1. Visual Studio Code
2. Python
3. Flask
4. Flask-SQLAlchemy
5. SQLite
6. React Native (Expo)
7. Node.js and npm
8. Postman / Web Browser

## Program

### Step 1: Install Required Packages

```bash
pip install Flask Flask-Cors Flask-JWT-Extended Flask-SQLAlchemy
```

### Step 2: Import Required Libraries

```python
from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_jwt_extended import JWTManager
```

### Step 3: Initialize Flask Application

```python
app = Flask(__name__)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///service_booking.db"
app.config["JWT_SECRET_KEY"] = "my-development-secret-key"

db = SQLAlchemy(app)

CORS(app)
jwt = JWTManager(app)
```

### Step 4: Run the Backend Server

```bash
flask --app app run --host 127.0.0.1 --port 5000
```

### Step 5: Test the REST API

Open the browser and enter:

```text
http://127.0.0.1:5000/api/services
```

The API returns service information in JSON format when the endpoint is available.

## Output

The following screenshots should be attached:

1. Flask server running successfully.
2. REST API endpoint executed successfully.
3. JSON response displaying service details.
4. SQLite database containing application records.
5. React Native application communicating with the backend.

## Result

Thus, REST API development using Python Flask and SQLite was studied and implemented for the Local Service Booking System. The APIs enable communication between the frontend and backend and support user management, service management, booking management and payment records.

## Date of Submission

16/12/2026
