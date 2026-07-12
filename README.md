# Local-First Budget Tracker

## Project Overview

A privacy-focused, client-side budget management tool built with Next.js. This application runs entirely in your browser with no server-side data storage, giving you full control over your financial information. It supports both USD and PHP currencies and uses LocalStorage for persistence, ensuring your data never leaves your device.

## Getting Started

1. **Clone the repository:**

   ```bash
   git clone https://github.com/QuanFaiyaz/budget-ai-tracker.git
   cd budget-ai-tracker
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

4. **Open the app:**

   Visit [http://localhost:3000](http://localhost:3000) in your browser to start managing your budget.

## Key Features

- **Currency Toggle (USD/PHP)** - Switch between US Dollar and Philippine Peso at any time
- **LocalStorage Persistence** - Your budget data is saved locally in the browser and persists between sessions
- **Cross-Tab Synchronization** - Changes made in one tab are automatically reflected in other open tabs
- **Daily Spending Limit Calculation** - Automatically calculates how much you can spend each day based on your budget and remaining days
- **Unexpected Expense/Income Handling** - Quickly log one-off expenses or income that fall outside your regular budget
- **JSON Export/Import** - Export your data as a portable JSON file and import it on any device

## Data Management

Your budget data is stored in your browser's LocalStorage. This means:

- **Export your data regularly.** Use the Export feature to save a JSON backup of all your budget information. This file can be imported later to restore your data on any device or browser.
- **Clearing your browser cache will erase all your progress.** If you clear your browsing data, reset your browser, or switch to a new device, your budget information will be lost unless you have an exported backup.
- **Import to restore.** Use the Import feature to load a previously exported JSON file and pick up right where you left off.

We strongly recommend exporting your data after making significant changes to ensure you always have a recent backup.

## Technical Details

This application uses an **integer-based math approach** for all financial calculations to ensure accuracy:

- All monetary amounts are stored internally as integers representing the smallest currency unit (cents for USD, centavos for PHP).
- This eliminates floating-point rounding errors that are common when working with decimal currency values (e.g., `0.1 + 0.2 !== 0.3` in standard floating-point arithmetic).
- Amounts are converted to their display format (with decimal places) only at the presentation layer.
- This approach guarantees that calculations such as splitting budgets, summing transactions, and computing daily limits produce exact results every time.
