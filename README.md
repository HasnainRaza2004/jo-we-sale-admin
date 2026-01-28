# Jo-We-Sale Admin Panel

A React-based admin panel for managing the Jo-We-Sale mobile application.

## Features

- **Dashboard** - Overview of key metrics, sales charts, recent orders, and top products
- **Users Management** - View, add, edit, and manage user accounts
- **Shopkeepers Management** - Approve/reject shopkeeper applications, manage store accounts
- **Products Management** - Full CRUD operations for products with categories
- **Categories Management** - Manage product categories
- **Orders Management** - Track and update order statuses
- **Settings** - Configure site settings, notifications, security, payments, and appearance

## Tech Stack

- React 18
- React Router v6
- TanStack Query (React Query)
- Axios for API calls
- Recharts for data visualization
- Lucide React for icons

## Getting Started

### Prerequisites

- Node.js 16+ installed
- npm or yarn package manager

### Installation

1. Navigate to the admin panel directory:
   ```bash
   cd jo-we-sale-admin
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## API Configuration

The admin panel is configured to use the same API as the mobile app:
- Base URL: `https://api-erms.xqura.com/api`

To change the API URL, update the `API_BASE_URL` in `src/config/constants.js`

## Project Structure

```
jo-we-sale-admin/
├── public/
│   ├── index.html
│   └── manifest.json
├── src/
│   ├── components/
│   │   ├── Layout.js
│   │   └── Layout.css
│   ├── config/
│   │   ├── api.js
│   │   └── constants.js
│   ├── hooks/
│   │   └── useAuth.js
│   ├── pages/
│   │   ├── Dashboard.js/.css
│   │   ├── Users.js/.css
│   │   ├── Shopkeepers.js/.css
│   │   ├── Products.js/.css
│   │   ├── Categories.js/.css
│   │   ├── Orders.js/.css
│   │   ├── Settings.js/.css
│   │   └── Login.js/.css
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
└── package.json
```

## Available Scripts

- `npm start` - Run development server
- `npm build` - Build for production
- `npm test` - Run tests

## Features by Page

### Dashboard
- Sales overview cards
- Revenue chart
- Category distribution pie chart
- Recent orders table
- Top selling products

### Users
- Search and filter users
- Pagination
- User status management (active/inactive/blocked)
- Add/Edit user modal

### Shopkeepers
- Approval workflow
- Store details view
- Filter by status
- Performance metrics

### Products
- Full product management
- Stock tracking
- Category filtering
- Image upload support

### Orders
- Order status tracking
- Status updates
- Order details modal
- Export functionality

### Settings
- General site configuration
- Notification preferences
- Security settings
- Payment gateway management
- Appearance customization

## License

This project is private and intended for internal use only.
