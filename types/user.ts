type University = {
  id: string;
  name: string;
};

type Campus = {
  id: string;
  university_id: string;
  name: string;
};

type User = {
  id: string;
  university_id: string;
  campus_id: string;
  email: string;
  name: string;
  avatar_url: string;
  is_admin: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export { University, Campus, User };
