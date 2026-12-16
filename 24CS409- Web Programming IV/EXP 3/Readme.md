
# EXPERIMENT 03

## Title
Building the Frontend with React for Local Service Booking System.

## Aim
To design and develop an interactive and user-friendly frontend for the Local Service Booking System using React Native with Expo. The application provides separate interfaces for Customers, Service Providers and Administrators and communicates with the Flask backend through REST APIs.

## Algorithm

1. Start Visual Studio Code.
2. Open the Local Service Booking System project folder.
3. Install the required Node.js dependencies using npm.
4. Create the frontend application using React Native and Expo.
5. Design the login and registration screens.
6. Develop separate dashboards for Customer, Provider and Admin.
7. Create service listing and searching interfaces.
8. Implement booking management and payment screens.
9. Create profile and user management interfaces.
10. Connect the frontend with the Flask backend using REST API requests.
11. Execute the application using the Expo development server.
12. Verify the frontend screens and application functionality.

## Software Required

1. Visual Studio Code
2. Node.js
3. npm (Node Package Manager)
4. React
5. React Native
6. Expo
7. TypeScript
8. Python Flask Backend
9. SQLite Database
10. Web Browser / Android Emulator

## Program

### Step 1: Install Dependencies

Open the terminal in the main project folder and execute:

```bash
npm install
```

### Step 2: Frontend Application (App.tsx)

The following code represents the main frontend structure used in the project.

```tsx
import React from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView
} from "react-native";

export default function App() {
  return (
    <ScrollView style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.title}>
          Local Service Booking
        </Text>

        <Text style={styles.subtitle}>
          Your home, in good hands.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>
          Available Services
        </Text>

        <Text style={styles.service}>
          Plumbing
        </Text>

        <Text style={styles.service}>
          Electrical Services
        </Text>

        <Text style={styles.service}>
          Home Cleaning
        </Text>

        <Text style={styles.service}>
          Painting
        </Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F5F7F5",
    padding: 20
  },

  header: {
    marginTop: 50,
    marginBottom: 25
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#245C43"
  },

  subtitle: {
    fontSize: 16,
    marginTop: 10,
    color: "#555"
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 12
  },

  heading: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15
  },

  service: {
    fontSize: 16,
    padding: 12,
    marginBottom: 8,
    backgroundColor: "#E8F2EC",
    borderRadius: 8
  }

});
```

### Step 3: API Connection

The project uses `src/api.ts` to communicate with the Flask backend.

```typescript
export async function api<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string | null;
  } = {}
): Promise<T> {

  const response = await fetch(
    `${API_URL}${path}`,
    {
      method: options.method ?? "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      body: options.body === undefined
        ? undefined
        : JSON.stringify(options.body)
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error || "Request failed"
    );
  }

  return result as T;
}
```

### Step 4: Run the Frontend Application

Execute the following command:

```bash
npm run start
```

To run the application in a web browser:

```bash
npm run web
```

To run on Android:

```bash
npm run android
```

## Output

The Local Service Booking System frontend is displayed successfully with the following interfaces:

1. Login and Registration Screen.
2. Customer Dashboard.
3. Service Listing and Search Screen.
4. Booking Management Screen.
5. Payment History Screen.
6. Provider Dashboard.
7. Admin Dashboard.
8. User Management Screen.
9. Profile Management Screen.

**Screenshots to attach:**

- Screenshot 1: Application login screen.
- Screenshot 2: Customer dashboard.
- Screenshot 3: Available services page.
- Screenshot 4: Booking management page.
- Screenshot 5: Provider dashboard.
- Screenshot 6: Admin dashboard.

## Result

Thus, the frontend of the Local Service Booking System was developed and studied using React Native with Expo and TypeScript. The application provides an interactive user interface for Customers, Providers and Administrators. The frontend communicates with the Python Flask backend through REST APIs to manage services, bookings, users and payment records.

## Date of Submission

DD/MM/YYYY
