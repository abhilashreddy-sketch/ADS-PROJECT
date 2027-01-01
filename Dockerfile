# Multi-stage Dockerfile for Render — hosts BOTH React Frontend + Express API + C++17 Engine
FROM node:20-bookworm-slim AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM gcc:13-bookworm AS cpp-builder
WORKDIR /app/cpp-engine
COPY cpp-engine/ ./
RUN g++ -std=c++17 -O2 -static-libgcc -static-libstdc++ -I include src/main.cpp -o property_index \
 && g++ -std=c++17 -O2 -static-libgcc -static-libstdc++ -I include src/json_engine.cpp -o property_index_cli

FROM node:20-bookworm-slim AS runtime
WORKDIR /app
COPY --from=cpp-builder /app/cpp-engine/property_index /app/cpp-engine/build/property_index
COPY --from=cpp-builder /app/cpp-engine/property_index_cli /app/cpp-engine/build/property_index_cli
COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist

# Copy actual C++17 source files so the live C++ Code Explorer reads real repository code
COPY cpp-engine/include /app/cpp-engine/include
COPY cpp-engine/src /app/cpp-engine/src
COPY cpp-engine/tests /app/cpp-engine/tests
COPY cpp-contributions /app/cpp-contributions

WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci --omit=dev
COPY backend/src ./src
COPY backend/data ./data

ENV NODE_ENV=production
ENV PORT=10000
ENV PROPERTY_INDEX_EXE=/app/cpp-engine/build/property_index
ENV PROPERTY_INDEX_CLI_EXE=/app/cpp-engine/build/property_index_cli

EXPOSE 10000
CMD ["npm", "start"]
