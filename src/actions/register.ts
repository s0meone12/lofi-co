"use server"

import bcrypt from "bcryptjs"
import { headers } from "next/headers"
import { Prisma } from "@prisma/client"

import { db } from "@/lib/db"
import * as z from "zod"
import { RegisterSchema } from "@/schemas"
import { getUserByEmail } from "@/data/user"
import { clientIp, rateLimit } from "@/lib/rate-limit"

const EMAIL_IN_USE = { error: "Email already in use!" }

export const register = async (
    values: z.infer<typeof RegisterSchema>
): Promise<{ error?: string; success?: string }> => {
    const validatedField = RegisterSchema.safeParse(values);

    if(!validatedField.success){
        return {error: "Invalid fields!"};
    }

    if(!rateLimit(`register:${clientIp(await headers())}`, 5, 60 * 60 * 1000)){
        return {error: "Too many attempts. Please try again later."};
    }

    const {email, password, name} = validatedField.data;

    try {
        if(await getUserByEmail(email)){
            return EMAIL_IN_USE;
        }

        await db.user.create({
            data: {
                name,
                email,
                password: await bcrypt.hash(password, 10),
            },
        })
    } catch (error) {
        // Two sign-ups for the same address at the same moment
        if(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002"){
            return EMAIL_IN_USE;
        }
        console.error("Registration failed", error);
        return {error: "Something went wrong!"};
    }

    //todo: send verification token email

    return {
       success: "User created!"
    };
};
