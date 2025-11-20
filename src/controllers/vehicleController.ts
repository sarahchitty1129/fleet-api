import { Request, Response } from 'express';
import { VehicleService } from '../services/vehicleService';
import { CreateVehicleDto } from '../types';

export class VehicleController {
  // Create service instance - this is where our DB logic lives
  private service: VehicleService;

  constructor() {
    this.service = new VehicleService();
  }

  /**
   * GET /api/vehicles
   * Returns all vehicles, optionally with components
   */
  getAll = async (req: Request, res: Response) => {
    try {
      // Check query params: /api/vehicles?include=components
      const includeComponents = req.query.include === 'components';
      
      // Call appropriate service method
      const vehicles = includeComponents 
        ? await this.service.getAllWithComponents()
        : await this.service.getAll();
      
      // 200 OK with data
      res.status(200).json({
        success: true,
        data: vehicles,
        count: vehicles.length
      });
    } catch (error) {
      // Log error for debugging (in production, use proper logging)
      console.error('Error in getAll:', error);
      
      // 500 Internal Server Error
      res.status(500).json({
        success: false,
        error: 'Failed to fetch vehicles'
      });
    }
  };

  /**
   * GET /api/vehicles/:id
   * Returns a single vehicle by ID
   */
  getById = async (req: Request, res: Response) => {
    try {
      // Extract ID from URL params: /api/vehicles/abc-123
      const { id } = req.params;
      
      const vehicle = await this.service.getById(id);
      
      // Handle not found case
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          error: 'Vehicle not found'
        });
      }
      
      // 200 OK with vehicle data
      res.status(200).json({
        success: true,
        data: vehicle
      });
    } catch (error) {
      console.error('Error in getById:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch vehicle'
      });
    }
  };

  /**
   * POST /api/vehicles
   * Creates a new vehicle
   * Body: { make, model, year, mileage, status? }
   */
  create = async (req: Request, res: Response) => {
    try {
      // Extract data from request body
      const vehicleData: CreateVehicleDto = req.body;
      
      // Basic validation (in real app, use Zod or similar)
      if (!vehicleData.make || !vehicleData.model || !vehicleData.year) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: make, model, year'
        });
      }
      
      // Create vehicle
      const vehicle = await this.service.create(vehicleData);
      
      // 201 Created (not 200 - 201 is correct for resource creation)
      res.status(201).json({
        success: true,
        data: vehicle
      });
    } catch (error) {
      console.error('Error in create:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create vehicle'
      });
    }
  };

  /**
   * PATCH /api/vehicles/:id
   * Updates an existing vehicle (partial update)
   * Body: { mileage?, status?, ... }
   */
  update = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      // Check if vehicle exists first
      const existing = await this.service.getById(id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          error: 'Vehicle not found'
        });
      }
      
      // Update vehicle
      const vehicle = await this.service.update(id, updates);
      
      // 200 OK with updated data
      res.status(200).json({
        success: true,
        data: vehicle
      });
    } catch (error) {
      console.error('Error in update:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update vehicle'
      });
    }
  };

  /**
   * DELETE /api/vehicles/:id
   * Deletes a vehicle and all its components (CASCADE)
   */
  delete = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      // Check if exists first
      const existing = await this.service.getById(id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          error: 'Vehicle not found'
        });
      }
      
      // Delete vehicle
      await this.service.delete(id);
      
      // 204 No Content (successful deletion, no response body needed)
      res.status(204).send();
    } catch (error) {
      console.error('Error in delete:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete vehicle'
      });
    }
  };
}