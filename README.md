# Truckin' Ledger

Welcome to Truckin' Ledger, a comprehensive web application for managing truck accounting. Built with Next.js, Firebase, and Tailwind CSS, this app helps you track income and expenses with ease. It also features an AI-powered financial summary generator to give you intelligent insights into your finances.

## Features

- **Google Authentication**: Securely sign in with your Google account.
- **Real-time Database**: Uses Firebase Firestore to keep your data synced across all sessions.
- **Income/Expense Tracking**: A simple form to add new transactions.
- **Customizable Categories**: Create your own categories to organize your transactions.
- **Dashboard Overview**: At-a-glance view of your total income, expenses, and net balance.
- **Transaction History**: View, edit, and delete all your past records.
- **AI Financial Summary**: Generate an intelligent financial summary of your records using the Gemini API.

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

- Node.js (v18 or later)
- npm, yarn, or pnpm
- A Firebase project

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone <your-repository-url>
    cd truckin-ledger
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up Firebase:**
    - Create a new project on the [Firebase Console](https://console.firebase.google.com/).
    - In your project, go to **Project settings** > **General**.
    - Under "Your apps", click on the Web icon (`</>`) to add a new web app.
    - Give it a nickname and click "Register app".
    - You will be given a `firebaseConfig` object. You'll need these values for the next step.
    - Enable **Google Sign-In**: Go to **Authentication** > **Sign-in method** and enable the "Google" provider.
    - Set up **Firestore**: Go to the **Firestore Database** section, create a database, and start in **production mode**.

4.  **Configure Environment Variables:**
    - A file named `.env.local` has been created for you in the root of your project.
    - Open the `.env.local` file and replace the placeholder values with your actual Firebase project credentials from the `firebaseConfig` object:
      ```env
      NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-auth-domain"
      NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
      NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-storage-bucket"
      NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your-messaging-sender-id"
      NEXT_PUBLIC_FIREBASE_APP_ID="your-app-id"
      ```

5.  **Firestore Security Rules:**
    - This project includes a `firestore.rules` file with security rules that ensure users can only access their own data.
    - These rules will be deployed automatically when you deploy your app to Firebase Hosting.

6.  **Run the development server:**
    ```bash
    npm run dev
    ```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.
