// const API_BASE_URL = 'http://localhost:3000/api';
const API_BASE_URL = 'https://api.memarijatiyayuva.live/api';

// Token management
export const tokenManager = {
  getToken: (): string | null => {
    return localStorage.getItem('jwt_token');
  },
  
  setToken: (token: string): void => {
    localStorage.setItem('jwt_token', token);
  },
  
  removeToken: (): void => {
    localStorage.removeItem('jwt_token');
  },
  
  getRole: (): string | null => {
    return localStorage.getItem('user_role');
  },
  
  setRole: (role: string): void => {
    localStorage.setItem('user_role', role);
  },
  
  removeRole: (): void => {
    localStorage.removeItem('user_role');
  },
  
  clearAll: (): void => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user_role');
  }
};

// API Response types
export interface SignupResponse {
  success: boolean;
  message: string;
}

export interface LoginResponse {
  success: boolean;
  jwt_token: string;
  role: string;
}

export interface LogoutResponse {
  success: boolean;
  message: string;
}

export interface DashboardSummaryResponse {
  success: boolean;
  data: {
    totalBranches: number;
    totalStudents: number;
    totalStaff: number;
    todayAttendancePercentage: number;
    totalMonthlyIncome: number;
    totalDueAmount: number;
    inactiveBranches: number;
    blockedAdmins: number;
  };
}

// Branch Types
export interface BranchAddress {
  areaname: string;
  city: string;
  pincode: string;
  location: {
    latitude: number;
    longitude: number;
  };
}

export interface Branch {
  _id: string;
  name: string;
  code: string;
  addresses: BranchAddress[];
  contactNumber: string;
  status: 'ACTIVE' | 'LOCKED';
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBranchRequest {
  name: string;
  code: string;
  addresses: BranchAddress[];
  contactNumber: string;
}

export interface UpdateBranchRequest {
  name?: string;
  contactNumber?: string;
  status?: 'ACTIVE' | 'LOCKED';
}

export interface BranchResponse {
  success: boolean;
  data: Branch;
  message?: string;
}

export interface BranchListResponse {
  success: boolean;
  data: Branch[];
}

// Branch Admin Types
export interface BranchAdmin {
  _id: string;
  name: string;
  email: string;
  role: string;
  branchId: string | Branch;
  isActive: boolean;
  originalPassword?: string;
}

export interface CreateBranchAdminRequest {
  name: string;
  email: string;
  password: string;
  branchId: string;
}

export interface UpdateBranchAdminRequest {
  name?: string;
  email?: string;
  branchId?: string;
  isActive?: boolean;
}

export interface BranchAdminResponse {
  success: boolean;
  data: BranchAdmin;
  message?: string;
}

export interface BranchAdminListResponse {
  success: boolean;
  data: BranchAdmin[];
}

export interface ResetPasswordRequest {
  password: string;
}

// Course Types
export interface Course {
  _id: string;
  name: string;
  description: string;
  duration: string;
  courseCategory: 'Basic' | 'Advanced' | 'Diploma';
  courseFees: number;
  admissionFees: number;
  monthlyFees: number;
  imageUrl?: string;
  pdfUrl?: string;
  isActive: boolean;
  createdBy: 'SUPER_ADMIN' | 'ADMIN';
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCourseRequest {
  name: string;
  description: string;
  duration: string;
  courseCategory: 'Basic' | 'Advanced' | 'Diploma';
  courseFees: number;
  admissionFees: number;
  monthlyFees: number;
  image?: File;
  pdf?: File;
}

export interface UpdateCourseRequest {
  name?: string;
  description?: string;
  duration?: string;
  courseCategory?: 'Basic' | 'Advanced' | 'Diploma';
  courseFees?: number;
  admissionFees?: number;
  monthlyFees?: number;
  isActive?: boolean;
  image?: File;
  pdf?: File;
}

export interface CourseResponse {
  success: boolean;
  message?: string;
  data: Course;
}

export interface CourseListResponse {
  success: boolean;
  data: Course[];
}

// API request helper
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = tokenManager.getToken();
  
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {}),
  };

  // Only set Content-Type for JSON requests (not for FormData)
  // Browser will automatically set Content-Type with boundary for FormData
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    // Try to parse error as JSON, but handle cases where it might not be JSON
    let errorMessage = 'An error occurred';
    try {
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.error || `HTTP error! status: ${response.status}`;
      } else {
        const text = await response.text();
        errorMessage = text || `HTTP error! status: ${response.status}`;
      }
    } catch (parseError) {
      errorMessage = `HTTP error! status: ${response.status}`;
    }
    throw new Error(errorMessage);
  }

  // Parse response as JSON
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return response.json();
  } else {
    // If response is not JSON, try to parse as text first
    const text = await response.text();
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new Error('Invalid response format');
    }
  }
}

