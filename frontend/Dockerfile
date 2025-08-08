# frontend/Dockerfile

# Use official Node.js 20 image
FROM node:20

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .


# Expose port 5173 for Vite dev server
EXPOSE 5173

# Run the Vite dev server
CMD ["npm", "run", "dev"]
