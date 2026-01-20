type University = {
  id: string;
  name: string;
};

type Campus = {
  id: string;
  university_id: string;
  name: string;
};

export type { University, Campus };
