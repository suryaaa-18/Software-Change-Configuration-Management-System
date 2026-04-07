# Software Change & Configuration Management System (SCCMS)

A modern, fully functional web application for managing software changes and configurations with a professional UI/UX.

## Features

✨ **Core Features:**
- 📋 **Change Management** - Track and manage all software changes through a structured workflow
- ⚙️ **Configuration Control** - Maintain version-controlled configuration items
- 📊 **Performance Analytics** - Monitor change efficiency, failure rates, and deployment metrics
- 👥 **Team Collaboration** - Streamlined approvals and communication
- 🔒 **Security** - Role-based access and audit trails
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile

## Project Structure

```
SCCMS/
├── backend/
│   ├── server.js                 # Main Express server
│   ├── package.json              # Backend dependencies
│   ├── models/                   # Database models (if needed)
│   ├── routes/                   # API routes
│   └── middleware/               # Authentication & validation
├── frontend/
│   ├── index.html                # Main HTML file
│   ├── pages/                    # Additional pages
│   └── assets/
│       ├── css/
│       │   └── styles.css        # Global styles
│       └── js/
│           └── app.js            # Main application logic
└── README.md                     # This file
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- A modern web browser

### Installation Steps

#### 1. Backend Setup

Navigate to the backend directory:
```bash
cd backend
```

Install dependencies:
```bash
npm install
```

Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

#### 2. Frontend Setup

The frontend is served by the Express backend. Once the backend is running, open your browser and go to:
```
http://localhost:5000
```

## Usage Guide

### 1. Authentication
- First-time users should click "Sign Up" to create an account
- Existing users can login with their credentials
- The system uses JWT tokens for secure authentication

### 2. Home Page
- Overview of SCCMS features
- Key benefits and change management process visualization
- Quick access buttons to get started

### 3. Dashboard
- Real-time statistics on changes and configurations
- Recent changes list
- Status distribution chart
- Quick access to all modules

### 4.Change Management
- **Create Change Request**: Submit new software changes
- **Track Status**: Monitor changes through:
  - Draft → Review → Approval → Implementation → Testing → Release
- **Filters**: Search and filter by status, priority, and title
- **Details View**: View complete change information and update status

### 5. Configuration Management
- **Add Configurations**: Create new configuration items
- **Manage Values**: Edit and update configuration values
- **Version History**: Track all configuration changes
- **Organization**: Group configs by product/version

### 6. Analytics Dashboard
- **Change Efficiency**: Successful changes / Total changes (%)
- **Failure Rate**: Failed changes / Total changes (%)
- **Change Density**: Changes per 1000 lines of code
- **Mean Time to Change (MTTC)**: Average time to implement changes
- **Trend Charts**: Visual representation of changes over time
- **Type Distribution**: Breakdown of change types

### 7. About Section
- Detailed information about SCCMS
- Change management formulas and metrics
- SDLC integration details
- Future roadmap

## API Endpoints

### Authentication
```
POST /api/auth/register       - Register a new user
POST /api/auth/login          - Login user
```

### Products
```
GET  /api/products            - Get all products
POST /api/products            - Create new product
```

### Changes
```
GET    /api/changes           - Get all changes
GET    /api/changes/:id       - Get specific change
POST   /api/changes           - Create new change
PATCH  /api/changes/:id/status - Update change status
```

### Configurations
```
GET    /api/configs/:productId - Get product configs
POST   /api/configs            - Create config item
PUT    /api/configs/:id        - Update config value
```

### Metrics & Analytics
```
GET /api/metrics/:productId    - Get product metrics
GET /api/dashboard/stats       - Get dashboard statistics
```

## Database Schema

The system uses SQLite3 with the following tables:
- **users** - User accounts and authentication
- **products** - Software products
- **change_requests** - Change requests with status tracking
- **change_history** - Audit trail for changes
- **config_items** - Configuration items
- **config_history** - Configuration change history
- **metrics** - Performance metrics

## Change Management Process

The system follows a structured 6-step process:

1. **REQUEST**: Submit change request with details
2. **REVIEW**: Technical team reviews the change
3. **APPROVAL**: Management approval
4. **IMPLEMENTATION**: Deploy the change
5. **TESTING**: Verify and test changes
6. **RELEASE**: Production release

## Performance Metrics

### Formulae Used:

**Change Efficiency (CE):**
```
CE = Successful Changes / Total Changes
```
Measures effectiveness of change implementation

**Failure Rate (FR):**
```
FR = Failed Changes / Total Changes
```
Indicates reliability of deployments

**Change Density (CD):**
```
CD = Changes / KLOC (Kilo-Lines of Code)
```
Indicates frequency of modifications

**Mean Time to Change (MTTC):**
```
MTTC = Total Time / Number of Changes
```
Measures average time to implement changes

## Features Highlights

### Modern UI/UX
- Clean, professional design with gradient colors
- Intuitive navigation and layout
- Real-time updates and feedback
- Smooth animations and transitions

### Responsive Design
- Desktop optimized (1400px max-width)
- Tablet friendly (768px breakpoint)
- Mobile responsive (480px breakpoint)
- Touch-friendly buttons and controls

### Data Management
- Real-time filtering and search
- Sortable tables and lists
- Modal-based forms
- Inline editing for configurations

### Analytics
- Visual charts and graphs
- Performance trend tracking
- Status distribution analysis
- Change type breakdown

## Troubleshooting

### Backend won't start
```bash
# Check if port 5000 is already in use
# Kill process using port 5000 (Windows):
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change port in server.js
```

### Database issues
```bash
# Delete the scm.db file to reset database
# It will be recreated on next startup
rm backend/scm.db
```

### API not responding
- Ensure backend is running on http://localhost:5000
- Check browser console for errors (F12)
- Verify CORS settings in server.js

## Future Enhancements

- AI-based change impact analysis
- Automated configuration tools
- Cloud-based version control integration
- Advanced DevOps pipeline integration
- Real-time collaboration features
- Email notifications
- API rate limiting
- Multi-tenancy support

## Technologies Used

**Backend:**
- Node.js with Express.js
- SQLite3 Database
- JWT Authentication
- bcryptjs Password Hashing

**Frontend:**
- HTML5, CSS3, Vanilla JavaScript
- Responsive Grid Layout
- Canvas Charts
- LocalStorage for sessions

## Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- CORS protection
- Input validation
- SQL injection prevention
- XSS protection

## Performance Optimization

- Efficient database queries
- Client-side caching
- Lazy loading of data
- Responsive image optimization
- Minimized CSS and JavaScript
- Chart rendering optimization

## Team & Credits

**Created by:** Suryaprakash Yadav (202303103510411)
**Course:** Software Project Management (CE5025)
**Institution:** AMTICS, Uka Tarsadia University

## License

MIT License - Feel free to use and modify this project

## Support & Contact

For issues, suggestions, or contributions, please reach out to the development team.

---

**Version:** 1.0.0
**Last Updated:** 2025
**Status:** Production Ready ✓
