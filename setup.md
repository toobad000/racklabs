Setup Guide

1. Environment Preparation
Ensure you have Node.js installed (v18 or higher recommended). Open your terminal in the directory where you saved Configurator.jsx and server.js.

2. Project Initialization
Run the following commands to initialize the React frontend and install all required dependencies:

# Initialize Vite project
npm create vite@latest . -- --template react

# Install 3D rendering and state management libraries
npm install @react-three/fiber @react-three/drei three zustand

# Move your files into the project structure
mv Configurator.jsx src/
# (Optional: If using the backend for data persistence)
npm install express cors

# Update entry point to point to the Configurator
sed -i 's/App/ConfiguratorApp/g' src/main.jsx
sed -i 's/.\/App.jsx/.\/Configurator.jsx/g' src/main.jsx

# Build the project for production
npm run build

npm install express cors
node server.js