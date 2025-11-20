import { supabase } from '../config/supabase';
import { Vehicle, CreateVehicleDto } from '../types';

export class VehicleService {
  /**
   * Get all vehicles from the database
   * Returns: Array of vehicles (empty array if none found)
   */
  async getAll(): Promise<Vehicle[]> {
    // Supabase query structure: from(table).select(columns)
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')  // * means all columns
      .order('created_at', { ascending: false });  // Newest first
    
    // Supabase returns { data, error } - check error first
    if (error) {
      console.error('Database error in getAll:', error);
      throw new Error('Failed to fetch vehicles');
    }
    
    // data could be null if error occurred, but we checked error above
    // TypeScript needs the null check anyway
    return data || [];
  }

  /**
   * Get a single vehicle by ID
   * Returns: Vehicle object or null if not found
   */
  async getById(id: string): Promise<Vehicle | null> {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('id', id)  // WHERE id = ?
      .single();  // .single() expects exactly 1 result, throws if 0 or >1
    
    // .single() returns an error if no rows found
    // We want to return null instead of throwing, so check error.code
    if (error) {
      if (error.code === 'PGRST116') {
        // PGRST116 = no rows returned - this is OK, just return null
        return null;
      }
      // Other errors are real problems
      console.error('Database error in getById:', error);
      throw new Error('Failed to fetch vehicle');
    }
    
    return data;
  }

  /**
   * Get all vehicles with their components (JOIN query)
   * This is a common pattern - fetching related data
   */
  async getAllWithComponents(): Promise<any[]> {
    const { data, error } = await supabase
      .from('vehicles')
      .select(`
        *,
        components (*)
      `)  // Supabase magic: components(*) auto-joins via foreign key
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Database error in getAllWithComponents:', error);
      throw new Error('Failed to fetch vehicles with components');
    }
    
    return data || [];
  }

  /**
   * Create a new vehicle
   * Accepts: DTO (user input) - no id, timestamps
   * Returns: Full Vehicle object with generated id and timestamps
   */
  async create(vehicleData: CreateVehicleDto): Promise<Vehicle> {
    const { data, error } = await supabase
      .from('vehicles')
      .insert(vehicleData)  // Insert the DTO
      .select()  // IMPORTANT: .select() returns the created record
      .single();  // We inserted 1 row, expect 1 back
    
    if (error) {
      console.error('Database error in create:', error);
      throw new Error('Failed to create vehicle');
    }
    
    // data is now the full Vehicle with id, created_at, etc.
    return data;
  }

  /**
   * Update an existing vehicle
   * Accepts: id and partial vehicle data
   * Returns: Updated vehicle
   */
  async update(id: string, updates: Partial<CreateVehicleDto>): Promise<Vehicle> {
    const { data, error } = await supabase
      .from('vehicles')
      .update(updates)  // Only update fields provided
      .eq('id', id)  // WHERE id = ?
      .select()
      .single();
    
    if (error) {
      console.error('Database error in update:', error);
      throw new Error('Failed to update vehicle');
    }
    
    return data;
  }

  /**
   * Delete a vehicle
   * CASCADE delete will remove all components and maintenance records
   * (we set ON DELETE CASCADE in the schema)
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('vehicles')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Database error in delete:', error);
      throw new Error('Failed to delete vehicle');
    }
    
    // No return value for delete - void
  }
}