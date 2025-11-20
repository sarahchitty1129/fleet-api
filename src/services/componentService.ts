import { supabase } from '../config/supabase';
import { Component, CreateComponentDto } from '../types';

export class ComponentService {
  /**
   * Get all components for a specific vehicle
   * This is the most common query - "show me all components for vehicle X"
   */
  async getByVehicleId(vehicleId: string): Promise<Component[]> {
    const { data, error } = await supabase
      .from('components')
      .select('*')
      .eq('vehicle_id', vehicleId)  // Filter by vehicle
      .order('type');  // Sort alphabetically by type
    
    if (error) {
      console.error('Database error in getByVehicleId:', error);
      throw new Error('Failed to fetch components');
    }
    
    return data || [];
  }

  /**
   * Get a single component by ID
   */
  async getById(id: string): Promise<Component | null> {
    const { data, error } = await supabase
      .from('components')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      console.error('Database error in getById:', error);
      throw new Error('Failed to fetch component');
    }
    
    return data;
  }

  /**
   * Get all components that need attention soon
   * Business logic example: filter by condition
   */
  async getComponentsNeedingAttention(): Promise<Component[]> {
    const { data, error } = await supabase
      .from('components')
      .select('*, vehicles(*)')  // Join with vehicles table to get vehicle info
      .in('condition', ['needs_attention', 'critical'])  // WHERE condition IN (...)
      .order('condition');  // critical first, then needs_attention
    
    if (error) {
      console.error('Database error in getComponentsNeedingAttention:', error);
      throw new Error('Failed to fetch components needing attention');
    }
    
    return data || [];
  }

  /**
   * Create a new component
   * Important: Must reference a valid vehicle_id (foreign key constraint)
   */
  async create(componentData: CreateComponentDto): Promise<Component> {
    const { data, error } = await supabase
      .from('components')
      .insert(componentData)
      .select()
      .single();
    
    if (error) {
      console.error('Database error in create:', error);
      // Foreign key violations have specific error codes
      if (error.code === '23503') {
        throw new Error('Vehicle not found');
      }
      throw new Error('Failed to create component');
    }
    
    return data;
  }

  /**
   * Update component - typically called after maintenance
   * Example: update condition, last_service_date, next_service_due
   */
  async update(id: string, updates: Partial<CreateComponentDto>): Promise<Component> {
    const { data, error } = await supabase
      .from('components')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      console.error('Database error in update:', error);
      throw new Error('Failed to update component');
    }
    
    return data;
  }

  /**
   * Delete a component
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('components')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Database error in delete:', error);
      throw new Error('Failed to delete component');
    }
  }
}