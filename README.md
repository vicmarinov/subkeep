# SubKeep

## 1. Project Overview

**Application Name:** SubKeep

**Application Category / Topic:** Subscription Tracker

**Main Purpose:** SubKeep is a subscription tracking application that helps users manage their recurring expenses in one place. It allows users to keep track of subscription prices, categories, billing dates, and upcoming payments. The application also provides spending statistics and billing reminders to help users maintain better control over their recurring expenses.

A built version of the application can be installed on Android devices using [this `.apk` file](https://expo.dev/accounts/vicmarinov/projects/subkeep/builds/792ad71b-fc54-45a6-8549-2283fa4b053c).

## 2. User Access & Permissions

### Guest (Not Authenticated)

- **Available screens:**
    - Log In screen (`LoginScreen`)
    - Sign Up screen (`SignupScreen`)

- **Available actions:**
    - Navigate between authentication screens
    - Create an account or log in using email and password

- **Unavailable actions:**
    - Access subscription data
    - Access main application sections

### Authenticated User

- **Main tabs:**
    - Overview (`OverviewScreen`) – displays subscription statistics and spending by category
    - Subscriptions (`SubscriptionsListScreen`) – displays the user's subscriptions
    - Settings (`SettingsScreen`) – manages currency, billing reminders, and account session

- **Details screen:**
    - Subscription Details (`SubscriptionDetailsScreen`) – displays information about a selected subscription

- **Create / Edit / Delete actions:**
    - Create new subscriptions
    - Edit existing subscriptions
    - Delete subscriptions after confirmation
    - Filter subscriptions by category

Each authenticated user can access and manage their own subscription data only.

## 3. Authentication & Session Handling

### Authentication Flow

1. When the application starts, the authentication provider (`AuthContextProvider`) attempts to retrieve the current user from Supabase.
2. The application checks whether a valid authenticated user session exists.
3. If a user is authenticated, the main application navigation is displayed. Otherwise, the authentication navigation (`AuthNavigator`) is displayed.
4. After successful registration or login, the authenticated user is stored in the authentication context (`AuthContext`) and the application navigates to the main sections.
5. When the user logs out, the Supabase session is terminated and the authentication context is cleared.

### Session Persistence

- The Supabase authentication session is managed by the the Supabase Client SDK (`@supabase/supabase-js`).
- The session is persisted through the Supabase Client SDK using local storage provided by Expo SQLite.
- The Supabase Client SDK automatically refreshes authentication tokens.
- The persisted session is restored when the application is restarted, allowing automatic login while the session remains valid.

## 4. Navigation Structure

### Root Navigation Logic

The root navigator (`RootNavigator`) determines which navigation structure is displayed based on the authentication state:

- Unauthenticated users are directed to the authentication stack navigator (`AuthNavigator`).
- Authenticated users are directed to the main bottom tab menu navigator (`MenuNavigator`).
- The subscription creation and editing screen (`SaveSubscriptionScreen`) is available for authenticated users through the root navigator (`RootNavigator`).

### Main Navigation

The main application uses a bottom tab navigator (`MenuNavigator`) with three sections:

1. **Overview** (`OverviewScreen`) – subscription statistics and spending chart.
2. **Subscriptions** (`SubscriptionsNavigator`) – subscription list (`SubscriptionsListScreen`) and details (`SubscriptionDetailsScreen`) screens.
3. **Settings** (`SettingsScreen`) – user preferences and account actions.

### Nested Navigation

The application uses nested navigation.

- The root stack navigator (`RootNavigator`) contains the main menu navigator (`MenuNavigator`) and the subscription creation/editing screen (`SaveSubscriptionScreen`).
- The main menu navigator (`MenuNavigator`) contains a bottom tab navigator.
- The Subscriptions tab contains a stack navigator (`SubscriptionsNavigator`) with:
  - Subscriptions List Screen (`SubscriptionsListScreen`)
  - Subscription Details Screen (`SubscriptionDetailsScreen`)

The subscription creation/editing screen (`SaveSubscriptionScreen`) is opened from the Overview (`OverviewScreen`) or Subscriptions (`SubscriptionsListScreen`) screen.

## 5. List → Details Flow

### List Screen

The Subscriptions List Screen (`SubscriptionsListScreen`) displays the user's subscriptions.

Each subscription item (`SubscriptionCard`) contains:
- Subscription name
- Price
- Category

Users can interact with the list by:
- Selecting a subscription to open its details
- Filtering subscriptions by category
- Pulling down to refresh the list
- Opening the subscription creation form

### Details Screen

Navigation is triggered by selecting a subscription from the list in `SubscriptionsListScreen`:
- The selected subscription's ID is passed through route parameters.
- The details screen (`SubscriptionDetailsScreen`) retrieves the corresponding subscription data from Supabase.

The screen displays:
- Subscription name and category
- Monthly price
- Next billing date
- Date when the subscription was added
- Optional notes

Users can edit or delete the selected subscription.

## 6. Data Source & Backend

The application uses a real backend powered by **Supabase**.

Supabase provides:
- Authentication
- PostgreSQL database
- Row Level Security (RLS)

The application communicates with Supabase through a Supabase Client SDK (`@supabase/supabase-js`) client (`supabase` from `/src/lib/supabase.ts`).

Authenticated users can access only their own subscription records, enforced by the strict database row level security (RLS) policies. All relations' fields have strict constraints to ensure data integrity.

## 7. Data Operations (CRUD)

### Read (GET)

The application retrieves data from Supabase in several places:

- Overview (`OverviewScreen`) – subscription count, total price, and spending by category
- Subscriptions List (`SubscriptionsListScreen`) – subscription names, prices, and categories
- Subscription Details (`SubscriptionDetailsScreen`) – complete information about a selected subscription
- Subscription Form (`SaveSubscriptionScreen`) – existing data when editing
- Categories context (`CategoriesContext`) – available subscription categories

Data is refreshed when relevant screens receive focus. The Overview (`OverviewScreen`), List (`SubscriptionsListScreen`), and Details (`SubscriptionDetailsScreen`) screens also support pull-to-refresh.

### Create (POST)

Users can create a subscription through the subscription form (`SaveSubscriptionScreen`).

The form collects:
- Service name
- Category
- Price
- Billing day of the month
- Notes (optional)

After validation, the subscription is inserted into the Supabase database.

If billing reminders are enabled, a local notification is scheduled for the subscription.

### Update

- Users can edit an existing subscription from its Details screen (`SubscriptionDetailsScreen`).
- The form is pre-filled with the current subscription data.
- Changes are saved to Supabase.
- The billing reminder is updated when reminders are enabled.

### Delete

- Users can delete a subscription from its Details screen (`SubscriptionDetailsScreen`).
- A confirmation dialog is displayed before deletion.
- The subscription is removed from Supabase.
- Its scheduled billing reminder is cancelled.

The relevant screens refresh their data when they regain focus.

## 8. Forms & Validation

### Forms Used

The application contains the following forms:

1. **Log In Form** (`LoginScreen`):
   - Email Address
   - Password

2. **Sign Up Form** (`SignUpScreen`):
   - Full Name
   - Email Address
   - Password
   - Repeat Password

3. **Subscription Form** (`SaveSubscriptionScreen`):
   - Service Name
   - Category
   - Price
   - Billing Day of Month
   - Notes (optional)

The subscription form supports both creating and editing subscriptions.

### Validation Rules

Validation is implemented using Zod.

- **Email Address:** Must be a valid email address.
- **Full Name:** Required and cannot be empty after trimming whitespace.
- **Password:** Required and must contain at least 6 characters.
- **Repeat Password:** Must match the entered password.
- **Service Name:** Required and cannot be empty after trimming whitespace.
- **Price:** Required, must be a valid number, and cannot be negative.
- **Billing Day of Month:** Required, must be a whole number between 1 and 31.
- **Notes:** Optional and limited to 500 characters.

Validation errors are displayed next to the corresponding form fields.

## 9. Native Device Features

**Used Native Feature:** Local Notifications

### Usage Description

Local notifications are used to remind users about upcoming subscription payments.

The application schedules monthly billing reminders based on each subscription's billing day.

Notifications:
- Display the title "Upcoming payment"
- Include the subscription name and due date information
- Are scheduled for 9:00 AM on the billing day
- Require notification permissions when necessary

Users can enable or disable billing reminders from the Settings screen (`SettingsScreen`).

When reminders are disabled, all scheduled SubKeep billing reminders are cancelled. When enabled, reminders are scheduled for the user's subscriptions.

## 10. Typical User Flow

1. The user opens SubKeep and logs in or creates an account.
2. The user navigates to the Overview screen and checks subscription statistics.
3. The user adds a subscription by entering its name, category, price, and billing day.
4. The user views the subscription details, manages existing subscriptions, and configures billing reminders in Settings.

## 11. Error & Edge Case Handling

### Authentication Errors

- Invalid credentials and authentication errors are displayed through alert dialogs.
- Failed login or registration operations provide an error message.
- If the user session cannot be restored, the application returns to the unauthenticated state.

### Network or Data Errors

- Failed data requests display an error alert.
- Failed create, update, or delete operations display an appropriate error message alert.
- Aborted requests are handled separately to avoid displaying unnecessary errors when a screen loses focus.
- Loading indicators and messages are displayed while data is being retrieved.

### Empty or Missing Data States

- The subscription list displays a message when no subscriptions are available.
- Category filters display an appropriate empty state when no matching subscriptions are found.
- The Overview screen displays a message when spending data is unavailable.
- Missing subscription details are handled with an alert and navigation back to the previous screen.
- Optional subscription notes are displayed only when provided.

## 12. Installation & Running the Project

### Prerequisites

Make sure the following tools are installed:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/)
- [Expo Go](https://expo.dev/go) (for running the application on a physical device)
- [Android Studio](https://developer.android.com/studio) or [Xcode](https://developer.apple.com/xcode) (for running the application on an emulator or simulator)

### Installation

1. Clone the repository: `git clone https://github.com/vicmarinov/subkeep.git`.
2. Navigate to the project directory: `cd subkeep`.
3. Install the project dependencies: `npm install`.
4. Configure the environment variables in the `.env` file, using the credentials of your own Supabase project having the necessary database schema and authentication setup.

### Running the Project

Start the Expo development server: `npm start`.

After the development server starts, the application can be launched using one of the following options:

- **Physical device:** Scan the QR code using Expo Go.
- **Android emulator:** Press `a` in the terminal.
- **iOS simulator:** Press `i` in the terminal (macOS with Xcode required).

Alternatively, run the application directly on a specific platform:

- Android: `npm run android`
- iOS: `npm run ios`

### Backend Configuration

SubKeep requires a configured Supabase project with the necessary database tables, authentication settings, and Row Level Security policies.

The application uses Supabase for authentication and subscription data storage. Make sure the backend is properly configured before running the application.