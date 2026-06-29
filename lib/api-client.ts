const API_URL =
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://127.0.0.1:3001";

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_URL) {
    this.baseUrl = baseUrl;
  }

  private normalizeRecord<T>(value: T): T {
    if (Array.isArray(value)) {
      return value.map((item) => this.normalizeRecord(item)) as T;
    }

    if (value && typeof value === "object") {
      const record = value as Record<string, unknown>;
      const resourceId = record.id ? String(record.id) : "";
      const appId = record.$id ? String(record.$id) : resourceId;

      return {
        ...record,
        ...(resourceId ? { id: resourceId } : {}),
        ...(appId ? { $id: appId } : {}),
      } as T;
    }

    return value;
  }

  private async resolveResourceId(collection: string, id: string): Promise<string> {
    const records = await this.get<Record<string, unknown>[]>(
      `/${collection}?$id=${encodeURIComponent(id)}`
    );

    const record = records[0];

    if (record?.id) {
      return String(record.id);
    }

    return id;
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const text = await response.text();

    if (!text) {
      return undefined as T;
    }

    return this.normalizeRecord(JSON.parse(text)) as T;
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint);
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify({
        ...data,
        id: data.id ?? data.$id,
      }),
    });
  }

  async put<T>(endpoint: string, id: string, data: any): Promise<T> {
    return this.request<T>(`${endpoint}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async delete(endpoint: string, id: string): Promise<void> {
    await this.request(`${endpoint}/${id}`, { method: "DELETE" });
  }

  // Collection helpers
  async getCollection<T>(collection: string): Promise<T[]> {
    return this.get(`/${collection}`);
  }

  async getItem<T>(collection: string, id: string): Promise<T> {
    const resourceId = await this.resolveResourceId(collection, id);
    return this.get(`/${collection}/${resourceId}`);
  }

  async createItem<T>(collection: string, data: any): Promise<T> {
    return this.post(`/${collection}`, data);
  }

  async updateItem<T>(collection: string, id: string, data: any): Promise<T> {
    const resourceId = await this.resolveResourceId(collection, id);
    return this.put(`/${collection}`, resourceId, data);
  }

  async deleteItem(collection: string, id: string): Promise<void> {
    const resourceId = await this.resolveResourceId(collection, id);
    return this.delete(`/${collection}`, resourceId);
  }
}

export const apiClient = new ApiClient();
