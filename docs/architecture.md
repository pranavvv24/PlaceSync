# Architecture

The browser renders a React application. BrowserRouter maps `/` to DevelopmentStatusPage. Its useHealth hook sends a GET through a shared Axios instance. Cleanup cancels stale requests on unmount. The browser enforces CORS because the UI and API use different origins.

Spring Security checks the origin and route. HealthController maps HTTP to HealthService, whose immutable HealthResponse record defines the JSON contract. Spring serializes it, Axios parses it and React renders the resulting state. Cache-Control prevents stale status. The page checks on mount and manual retry only.

Boot starts a PostgreSQL connection pool. Flyway tracks migrations; Hibernate validates mappings. The liveness handler performs no SQL. A separate integration test queries PostgreSQL through the application datasource. This distinction lets operators isolate a database failure from a stopped HTTP server.

Future modules share a process and database so application and offer changes can use local transactions. Repositories encapsulate persistence. Services enforce rules and authorization; controllers validate DTOs. Introduce centralized domain error mapping with the first domain errors. Keep simulations pure by passing hypothetical inputs to the same rules as live evaluations.
