import NextAuth from "next-auth";
import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { isEmailBlocked } from "@/lib/auth/deleted-emails";
import { isGoogleAuthEnabled } from "@/lib/auth/config";
import { applyTwoFactorFlags } from "@/lib/auth/session-flags";
import {
  ensureAccountPixelAvatar,
  findAccountByEmail,
  findAccountById,
  upsertGoogleAccount,
} from "@/lib/auth/users";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const providers: NextAuthConfig["providers"] = [
  Credentials({
    name: "Email and password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const parsed = credentialsSchema.safeParse(credentials);
      if (!parsed.success) {
        return null;
      }

      if (await isEmailBlocked(parsed.data.email)) {
        return null;
      }

      const account = await findAccountByEmail(parsed.data.email);
      if (!account?.password_hash) {
        return null;
      }

      const valid = await bcrypt.compare(
        parsed.data.password,
        account.password_hash,
      );
      if (!valid) {
        return null;
      }

      const image = await ensureAccountPixelAvatar(account.id);
      return {
        id: account.id,
        email: account.email,
        name: account.display_name ?? account.email,
        image,
      };
    },
  }),
];

if (isGoogleAuthEnabled()) {
  providers.unshift(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
  );
}

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  providers,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/sign-in",
  },
  callbacks: {
    async signIn({ account, profile, user }) {
      const email =
        (account?.provider === "google" &&
          typeof profile?.email === "string" &&
          profile.email) ||
        (typeof user?.email === "string" ? user.email : undefined);

      if (email && (await isEmailBlocked(email))) {
        return "/sign-in?error=EmailBlocked";
      }

      if (account?.provider === "google" && profile) {
        const googleEmail =
          typeof profile.email === "string" ? profile.email : undefined;
        const sub = account.providerAccountId;
        if (!googleEmail || !sub) {
          return false;
        }
        await upsertGoogleAccount({
          email: googleEmail,
          googleId: sub,
          displayName:
            typeof profile.name === "string" ? profile.name : null,
        });
      }
      return true;
    },
    async jwt({ token, user, account, trigger, session }) {
      if (trigger === "update" && session) {
        const patch = session as {
          twoFactorPassed?: boolean;
          twoFactorRequired?: boolean;
        };
        if (patch.twoFactorPassed === true) {
          token.twoFactorPassed = true;
          token.twoFactorRequired = false;
        }
        if (patch.twoFactorRequired === false) {
          token.twoFactorRequired = false;
        }
      }

      if (account?.provider === "google") {
        const email =
          (typeof token.email === "string" && token.email) ||
          (typeof user?.email === "string" ? user.email : undefined);
        if (email) {
          const row = await findAccountByEmail(email);
          if (row) {
            token.sub = row.id;
            token.email = row.email;
            token.name = row.display_name ?? row.email;
            token.picture = await ensureAccountPixelAvatar(row.id);
            applyTwoFactorFlags(token, row);
          }
        }
      } else if (user?.id && account?.provider === "credentials") {
        token.sub = user.id;
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
        const row = await findAccountById(user.id);
        if (row) {
          token.picture = await ensureAccountPixelAvatar(row.id);
        }
        applyTwoFactorFlags(token, row);
      }

      if (token.sub) {
        const picture =
          typeof token.picture === "string" ? token.picture : undefined;
        const needsPixel =
          !picture || !picture.startsWith("/assets/pixel-avatars/");
        if (needsPixel) {
          token.picture = await ensureAccountPixelAvatar(token.sub);
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        const row = await findAccountById(token.sub);
        if (row) {
          session.user.email = row.email;
          session.user.name = row.display_name ?? row.email;
          session.user.image = await ensureAccountPixelAvatar(row.id);
        }
        session.twoFactorRequired = Boolean(
          token.twoFactorRequired && !token.twoFactorPassed,
        );
      }
      return session;
    },
  },
  trustHost: true,
});