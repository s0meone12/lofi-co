import { db } from "@/lib/db";

// Database errors are left to the caller, so an outage is not reported as a missing user
export const getUserByEmail = async (email: string) => {
    const normalized = email.trim().toLowerCase();

    const user = await db.user.findUnique({
        where: {email: normalized}
    })
    if(user) return user;

    // Accounts created before emails were lowercased may be stored in mixed case
    const [match] = await db.$queryRaw<{id: string}[]>`
        SELECT id FROM users WHERE lower(email) = ${normalized} LIMIT 1
    `;
    return match ? db.user.findUnique({where: {id: match.id}}) : null;
}
