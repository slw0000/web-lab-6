import { getJavaJson } from "../clients/javaApi.js";
import { HttpError } from "../errors/HttpError.js";
import { parseAuthToken } from "../validation/wsAuth.js";

import { jwtDecode } from "jwt-decode";

export async function getAdminToken(message: string): Promise<number | null> {
    const token = parseAuthToken(message);
    if (token === null) return null;

    let user: unknown;

    try {
        user = await getJavaJson(
            "auth/me",
            `Bearer ${token}`,
            new URLSearchParams(),
        );
    } catch (error) {
        if (
            error instanceof HttpError &&
            [401, 403, 404].includes(error.status)
        ) {
            return null;
        }
        throw error;
    }

    if (
        typeof user !== "object" ||
        user === null ||
        !("role" in user) ||
        user.role !== "ADMIN"
    ) {
        return null;
    }

    try {
        const { exp } = jwtDecode(token);

        return typeof exp === "number" && Number.isFinite(exp)
            ? exp * 1000
            : null;
    } catch {
        return null;
    }
}
