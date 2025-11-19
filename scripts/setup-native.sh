#!/bin/bash

# This script helps set up the native iOS and Android folders for React Native CLI
# Run this script from the project root directory

echo "🚀 Setting up React Native CLI native folders..."

# Create a temporary directory
TEMP_DIR="temp_rn_project"

# Check if temp directory already exists
if [ -d "$TEMP_DIR" ]; then
  echo "⚠️  Temporary directory already exists. Removing..."
  rm -rf "$TEMP_DIR"
fi

echo "📦 Creating a temporary React Native project..."
npx react-native@0.73.2 init TempProject --version 0.73.2 --directory "$TEMP_DIR" --skip-install

# Check if iOS folder exists in the current project
if [ ! -d "ios" ]; then
  echo "📱 Copying iOS folder..."
  cp -r "$TEMP_DIR/ios" ./
  
  # Update iOS project name
  echo "🔧 Configuring iOS project name..."
  find ios -type f -name "*.pbxproj" -exec sed -i '' 's/TempProject/Dailer/g' {} +
  find ios -type f -name "*.plist" -exec sed -i '' 's/TempProject/Dailer/g' {} +
  
  # Rename iOS scheme folder if exists
  if [ -d "ios/TempProject" ]; then
    mv ios/TempProject ios/Dailer
  fi
  if [ -d "ios/TempProject.xcodeproj" ]; then
    mv ios/TempProject.xcodeproj ios/Dailer.xcodeproj
  fi
  if [ -d "ios/TempProject.xcworkspace" ]; then
    mv ios/TempProject.xcworkspace ios/Dailer.xcworkspace
  fi
  if [ -d "ios/TempProjectTests" ]; then
    mv ios/TempProjectTests ios/DailerTests
  fi
else
  echo "✅ iOS folder already exists. Skipping..."
fi

# Check if Android folder exists in the current project
if [ ! -d "android" ]; then
  echo "🤖 Copying Android folder..."
  cp -r "$TEMP_DIR/android" ./
  
  # Update Android project name
  echo "🔧 Configuring Android project name..."
  find android -type f -name "*.gradle" -exec sed -i '' 's/TempProject/Dailer/g' {} +
  find android -type f -name "*.xml" -exec sed -i '' 's/TempProject/Dailer/g' {} +
  find android -type f -name "*.java" -exec sed -i '' 's/TempProject/Dailer/g' {} +
  
  # Update package name in Android
  sed -i '' 's/com.tempproject/com.anonymous.Dailer/g' android/app/build.gradle
  sed -i '' 's/com.tempproject/com.anonymous.Dailer/g' android/app/src/main/AndroidManifest.xml
else
  echo "✅ Android folder already exists. Skipping..."
fi

# Clean up
echo "🧹 Cleaning up temporary files..."
rm -rf "$TEMP_DIR"

echo "✅ Native setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Install dependencies: npm install"
echo "2. For iOS: cd ios && pod install && cd .."
echo "3. Link vector icons: npx react-native-asset"
echo "4. Run the app: npm run ios or npm run android"