// Super Admin API functions
export const superAdminAPI = {
  // Signup
  signup: async (name: string, email: string, password: string): Promise<SignupResponse> => {
    return apiRequest<SignupResponse>('/super-admin/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },

  // Login
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await apiRequest<LoginResponse>('/super-admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    // Store token and role in localStorage
    if (response.success && response.jwt_token) {
      tokenManager.setToken(response.jwt_token);
      tokenManager.setRole(response.role);
    }
    
    return response;
  },

  // Logout
  logout: async (): Promise<LogoutResponse> => {
    const response = await apiRequest<LogoutResponse>('/super-admin/logout', {
      method: 'POST',
    });
    
    // Clear token and role from localStorage
    if (response.success) {
      tokenManager.clearAll();
    }
    
    return response;
  },

  // Dashboard Summary
  getDashboardSummary: async (): Promise<DashboardSummaryResponse> => {
    return apiRequest<DashboardSummaryResponse>('/super-admin/dashboard/summary', {
      method: 'GET',
    });
  },
};

// Branch Management API
export const branchAPI = {
  // Create Branch
  createBranch: async (data: CreateBranchRequest): Promise<BranchResponse> => {
    return apiRequest<BranchResponse>('/super-admin/branches', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // List Branches
  listBranches: async (): Promise<BranchListResponse> => {
    return apiRequest<BranchListResponse>('/super-admin/branches', {
      method: 'GET',
    });
  },

  // Update Branch
  updateBranch: async (id: string, data: UpdateBranchRequest): Promise<BranchResponse> => {
    return apiRequest<BranchResponse>(`/super-admin/branches/${id}/update`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Lock Branch
  lockBranch: async (id: string): Promise<BranchResponse> => {
    return apiRequest<BranchResponse>(`/super-admin/branches/${id}/lock`, {
      method: 'POST',
    });
  },

  // Unlock Branch
  unlockBranch: async (id: string): Promise<BranchResponse> => {
    return apiRequest<BranchResponse>(`/super-admin/branches/${id}/unlock`, {
      method: 'POST',
    });
  },

  // Soft Delete Branch
  softDeleteBranch: async (id: string): Promise<BranchResponse> => {
    return apiRequest<BranchResponse>(`/super-admin/branches/${id}/soft-delete`, {
      method: 'POST',
    });
  },

  // Hard Delete Branch
  deleteBranch: async (id: string): Promise<{ success: boolean; message: string }> => {
    return apiRequest<{ success: boolean; message: string }>(`/super-admin/branches/${id}/delete`, {
      method: 'POST',
    });
  },
};

// Branch Admin Management API
export const branchAdminAPI = {
  // Create Branch Admin
  createBranchAdmin: async (data: CreateBranchAdminRequest): Promise<BranchAdminResponse> => {
    return apiRequest<BranchAdminResponse>('/super-admin/branch-admins', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Get All Branch Admins
  listBranchAdmins: async (branchId?: string): Promise<BranchAdminListResponse> => {
    const url = branchId 
      ? `/super-admin/branch-admins?branchId=${branchId}`
      : '/super-admin/branch-admins';
    return apiRequest<BranchAdminListResponse>(url, {
      method: 'GET',
    });
  },

  // Update Branch Admin
  updateBranchAdmin: async (id: string, data: UpdateBranchAdminRequest): Promise<BranchAdminResponse> => {
    return apiRequest<BranchAdminResponse>(`/super-admin/branch-admins/${id}/update`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Block Branch Admin
  blockBranchAdmin: async (id: string): Promise<BranchAdminResponse> => {
    return apiRequest<BranchAdminResponse>(`/super-admin/branch-admins/${id}/block`, {
      method: 'POST',
    });
  },

  // Unblock Branch Admin
  unblockBranchAdmin: async (id: string): Promise<BranchAdminResponse> => {
    return apiRequest<BranchAdminResponse>(`/super-admin/branch-admins/${id}/unblock`, {
      method: 'POST',
    });
  },

  // Delete Branch Admin
  deleteBranchAdmin: async (id: string): Promise<{ success: boolean; message: string }> => {
    return apiRequest<{ success: boolean; message: string }>(`/super-admin/branch-admins/${id}/delete`, {
      method: 'POST',
    });
  },

  // Reset Branch Admin Password
  resetPassword: async (id: string, password: string): Promise<{ success: boolean; message: string }> => {
    return apiRequest<{ success: boolean; message: string }>(`/super-admin/branch-admins/${id}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  },
};

// Course Management API
export const courseAPI = {
  // Create Course
  createCourse: async (data: CreateCourseRequest): Promise<CourseResponse> => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    formData.append('duration', data.duration);
    formData.append('courseCategory', data.courseCategory);
    formData.append('courseFees', data.courseFees.toString());
    formData.append('admissionFees', data.admissionFees.toString());
    formData.append('monthlyFees', data.monthlyFees.toString());
    
    if (data.image) {
      formData.append('image', data.image);
    }
    if (data.pdf) {
      formData.append('pdf', data.pdf);
    }

    return apiRequest<CourseResponse>('/super-admin/master/courses', {
      method: 'POST',
      body: formData,
    });
  },

  // Get All Courses
  listCourses: async (): Promise<CourseListResponse> => {
    return apiRequest<CourseListResponse>('/super-admin/master/courses', {
      method: 'GET',
    });
  },

  // Update Course
  updateCourse: async (id: string, data: UpdateCourseRequest): Promise<CourseResponse> => {
    const formData = new FormData();
    
    if (data.name) formData.append('name', data.name);
    if (data.description) formData.append('description', data.description);
    if (data.duration) formData.append('duration', data.duration);
    if (data.courseCategory) formData.append('courseCategory', data.courseCategory);
    if (data.courseFees !== undefined) formData.append('courseFees', data.courseFees.toString());
    if (data.admissionFees !== undefined) formData.append('admissionFees', data.admissionFees.toString());
    if (data.monthlyFees !== undefined) formData.append('monthlyFees', data.monthlyFees.toString());
    if (data.isActive !== undefined) formData.append('isActive', data.isActive.toString());
    
    if (data.image) {
      formData.append('image', data.image);
    }
    if (data.pdf) {
      formData.append('pdf', data.pdf);
    }

    return apiRequest<CourseResponse>(`/super-admin/master/courses/${id}/update`, {
      method: 'POST',
      body: formData,
    });
  },

  // Delete Course
  deleteCourse: async (id: string): Promise<{ success: boolean; message: string }> => {
    return apiRequest<{ success: boolean; message: string }>(`/super-admin/master/courses/${id}/delete`, {
      method: 'POST',
    });
  },

  // Approve Course
  approveCourse: async (id: string): Promise<CourseResponse> => {
    return apiRequest<CourseResponse>(`/super-admin/master/courses/${id}/approve`, {
      method: 'POST',
    });
  },
};
