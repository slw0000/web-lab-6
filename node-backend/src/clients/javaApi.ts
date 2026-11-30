import { HttpError } from "../errors/HttpError.js";

const javaApi = process.env.JAVA_API_BASE_URL ?? "http://localhost:8080/api/";

export async function getJavaJson(
    path: string,
    authorization: string,
    query: URLSearchParams,
): Promise<unknown> {
    const url = new URL(path, javaApi);
    url.search = query.toString();

    try {
        const response = await fetch(url, {
            headers: {
                Authorization: authorization,
                Accept: "application/json",
            },
            signal: AbortSignal.timeout(3000),
        });

        if (!response.ok) {
            await response.body?.cancel();

            if (response.status >= 400 && response.status < 500) {
                throw new HttpError(
                    response.status,
                    "Java rejected the request",
                );
            }

            throw new HttpError(502, "Java returned an unexpected response");
        }

        return await response.json();
    } catch (error) {
        if (error instanceof HttpError) throw error;
        throw new HttpError(502, "Java API unavailable", { cause: error });
    }
}
