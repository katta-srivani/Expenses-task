import swaggerJsdoc from "swagger-jsdoc";
import { env } from "../config/env.js";

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Backend Intern Expense API",
      version: "1.0.0",
      description: "JWT authentication, role-based access, and expense CRUD APIs."
    },
    servers: [{ url: "http://localhost:5000/api/v1" }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" }
      },
      schemas: {
        AuthResponse: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            data: {
              type: "object",
              properties: {
                token: { type: "string" },
                user: { $ref: "#/components/schemas/User" }
              }
            }
          }
        },
        User: {
          type: "object",
          properties: {
            id: { type: "string" },
            name: { type: "string" },
            email: { type: "string" },
            role: { type: "string", enum: ["USER", "ADMIN"] },
            createdAt: { type: "string", format: "date-time" }
          }
        },
        Expense: {
          type: "object",
          properties: {
            id: { type: "string" },
            title: { type: "string" },
            description: { type: "string", nullable: true },
            amount: { type: "number", format: "float" },
            category: { type: "string" },
            expenseDate: { type: "string", format: "date-time" },
            ownerId: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" }
          }
        },
        Error: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string" },
            details: { type: "object" }
          }
        }
      }
    },
    paths: {
      "/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a user",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name", "email", "password"],
                  properties: {
                    name: { type: "string", example: "Asha Sharma" },
                    email: { type: "string", example: "asha@example.com" },
                    password: { type: "string", example: "Password@123" }
                  }
                }
              }
            }
          },
          responses: {
            201: { description: "Registered", content: { "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } } } },
            400: { description: "Validation failed" },
            409: { description: "Email already exists" }
          }
        }
      },
      "/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Login a user",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "password"],
                  properties: {
                    email: { type: "string", example: "admin@example.com" },
                    password: { type: "string", example: "Admin@12345" }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: "Logged in", content: { "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } } } },
            401: { description: "Invalid credentials" }
          }
        }
      },
      "/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Get current profile",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Current user" }, 401: { description: "Unauthorized" } }
        }
      },
      "/expenses": {
        get: {
          tags: ["Expenses"],
          summary: "List expenses",
          security: [{ bearerAuth: [] }],
          parameters: [
            { in: "query", name: "category", schema: { type: "string" } },
            { in: "query", name: "fromDate", schema: { type: "string", format: "date" } },
            { in: "query", name: "toDate", schema: { type: "string", format: "date" } },
            { in: "query", name: "page", schema: { type: "integer", default: 1 } },
            { in: "query", name: "limit", schema: { type: "integer", default: 10 } }
          ],
          responses: { 200: { description: "Expense list" }, 401: { description: "Unauthorized" } }
        },
        post: {
          tags: ["Expenses"],
          summary: "Create expense",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["title", "amount", "category"],
                  properties: {
                    title: { type: "string" },
                    description: { type: "string" },
                    amount: { type: "number" },
                    category: { type: "string" },
                    expenseDate: { type: "string", format: "date" }
                  }
                }
              }
            }
          },
          responses: { 201: { description: "Created" }, 400: { description: "Validation failed" } }
        }
      },
      "/expenses/{id}": {
        get: {
          tags: ["Expenses"],
          summary: "Get expense by id",
          security: [{ bearerAuth: [] }],
          parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" } }],
          responses: { 200: { description: "Expense" }, 404: { description: "Not found" } }
        },
        patch: {
          tags: ["Expenses"],
          summary: "Update expense",
          security: [{ bearerAuth: [] }],
          parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" } }],
          requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/Expense" } } } },
          responses: { 200: { description: "Updated" }, 404: { description: "Not found" } }
        },
        delete: {
          tags: ["Expenses"],
          summary: "Delete expense",
          security: [{ bearerAuth: [] }],
          parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" } }],
          responses: { 204: { description: "Deleted" }, 404: { description: "Not found" } }
        }
      },
      "/admin/users": {
        get: {
          tags: ["Admin"],
          summary: "List users, admin only",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Users" }, 403: { description: "Forbidden" } }
        }
      }
    }
  },
  apis: []
});
