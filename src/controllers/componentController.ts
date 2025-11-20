import { Request, Response } from 'express';
import { ComponentService } from '../services/componentService';
import { CreateComponentDto } from '../types';

export class ComponentController {
  private service: ComponentService;

  constructor() {
    this.service = new ComponentService();
  }

  /**
   * GET /api/components?vehicleId=xxx
   * OR
   * GET /api/components?needsAttention=true
   * Query params determine which components to fetch
   */
  getComponents = async (req: Request, res: Response) => {
    try {
      const { vehicleId, needsAttention } = req.query;
      
      let components;
      
      if (needsAttention === 'true') {
        // Get components needing attention across all vehicles
        components = await this.service.getComponentsNeedingAttention();
      } else if (vehicleId) {
        // Get components for specific vehicle
        components = await this.service.getByVehicleId(vehicleId as string);
      } else {
        return res.status(400).json({
          success: false,
          error: 'Must provide vehicleId or needsAttention query parameter'
        });
      }
      
      res.status(200).json({
        success: true,
        data: components,
        count: components.length
      });
    } catch (error) {
      console.error('Error in getComponents:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch components'
      });
    }
  };

  /**
   * GET /api/components/:id
   * Get single component by ID
   */
  getById = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      const component = await this.service.getById(id);
      
      if (!component) {
        return res.status(404).json({
          success: false,
          error: 'Component not found'
        });
      }
      
      res.status(200).json({
        success: true,
        data: component
      });
    } catch (error) {
      console.error('Error in getById:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch component'
      });
    }
  };

  /**
   * POST /api/components
   * Create new component for a vehicle
   * Body: { vehicle_id, type, condition?, ... }
   */
  create = async (req: Request, res: Response) => {
    try {
      const componentData: CreateComponentDto = req.body;
      
      // Validation
      if (!componentData.vehicle_id || !componentData.type) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: vehicle_id, type'
        });
      }
      
      const component = await this.service.create(componentData);
      
      res.status(201).json({
        success: true,
        data: component
      });
    } catch (error) {
      console.error('Error in create:', error);
      
      // Handle foreign key violations (vehicle doesn't exist)
      if (error instanceof Error && error.message === 'Vehicle not found') {
        return res.status(404).json({
          success: false,
          error: 'Vehicle not found'
        });
      }
      
      res.status(500).json({
        success: false,
        error: 'Failed to create component'
      });
    }
  };

  /**
   * PATCH /api/components/:id
   * Update component (typically after maintenance)
   */
  update = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const existing = await this.service.getById(id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          error: 'Component not found'
        });
      }
      
      const component = await this.service.update(id, updates);
      
      res.status(200).json({
        success: true,
        data: component
      });
    } catch (error) {
      console.error('Error in update:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update component'
      });
    }
  };

  /**
   * DELETE /api/components/:id
   */
  delete = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      const existing = await this.service.getById(id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          error: 'Component not found'
        });
      }
      
      await this.service.delete(id);
      
      res.status(204).send();
    } catch (error) {
      console.error('Error in delete:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete component'
      });
    }
  };
}