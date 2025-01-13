import axios from 'axios';
import Auth from './Auth';

interface ApiResponse<T = any> {
  message: T;
}

export async function frappePost<T = any>(
  endpoint: string,
  data: any
): Promise<ApiResponse<T>> {
  try {
    const response = await axios.post<ApiResponse<T>>(
      `/api/method/${endpoint}`,
      data,
      {
        headers: Auth.getHeaders()
      }
    );
    return response.data;
  } catch (error) {
    console.error(`API call failed (${endpoint}):`, error);
    throw error;
  }
}

export async function frappeGet<T = any>(
  endpoint: string,
  params?: Record<string, any>
): Promise<ApiResponse<T>> {
  try {
    const response = await axios.get<ApiResponse<T>>(
      `/api/method/${endpoint}`,
      {
        params,
        headers: Auth.getHeaders()
      }
    );
    return response.data;
  } catch (error) {
    console.error(`API call failed (${endpoint}):`, error);
    throw error;
  }
}
