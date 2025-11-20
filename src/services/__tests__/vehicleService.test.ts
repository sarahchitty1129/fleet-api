import { VehicleService } from '../vehicleService';
import { supabase } from '../../config/supabase';
import { CreateVehicleDto } from '../../types';

// Mock the Supabase client - we don't want real DB calls in unit tests
jest.mock('../../config/supabase', () => ({
  supabase: {
    from: jest.fn()
  }
}));

describe('VehicleService', () => {
  let service: VehicleService;
  
  // Create a fresh service instance before each test
  beforeEach(() => {
    service = new VehicleService();
    jest.clearAllMocks();  // Clear mock call history
  });

  describe('getAll', () => {
    it('should return all vehicles', async () => {
      // Arrange: Set up mock data
      const mockVehicles = [
        {
          id: '123',
          make: 'Toyota',
          model: 'Camry',
          year: 2020,
          mileage: 45000,
          status: 'active',
          created_at: '2024-01-01',
          updated_at: '2024-01-01'
        }
      ];

      // Mock the Supabase query chain
      const mockSelect = jest.fn().mockReturnThis();
      const mockOrder = jest.fn().mockResolvedValue({
        data: mockVehicles,
        error: null
      });

      (supabase.from as jest.Mock).mockReturnValue({
        select: mockSelect,
        order: mockOrder
      });

      // Act: Call the method we're testing
      const result = await service.getAll();

      // Assert: Check the results
      expect(supabase.from).toHaveBeenCalledWith('vehicles');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockOrder).toHaveBeenCalledWith('created_at', { ascending: false });
      expect(result).toEqual(mockVehicles);
    });

    it('should throw error when database fails', async () => {
      // Arrange: Mock a database error
      const mockError = new Error('Database connection failed');
      
      const mockSelect = jest.fn().mockReturnThis();
      const mockOrder = jest.fn().mockResolvedValue({
        data: null,
        error: mockError
      });

      (supabase.from as jest.Mock).mockReturnValue({
        select: mockSelect,
        order: mockOrder
      });

      // Act & Assert: Expect the method to throw
      await expect(service.getAll()).rejects.toThrow('Failed to fetch vehicles');
    });
  });

  describe('getById', () => {
    it('should return vehicle when found', async () => {
      // Arrange
      const mockVehicle = {
        id: '123',
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        mileage: 45000,
        status: 'active' as const,
        created_at: '2024-01-01',
        updated_at: '2024-01-01'
      };

      const mockSelect = jest.fn().mockReturnThis();
      const mockEq = jest.fn().mockReturnThis();
      const mockSingle = jest.fn().mockResolvedValue({
        data: mockVehicle,
        error: null
      });

      (supabase.from as jest.Mock).mockReturnValue({
        select: mockSelect,
        eq: mockEq,
        single: mockSingle
      });

      // Act
      const result = await service.getById('123');

      // Assert
      expect(supabase.from).toHaveBeenCalledWith('vehicles');
      expect(mockEq).toHaveBeenCalledWith('id', '123');
      expect(result).toEqual(mockVehicle);
    });

    it('should return null when vehicle not found', async () => {
      // Arrange: Mock the "not found" error from Supabase
      const mockSelect = jest.fn().mockReturnThis();
      const mockEq = jest.fn().mockReturnThis();
      const mockSingle = jest.fn().mockResolvedValue({
        data: null,
        error: { code: 'PGRST116', message: 'No rows found' }
      });

      (supabase.from as jest.Mock).mockReturnValue({
        select: mockSelect,
        eq: mockEq,
        single: mockSingle
      });

      // Act
      const result = await service.getById('nonexistent');

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create vehicle and return it', async () => {
      // Arrange
      const newVehicleDto: CreateVehicleDto = {
        make: 'Tesla',
        model: 'Model 3',
        year: 2023,
        mileage: 5000,
        status: 'active'
      };

      const createdVehicle = {
        id: '456',
        ...newVehicleDto,
        created_at: '2024-11-20',
        updated_at: '2024-11-20'
      };

      const mockInsert = jest.fn().mockReturnThis();
      const mockSelect = jest.fn().mockReturnThis();
      const mockSingle = jest.fn().mockResolvedValue({
        data: createdVehicle,
        error: null
      });

      (supabase.from as jest.Mock).mockReturnValue({
        insert: mockInsert,
        select: mockSelect,
        single: mockSingle
      });

      // Act
      const result = await service.create(newVehicleDto);

      // Assert
      expect(supabase.from).toHaveBeenCalledWith('vehicles');
      expect(mockInsert).toHaveBeenCalledWith(newVehicleDto);
      expect(result).toEqual(createdVehicle);
    });
  });
});