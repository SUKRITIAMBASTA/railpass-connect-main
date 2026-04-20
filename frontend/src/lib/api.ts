const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

type FetchOptions = RequestInit & {
  token?: string;
};

async function apiFetch(endpoint: string, options: FetchOptions = {}) {
  const { token, ...init } = options;
  
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (token) {
    console.log(`[API] ${init.method || 'GET'} ${endpoint} (Auth)`);
    headers.set("Authorization", `Bearer ${token}`);
  } else {
    console.log(`[API] ${init.method || 'GET'} ${endpoint}`);
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      const errorData = await response.json().catch(() => ({}));
      console.warn(`[API] 401 Unauthorized at ${endpoint}. Raw:`, response);
      
      const isAuthEndpoint = endpoint.includes("/auth/login") || endpoint.includes("/auth/signup");
      
      // If we get a 401 on a non-auth endpoint, it means our token is stale/invalid
      if (typeof window !== "undefined" && !isAuthEndpoint) {
        console.warn("[API] Session invalid. Broadcasting unauthorized event...");
        window.dispatchEvent(new CustomEvent("auth-unauthorized", { detail: { endpoint } }));
      }
      
      throw new Error(errorData.message || "Session expired or unauthorized");
    }
    
    // Detailed error logging for other status codes
    const errorBody = await response.json().catch(() => ({ message: "Internal Server Error" }));
    console.error(`[API ERROR] Status: ${response.status} | Endpoint: ${endpoint}`, errorBody);
    throw new Error(errorBody.message || `Request failed with status ${response.status}`);
  }

  return response.json();
}

export const api = {
  auth: {
    login: (data: any) => apiFetch("/auth/login", { method: "POST", body: JSON.stringify(data) }),
    signup: (data: any) => apiFetch("/auth/signup", { method: "POST", body: JSON.stringify(data) }),
  },
  trains: {
    getAll: (token: string, date?: string, from?: string, to?: string) => 
      apiFetch(`/trains?${new URLSearchParams({ 
        ...(date && { date }), 
        ...(from && { from }), 
        ...(to && { to }) 
      }).toString()}`, {
        headers: { "Authorization": `Bearer ${token}` }
      }),
    getById: (id: string, token?: string) => apiFetch(`/trains/${id}`, { token }),
    create: (data: any, token: string) => apiFetch("/trains", { method: "POST", body: JSON.stringify(data), token }),
    update: (id: string, data: any, token: string) => apiFetch(`/trains/${id}`, { method: "PUT", body: JSON.stringify(data), token }),
    delete: (id: string, token: string) => apiFetch(`/trains/${id}`, { method: "DELETE", token }),
  },
  coaches: {
    getByTrain: (trainId: string, token?: string) => apiFetch(`/coaches/train/${trainId}`, { token }),
    create: (trainId: string, data: any, token: string) => apiFetch(`/coaches/train/${trainId}`, { method: "POST", body: JSON.stringify(data), token }),
    delete: (id: string, token: string) => apiFetch(`/coaches/${id}`, { method: "DELETE", token }),
  },
  bookings: {
    getMy: (token: string) => apiFetch("/bookings/my", { token }),
    getUpcoming: (token: string) => apiFetch("/bookings/upcoming", { token }),
    getPast: (token: string) => apiFetch("/bookings/past", { token }),
    create: (data: any, token: string) => apiFetch("/bookings", { method: "POST", body: JSON.stringify(data), token }),
    update: (id: string, data: any, token: string) => apiFetch(`/bookings/${id}`, { method: "PUT", body: JSON.stringify(data), token }),
    cancel: (id: string, token: string) => apiFetch(`/bookings/${id}/cancel`, { method: "POST", token }),
  },
  users: {
    getMe: (token: string) => apiFetch("/user/me", { token }),
    updateProfile: (data: any, token: string) => apiFetch("/user/me", { method: "PUT", body: JSON.stringify(data), token }),
  },
  public: {
    getPnrStatus: (pnr: string) => apiFetch(`/public/pnr/${pnr}`),
    getLiveStation: (code: string) => apiFetch(`/public/live/${code}`),
    getTrainRoute: (trainNo: string) => apiFetch(`/public/route/${trainNo}`),
    getMeals: () => apiFetch("/public/meals"),
    getStations: () => apiFetch("/public/stations"),
    getClasses: () => apiFetch("/public/classes"),
    getCategories: () => apiFetch("/public/categories"),
    getGenders: () => apiFetch("/public/genders"),
    getPriorities: () => apiFetch("/public/priorities"),
  },
};
