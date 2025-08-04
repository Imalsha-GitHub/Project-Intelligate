#!/bin/bash

echo "🔧 Fixing Project Intelligate TypeScript Issues..."

# Navigate to frontend directory
cd frontend

# Clear node modules and reinstall (force clean install)
echo "📦 Clearing and reinstalling dependencies..."
rm -rf node_modules
rm package-lock.json
npm install

# Clear TypeScript cache
echo "🧹 Clearing TypeScript cache..."
rm -rf .tsbuildinfo

# Restart TypeScript in VS Code
echo "🔄 Please restart VS Code or run 'TypeScript: Reload Projects' from Command Palette"

echo "✅ Setup complete!"
echo ""
echo "If TypeScript errors persist in VS Code:"
echo "1. Press Ctrl+Shift+P (Cmd+Shift+P on Mac)"
echo "2. Type 'TypeScript: Reload Projects'"
echo "3. Press Enter"
echo ""
echo "Or restart VS Code entirely."
