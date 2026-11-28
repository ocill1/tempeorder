
# TempeOrder

**TempeOrder** is a mobile-first order and receivables management system designed for a family-owned tempeh business.

The project aims to digitize wholesale order recording, customer management, and payment tracking through a simple interface that can be used on Android devices.

> Status: In Development

## Features

- Customer management
- Customer-specific product pricing
- Wholesale order recording
- Delivery date and order management
- Payment and receivables tracking
- Mobile-first interface

*Features are being developed incrementally. Some features may not yet be available.*

## Tech Stack

**Backend**
- PHP 8.2+
- Laravel 12
- MariaDB

**Frontend**
- React 19
- TypeScript
- Inertia.js
- Tailwind CSS 4
- Vite

## Requirements

- PHP 8.2 or newer
- Composer
- Node.js and npm
- MariaDB

## Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/ocill1/tempeorder.git
   cd tempeorder
   ```

2. Install PHP dependencies:

   ```bash
   composer install
   ```

3. Create the environment file:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Generate the application key:

   ```bash
   php artisan key:generate
   ```

5. Configure your database credentials in `.env`.

6. Install frontend dependencies:

   ```bash
   npm install
   ```

7. Run database migrations:

   ```bash
   php artisan migrate
   ```

8. Start the development servers:

   Terminal 1:

   ```bash
   php artisan serve
   ```

   Terminal 2:

   ```bash
   npm run dev
   ```

9. Open `http://localhost:8000`.

## Project Goals

TempeOrder is being developed as a practical software engineering project to improve operational efficiency in a small family-owned business.

The long-term goal is to build a reliable system that supports business growth and more structured business operations.

## License

This project is currently developed as a personal project.
