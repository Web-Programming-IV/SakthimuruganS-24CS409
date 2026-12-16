# EXPERIMENT 04

## Title
User Authentication with JSON Web Token (JWT).

## Aim
To implement secure user authentication using JSON Web Token (JWT) in the Local Service Booking System. The system allows Customers, Service Providers and Administrators to register and log in securely using email and password. JWT is used to authenticate users and authorize access to protected API endpoints.

## Algorithm

1. Start the Visual Studio Code environment.
2. Open the Local Service Booking System project.
3. Navigate to the backend folder.
4. Install Flask and Flask-JWT-Extended packages.
5. Initialize the Flask application and configure the JWT secret key.
6. Create the user registration API.
7. Store user passwords securely using password hashing.
8. Create the user login API.
9. Verify the email and password entered by the user.
10. Generate a JWT access token after successful authentication.
11. Send the token to the frontend application.
12. Store the authentication token securely.
13. Include the JWT token in the Authorization header when accessing protected APIs.
14. Validate the token before allowing access to protected resources.
15. Display the authentication result.

## Software Required

1. Visual Studio Code
2. Python
3. Flask
4. Flask-JWT-Extended
5. Flask-SQLAlchemy
6. SQLite Database
7. React Native with Expo
8. Node.js and npm
9. Postman / Web Browser

## Program

### Step 1: Import Required Libraries

```python
from flask import Flask, jsonify, request
from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    get_jwt_identity,
    jwt_required
)
from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)
```

### Step 2: Configure JWT

```python
app = Flask(__name__)

app.config["JWT_SECRET_KEY"] = "my-development-secret-key"
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = 60 * 60 * 24

jwt = JWTManager(app)
```

### Step 3: User Registration API

```python
@app.post("/api/auth/register")
def register():

    data = request.get_json()

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not name or not email or len(password) < 8:
        return jsonify({
            "error": "Invalid registration details"
        }), 400

    user = User(
        name=name,
        email=email,
        password_hash=generate_password_hash(password),
        role="customer"
    )

    db.session.add(user)
    db.session.commit()

    token = create_access_token(
        identity=str(user.id)
    )

    return jsonify({
        "message": "Registration successful",
        "token": token,
        "user": user.public()
    }), 201
```

### Step 4: User Login API

```python
@app.post("/api/auth/login")
def login():

    data = request.get_json()

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    user = User.query.filter_by(
        email=email
    ).first()

    if not user or not check_password_hash(
        user.password_hash, password
    ):
        return jsonify({
            "error": "Invalid email or password"
        }), 401

    token = create_access_token(
        identity=str(user.id)
    )

    return jsonify({
        "message": "Login successful",
        "token": token,
        "user": user.public()
    }), 200
```

### Step 5: Protect API Using JWT

```python
@app.get("/api/me")
@jwt_required()
def me():

    user_id = get_jwt_identity()

    user = db.session.get(User, int(user_id))

    if not user or not user.is_active:
        return jsonify({
            "error": "Account is unavailable"
        }), 401

    return jsonify({
        "user": user.public()
    }), 200
```

### Step 6: Frontend Token Storage

The project uses Expo SecureStore for mobile token storage and localStorage for web.

```typescript
export async function saveToken(
  token: string
): Promise<void> {

  if (Platform.OS === "web") {
    localStorage.setItem(
      "service-booking-token",
      token
    );
    return;
  }

  await SecureStore.setItemAsync(
    "service-booking-token",
    token
  );
}
```

### Step 7: Run the Backend

Open the VS Code terminal and execute:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
$env:JWT_SECRET_KEY = "my-development-secret-key"
flask --app app run --host 127.0.0.1 --port 5000
```

### Step 8: Test Authentication

**Registration API:**

```text
POST http://127.0.0.1:5000/api/auth/register
```

Request body:

```json
{
  "name": "Test User",
  "email": "testuser@example.com",
  "password": "Test12345",
  "role": "customer"
}
```

**Login API:**

```text
POST http://127.0.0.1:5000/api/auth/login
```

Request body:

```json
{
  "email": "testuser@example.com",
  "password": "Test12345"
}
```

**Protected API:**

```text
GET http://127.0.0.1:5000/api/me
```

Add the following Authorization header using the token returned by login:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Output

The following screenshots should be attached after successful execution:

1. User registration with successful response.
2. User login with successful response.
3. JWT access token generated successfully.
4. Protected API accessed using a valid JWT token.
5. Error response when invalid login credentials are entered.
6. Local Service Booking System dashboard after successful login.

## Result

Thus, user authentication using JSON Web Token (JWT) was implemented and studied in the Local Service Booking System. Users can register and log in securely, and JWT access tokens are generated for authentication. Protected API endpoints verify the token before granting access to authorized users.

## Date of Submission

DD/MM/YYYY
