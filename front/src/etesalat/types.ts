export interface UserDto {
  id: string;
  full_name?: string;
  username?: string;
}

export interface PlanDto {
  id: string;
  name?: string;
  price?: number;
}

export interface OrderDto {
  id: string;
  user?: UserDto;
  plan?: PlanDto;
  is_active: boolean;
  start_plane_at?: string;
  end_plane_at?: string;
  created_at?: string;
}
