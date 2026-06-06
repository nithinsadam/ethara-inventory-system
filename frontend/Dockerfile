# --- Build Stage ---
FROM node:18-alpine AS build

WORKDIR /app

# Copy dependency configs
COPY package.json package-lock.json* ./

# Install npm dependencies
RUN npm install

# Copy source code
COPY . .

# Set default API URL build argument (can be overridden during build)
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}

# Compile React application to static assets (dist/ folder)
RUN npm run build

# --- Production Stage ---
FROM nginx:stable-alpine

# Copy static assets from build stage to Nginx server root
COPY --from=build /app/dist /usr/share/nginx/html

# Expose port 80 for serving the website
EXPOSE 80

# Run Nginx in the foreground
CMD ["nginx", "-g", "daemon off;"]
