import { CredentialsSignin, type NextAuthConfig } from "next-auth";

import bcrypt from "bcryptjs"
import Credentials from "next-auth/providers/credentials"
import GitHub from "next-auth/providers/github"
import Google from "next-auth/providers/google"

import { LoginSchema } from "./schemas";
import { getUserByEmail } from "./data/user";
import { clientIp, rateLimit } from "./lib/rate-limit";

export class TooManyAttempts extends CredentialsSignin {
    code = "rate_limited";
}

const WINDOW_MS = 15 * 60 * 1000;

export default {
    pages: {
        signIn: "/login",
        error: "/login",
    },
    providers: [
        // OAuth buttons appear only for providers that are configured
        ...(process.env.AUTH_GOOGLE_ID ? [Google] : []),
        ...(process.env.AUTH_GITHUB_ID ? [GitHub] : []),
        Credentials({
            // The limit lives here because this also covers direct POSTs to the auth API
            async authorize(credentials, request) {
                const validatedFields = LoginSchema.safeParse(credentials)

                if(validatedFields.success){
                    const {email, password} = validatedFields.data;
                    const ip = clientIp(request.headers);

                    if(!rateLimit(`login:${ip}`, 30, WINDOW_MS) ||
                       !rateLimit(`login:${ip}:${email}`, 10, WINDOW_MS)) {
                        throw new TooManyAttempts();
                    }

                    const user = await getUserByEmail(email)

                    if(!user || !user.password) {
                        return null;
                    }

                    const passwordMatched = await bcrypt.compare(password, user.password);

                    if(passwordMatched) return user;
                }

                return null;
            }
        })
    ],
} satisfies NextAuthConfig
