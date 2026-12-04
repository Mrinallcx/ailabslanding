import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    twoFactorRequired?: boolean;
    twoFactorPassed?: boolean;
    user: {
      id: string;
      email?: string | null;
      name?: string | null;
      image?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    sub: string;
    twoFactorRequired?: boolean;
    twoFactorPassed?: boolean;
  }
}