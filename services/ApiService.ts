import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://sinobot.x10.mx/backend';

interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

class ApiService {
  private async getAuthHeaders(): Promise<Record<string, string>> {
    const token = await AsyncStorage.getItem('auth_token');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${API_BASE_URL}${endpoint}`;
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(url, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API Request Error:', error);
      return {
        success: false,
        message: 'Network error occurred',
      };
    }
  }

  // Authentication
  async register(userData: {
    name: string;
    phone_number: string;
    email: string;
    password: string;
    user_type: 'buyer' | 'transporter';
  }): Promise<ApiResponse> {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async verifyOTP(email: string, otp_code: string): Promise<ApiResponse> {
    return this.request('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp_code }),
    });
  }

  async resendOTP(email: string): Promise<ApiResponse> {
    return this.request('/api/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async login(email: string, password: string): Promise<ApiResponse> {
    const response = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.success && response.data?.token) {
      await AsyncStorage.setItem('auth_token', response.data.token);
      await AsyncStorage.setItem('user_data', JSON.stringify(response.data.user));
    }

    return response;
  }

  async logout(): Promise<void> {
    await AsyncStorage.removeItem('auth_token');
    await AsyncStorage.removeItem('user_data');
  }

  async getProfile(): Promise<ApiResponse> {
    return this.request('/api/auth/profile');
  }

  async updateProfile(profileData: {
    name: string;
    phone_number: string;
    location?: string;
  }): Promise<ApiResponse> {
    return this.request('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  // Materials
  async getMaterials(): Promise<ApiResponse> {
    return this.request('/api/materials/list');
  }

  async getTransportersByMaterial(
    materialId: number,
    lat?: number,
    lon?: number,
    radius?: number
  ): Promise<ApiResponse> {
    const params = new URLSearchParams({
      material_id: materialId.toString(),
    });
    
    if (lat && lon) {
      params.append('lat', lat.toString());
      params.append('lon', lon.toString());
    }
    
    if (radius) {
      params.append('radius', radius.toString());
    }

    return this.request(`/api/materials/transporters?${params.toString()}`);
  }

  // Transporter
  async createTransporterProfile(profileData: {
    company_name: string;
    materials_offered: string[];
    truck_plate_number: string;
    truck_capacity: number;
    lat: number;
    lon: number;
  }): Promise<ApiResponse> {
    return this.request('/api/transporter/profile', {
      method: 'POST',
      body: JSON.stringify(profileData),
    });
  }

  async getTransporterProfile(): Promise<ApiResponse> {
    return this.request('/api/transporter/profile');
  }

  async updateTransporterAvailability(isAvailable: boolean): Promise<ApiResponse> {
    return this.request('/api/transporter/availability', {
      method: 'PUT',
      body: JSON.stringify({ is_available: isAvailable }),
    });
  }

  // Vehicles
  async addVehicle(vehicleData: {
    vehicle_type: string;
    model: string;
    description: string;
    rental_rate: number;
    image_url?: string;
  }): Promise<ApiResponse> {
    return this.request('/api/vehicles/add', {
      method: 'POST',
      body: JSON.stringify(vehicleData),
    });
  }

  async getVehicles(filters?: {
    vehicle_type?: string;
    max_rate?: number;
    lat?: number;
    lon?: number;
    radius?: number;
  }): Promise<ApiResponse> {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, value.toString());
        }
      });
    }

    const queryString = params.toString();
    return this.request(`/api/vehicles/list${queryString ? `?${queryString}` : ''}`);
  }

  // Orders
  async createMaterialOrder(orderData: {
    material_id: number;
    transporter_id: number;
    quantity: number;
    delivery_location: string;
    delivery_notes?: string;
    expected_price?: number;
  }): Promise<ApiResponse> {
    return this.request('/api/orders/materials/create', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async createRentalOrder(orderData: {
    vehicle_id: number;
    start_date: string;
    end_date: string;
    pickup_location: string;
    rental_notes?: string;
  }): Promise<ApiResponse> {
    return this.request('/api/orders/rentals/create', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async getMaterialOrders(): Promise<ApiResponse> {
    return this.request('/api/orders/materials/list');
  }

  async getRentalOrders(): Promise<ApiResponse> {
    return this.request('/api/orders/rentals/list');
  }

  async acceptMaterialOrder(orderId: number, price: number): Promise<ApiResponse> {
    return this.request('/api/orders/materials/accept', {
      method: 'PUT',
      body: JSON.stringify({ order_id: orderId, price_etb: price }),
    });
  }

  async acceptRentalOrder(orderId: number): Promise<ApiResponse> {
    return this.request('/api/orders/rentals/accept', {
      method: 'PUT',
      body: JSON.stringify({ order_id: orderId }),
    });
  }

  // Transactions
  async uploadPaymentProof(
    transactionId: number,
    base64Image: string
  ): Promise<ApiResponse> {
    return this.request('/api/transactions/upload-proof', {
      method: 'POST',
      body: JSON.stringify({
        transaction_id: transactionId,
        proof_image: base64Image
      }),
    });
  }

  async getTransactions(): Promise<ApiResponse> {
    return this.request('/api/transactions/list');
  }
}

export default new ApiService();
