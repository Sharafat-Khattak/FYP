# MyFullStackApp

A modern full-stack application built with **React**, **.NET Web API**, and **SQL Server**.

## 🚀 Tech Stack

### Frontend
- **React 18+** - Modern UI library
- **Vite** - Fast build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Modern CSS** - Custom styling with gradients, animations, and dark theme

### Backend
- **.NET 10.0** - Web API framework
- **Entity Framework Core** - ORM for database operations
- **SQL Server / LocalDB** - Relational database
- **Swagger** - API documentation

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **.NET SDK 10.0** - [Download](https://dotnet.microsoft.com/download)
- **SQL Server LocalDB** (comes with Visual Studio) or SQL Server Express

## 🛠️ Installation & Setup

### 1. Clone or Navigate to the Project

```bash
cd "c:\Users\ahmed\Desktop\FYP PROJECT"
```

### 2. Backend Setup

#### Install Dependencies
The backend dependencies should already be installed, but if needed:

```bash
cd Backend/MyFullStackApp.API
dotnet restore
```

#### Configure Database Connection

The project is configured to use SQL Server LocalDB by default. The connection string is in `appsettings.json`:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=MyFullStackAppDb;Trusted_Connection=true;MultipleActiveResultSets=true"
}
```

**To use a different SQL Server instance**, update the connection string in `Backend/MyFullStackApp.API/appsettings.json`.

#### Create Database and Run Migrations

```bash
# From Backend/MyFullStackApp.API directory
dotnet ef migrations add InitialCreate
dotnet ef database update
```

This will:
- Create the database
- Create the `SampleEntities` table
- Seed initial sample data

#### Run the Backend API

```bash
# From Backend/MyFullStackApp.API directory
dotnet run
```

The API will start at:
- **HTTPS**: `https://localhost:7000`
- **HTTP**: `http://localhost:5000`
- **Swagger UI**: `https://localhost:7000/swagger`

### 3. Frontend Setup

#### Install Dependencies

```bash
cd frontend
npm install
```

#### Run the Frontend

```bash
npm run dev
```

The React app will start at:
- **Local**: `http://localhost:5173`

## 🎯 Usage

1. **Start the Backend**: Run `dotnet run` in the `Backend/MyFullStackApp.API` directory
2. **Start the Frontend**: Run `npm run dev` in the `frontend` directory
3. **Open Browser**: Navigate to `http://localhost:5173`

### Features

- **Home Page**: Overview of the tech stack
- **Samples Page**: Full CRUD operations
  - View all sample entities
  - Create new samples
  - Edit existing samples
  - Delete samples

## 📁 Project Structure

```
FYP PROJECT/
├── Backend/
│   └── MyFullStackApp.API/
│       ├── Controllers/         # API endpoints
│       ├── Data/               # DbContext and migrations
│       ├── Models/             # Entity models
│       ├── Program.cs          # App configuration
│       └── appsettings.json    # Configuration settings
├── frontend/
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── services/           # API service layer
│   │   ├── App.jsx            # Main app component
│   │   └── index.css          # Global styles
│   ├── package.json
│   └── vite.config.js         # Vite configuration
└── MyFullStackApp.sln         # Solution file
```

## 🔌 API Endpoints

### Sample Entity Endpoints

- `GET /api/sample` - Get all samples
- `GET /api/sample/{id}` - Get sample by ID
- `POST /api/sample` - Create new sample
- `PUT /api/sample/{id}` - Update sample
- `DELETE /api/sample/{id}` - Delete sample

**Swagger Documentation**: Visit `https://localhost:7000/swagger` when the backend is running.

## 🎨 Customization

### Adding New Entities

1. Create a new model in `Backend/MyFullStackApp.API/Models/`
2. Add DbSet to `ApplicationDbContext.cs`
3. Create a new controller in `Controllers/`
4. Run migrations: `dotnet ef migrations add YourMigrationName`
5. Update database: `dotnet ef database update`
6. Create corresponding React components and API service methods

### Styling

All styles are in `frontend/src/index.css`. The project uses:
- CSS custom properties (variables) for theming
- Modern gradients and animations
- Responsive design
- Dark theme by default

## 🐛 Troubleshooting

### Backend Issues

**Database Connection Error**:
- Ensure SQL Server LocalDB is installed
- Check the connection string in `appsettings.json`
- Try running migrations again

**Port Already in Use**:
- Change the port in `Backend/MyFullStackApp.API/Properties/launchSettings.json`
- Update the API URL in `frontend/src/services/api.js`

### Frontend Issues

**API Calls Failing**:
- Ensure the backend is running
- Check CORS configuration in `Program.cs`
- Verify the API URL in `frontend/src/services/api.js`

**Proxy Errors**:
- Make sure the backend port matches the proxy configuration in `vite.config.js`

## 📝 License

This project is for educational purposes.

## 🤝 Contributing

Feel free to fork this project and customize it for your needs!

---

**Built with ❤️ using React, .NET, and SQL Server**
