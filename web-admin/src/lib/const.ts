export const MAP_ROLE = {
  admin: {
    name: "Admin",
    badgeVariant: "destructive",
  },
  teacher: {
    name: "Guru",
    badgeVariant: "default",
  },
  student: {
    name: "Siswa",
    badgeVariant: "outline",
  },
} as const;

export const SCHOOL_TYPES = {
  "Secondary School": {
    name: "SD",
    badgeVariant: "default",
  },
  "Junior High School": {
    name: "SMP",
    badgeVariant: "secondary",
  },
  "Senior High School": {
    name: "SMA",
    badgeVariant: "outline",
  },
} as const;
