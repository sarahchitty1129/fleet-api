import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import vehicleRoutes from './routes/vehicleRoutes';
import componentRoutes from './routes/componentRoutes';

// Load environment variables from .env file
dotenv.config();

// Create Express application
const app = express();

// Get port from environment variable or default to 3000
const PORT = process.env.PORT || 3000;

/**
 * Middleware - functions that run before route handlers
 * Think of them as a pipeline: request → middleware → route handler → response
 */

// Parse JSON request bodies
// Without this, req.body would be undefined
app.use(express.json());

// Log all requests (simple logging middleware)
app.use((req: Request, res: Response, next) => {
  console.log(`${req.method} ${req.path}`);
  next();  // Call next() to pass control to the next middleware/route
});

/**
 * Mount routes
 * Pattern: app.use(BASE_PATH, ROUTER)
 * All routes in vehicleRoutes will be prefixed with /api/vehicles
 */
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/components', componentRoutes);

/**
 * Health check endpoint - useful for monitoring/deployment
 * GET / returns basic API info
 */
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Fleet Maintenance API',
    version: '1.0.0',
    endpoints: {
      vehicles: '/api/vehicles',
      components: '/api/components'
    }
  });
});

/**
 * 404 handler - catches any routes we didn't define
 * This runs if no other route matched
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

/**
 * Start the server
 * Listen on specified port and log when ready
 */
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 API docs available at http://localhost:${PORT}`);
});
