# IronQuest

## Project Overview

IronQuest is a mobile fitness progress tracking application being developed as a final-year Software Development project at Atlantic Technological University.

The application is designed for individuals who perform resistance training, regardless of their experience level. Its purpose is to allow users to create workout routines, record their workouts and track their progress over time.

## Planned Features

- Create, edit and delete workout routines.
- Select exercises from an existing exercise dataset.
- View exercise illustrations and instructions.
- Record sets, repetitions and weight lifted.
- Track individual exercise progression through graphs.
- Calculate percentage changes between workout sessions.
- Calculate and compare total workout volume.
- Create and track personal fitness goals.
- Export workout data.
- Import and restore workout data when changing devices.

## Technologies and Versions

| Technology   | Version  |
| ------------ | -------- |
| Node.js      | 24.12.0  |
| npm          | 11.10.0  |
| Expo CLI     | 58.1.21  |
| Expo SDK     | ~58.0.26 |
| Expo Router  | ~58.0.32 |
| React        | 19.3.0   |
| React Native | 0.88.1   |
| TypeScript   | ~6.0.3   |
| Application  | 1.0.0    |

## Exercise Dataset - RepDB

IronQuest uses the RepDB exercise dataset to provide exercise
information, including exercise names, body parts, equipment,
muscle groups and instructions.

Exercise data by [RepDB](https://repdb.co/).

### Dataset Installation

The RepDB dataset is excluded from the GitHub repository
through the .gitignore file and must be obtained separately.

1. Visit https://repdb.co/
2. Download the free RepDB exercise dataset.
3. Extract the downloaded ZIP file.
4. Create a folder called `repdb` inside the `assets` folder.
5. Copy the dataset files into this folder.

The expected folder structure is:

```text
assets/
└── repdb/
    ├── free.en.json
    ├── images/
    ├── ATTRIBUTION.md
    └── LICENSE.md
```

The `free.en.json` file is required for the application to
compile and run correctly.

The images folder is retained for future implementation
of exercise illustrations.

The licence and attribution files should also be retained.

The application currently reads exercise data locally.
No API key or external database connection is required.

Do not commit the RepDB dataset to the GitHub repository.

## Running the Application

### Prerequisites

- Node.js (v24.12.0 used during development)
- npm (v11.10.0 used during development)
- Git
- Visual Studio Code (recommended)
- Expo Go installed on a mobile device

### Installation

1. Clone the GitHub repository.

2. Open the project folder in Visual Studio Code.

3. Install the project dependencies:

   ```bash
   npm ci
   ```

4. Download and configure the RepDB dataset by following
   the Dataset Installation instructions above.

5. Check for TypeScript errors:

   ```bash
   npx tsc --noEmit
   ```

6. Start the Expo development server:

   ```bash
   npx expo start
   ```

7. Scan the displayed QR code using Expo Go on Android
   or the Camera application on iOS.

Ensure the computer and mobile device are connected to
the same network.

If the network prevents the devices from communicating,
use:

```bash
npx expo start --tunnel
```

### Database Setup

IronQuest uses SQLite for local data storage.

The database and required tables are automatically created
when the application runs.

No external database server or manual database
configuration is required.

Saved routines are stored locally on the device and are
not transferred through GitHub.

## Implemented Features - Iteration 1

- Basic IronQuest home screen
- Home and Routines navigation
- RepDB exercise dataset integration
- Exercise searching and body part filtering
- Local SQLite database storage
- Create workout routines
- View saved routines and associated exercises
- Edit existing routines
- Delete routines with confirmation
- Duplicate exercise prevention
- Duplicate routine name prevention
- Basic input validation

## Iteration 2 - Implemeted Features

- Extended the SQLite database to support sets and reps.
- Implemented database migration to preserve existing routines.
- Updated the routine service to store and retrieve sets and reps.
- Added editable sets and reps for individual exercises.
- Added default values of 3 sets and 10 reps.
- Added validation for sets and reps.
- Added support for editing previously saved sets and reps.
- Improved the exercise card layout.
- Displayed saved sets and reps within expanded routines.