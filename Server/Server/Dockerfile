# Use an official Node.js runtime as the base image
FROM node:22-alpine
# Set the working directory inside the container
WORKDIR /usr/src/app
# Copy package files and install dependencies
COPY package*.json ./
RUN npm install --only=production
# Copy the rest of your application source code
COPY . .
# Install PM2 globally
RUN npm install -g pm2
# Expose the port your app runs on (e.g., 5000)
EXPOSE 5000
# Use PM2 to start your application
CMD ["pm2-runtime", "start", "ecosystem.config.js"]