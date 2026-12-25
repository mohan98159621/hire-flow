import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import app from "./app.js";
import { authorizeRoles } from "./middleware/authorize-roles.js";
import { setAuthCookies } from "./utils/auth-cookies.js";
import { signupSchema } from "./validators/auth.validators.js";

async function withServer(run) {
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");

    try {
        const address = server.address();
        assert.ok(address && typeof address === "object");
        await run(`http://127.0.0.1:${address.port}`);
    } finally {
        await new Promise((resolve, reject) => {
            server.close((error) => error ? reject(error) : resolve());
        });
    }
}

test("GET /health returns a healthy response", async () => {
    await withServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/health`);
        assert.equal(response.status, 200);
        assert.equal(await response.text(), "Server is healthy");
    });
});

test("signup validates input and rejects client-supplied roles", async () => {
    await withServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/api/auth/signup`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
                name: "A",
                email: "not-an-email",
                role: "admin",
                password: "short",
                confirmPassword: "different"
            })
        });
        const result = await response.json();
        const fields = result.errors.map((error) => error.field);

        assert.equal(response.status, 400);
        assert.ok(fields.includes("name"));
        assert.ok(fields.includes("email"));
        assert.ok(fields.includes("role"));
        assert.ok(fields.includes("password"));
    });
});

test("signup rejects mismatched password confirmation", async () => {
    await withServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/api/auth/signup`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
                name: "HireFlow User",
                email: "user@example.com",
                role: "candidate",
                password: "valid-password",
                confirmPassword: "different-password"
            })
        });
        const result = await response.json();

        assert.equal(response.status, 400);
        assert.ok(result.errors.some((error) => error.field === "confirmPassword"));
    });
});

test("signup accepts candidate and recruiter roles but not admin", () => {
    const signup = {
        name: "HireFlow User",
        email: "user@example.com",
        password: "valid-password",
        confirmPassword: "valid-password"
    };

    assert.equal(signupSchema.safeParse({ ...signup, role: "candidate" }).success, true);
    assert.equal(signupSchema.safeParse({ ...signup, role: "recruiter" }).success, true);
    assert.equal(signupSchema.safeParse({ ...signup, role: "admin" }).success, false);
});

test("GET /api/auth/me requires an access cookie", async () => {
    await withServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/api/auth/me`);

        assert.equal(response.status, 401);
        assert.deepEqual(await response.json(), {
            message: "Authentication required"
        });
    });
});

test("refresh without a cookie returns no session", async () => {
    await withServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/api/auth/refresh`, {
            method: "POST"
        });

        assert.equal(response.status, 204);
    });
});

test("role authorization denies a candidate from admin-only routes", () => {
    let statusCode;
    let responseBody;
    let passedToNext = false;
    const response = {
        status(code) {
            statusCode = code;
            return this;
        },
        json(body) {
            responseBody = body;
            return this;
        }
    };

    authorizeRoles("admin")(
        { auth: { role: "candidate" } },
        response,
        () => {
            passedToNext = true;
        }
    );

    assert.equal(statusCode, 403);
    assert.deepEqual(responseBody, {
        message: "You are not allowed to perform this action"
    });
    assert.equal(passedToNext, false);
});

test("auth cookies are HttpOnly and refresh cookie is path-scoped", () => {
    const cookies = [];
    const response = {
        cookie(name, value, options) {
            cookies.push({ name, value, options });
        }
    };

    setAuthCookies(response, "access-token", "refresh-token");

    assert.equal(cookies.length, 2);
    assert.ok(cookies.every(({ options }) => options.httpOnly));
    assert.equal(cookies[0].options.path, "/");
    assert.equal(cookies[1].options.path, "/api/auth");
});
