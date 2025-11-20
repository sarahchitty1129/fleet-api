import { Router } from 'express';
import { VehicleController } from '../controllers/vehicleController';

// Create a router instance - this will hold all vehicle-related routes
const router = Router();

// Instantiate the controller - one instance handles all requests
const controller = new VehicleController();

/**
 * Define routes and map them to controller methods
 * Pattern: router.METHOD(PATH, HANDLER)
 */

// GET /api/vehicles - Get all vehicles
// Query params: ?include=components (optional)
router.get('/', controller.getAll);

// GET /api/vehicles/:id - Get single vehicle by ID
// :id is a URL parameter, accessible via req.params.id
router.get('/:id', controller.getById);

// POST /api/vehicles - Create new vehicle
// Expects JSON body with vehicle data
router.post('/', controller.create);

// PATCH /api/vehicles/:id - Update existing vehicle
// PATCH = partial update (vs PUT = full replacement)
router.patch('/:id', controller.update);

// DELETE /api/vehicles/:id - Delete vehicle
router.delete('/:id', controller.delete);

// Export the router so we can mount it in the main app
export default router;