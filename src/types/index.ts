export type VehicleStatus = 'active' | 'maintenance' | 'retired';
export type ComponentCondition = 'healthy' | 'needs_attention' | 'critical';
export type ComponentType = 'engine' | 'brakes' | 'tires' | 'transmission' | 'battery' | 'other';

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  mileage: number;
  status: VehicleStatus;
  created_at: string;
  updated_at: string;
}

export interface Component {
  id: string;
  vehicle_id: string;
  type: ComponentType;
  condition: ComponentCondition;
  last_service_date: string | null;
  next_service_due: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface MaintenanceRecord {
  id: string;
  component_id: string;
  service_date: string;
  description: string;
  cost: number | null;
  performed_by: string | null;
  created_at: string;
}

// DTOs for creating records (no id, timestamps)
export interface CreateVehicleDto {
  make: string;
  model: string;
  year: number;
  mileage: number;
  status?: VehicleStatus;
}

export interface CreateComponentDto {
  vehicle_id: string;
  type: ComponentType;
  condition?: ComponentCondition;
  last_service_date?: string;
  next_service_due?: string;
  notes?: string;
}

export interface CreateMaintenanceRecordDto {
  component_id: string;
  service_date: string;
  description: string;
  cost?: number;
  performed_by?: string;
}