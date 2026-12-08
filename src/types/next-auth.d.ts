import "next-auth";

declare module "next-auth" {
  interface User {
    role: "ADMIN" | "HOD" | "FACULTY" | "STUDENT";
    institutionId: string;
    departmentId: string | null;
    sessionVersion: number;
  }
  interface Session {
    user: User;
  }
}
