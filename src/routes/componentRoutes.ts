import { Router } from 'express';
import { ComponentController } from '../controllers/componentController';

const router = Router();
const controller = new ComponentController();

/**
 * Component routes
 * Base path will be /api/components (set in main app)
 */

// GET /api/components?vehicleId=xxx or ?needsAttention=true
// Query params determine which components to fetch
router.get('/', controller.getComponents);

// GET /api/components/:id - Get single component
router.get('/:id', controller.getById);

// POST /api/components - Create new component
router.post('/', controller.create);

// PATCH /api/components/:id - Update component
router.patch('/:id', controller.update);

// DELETE /api/components/:id - Delete component
router.delete('/:id', controller.delete);

export default router;