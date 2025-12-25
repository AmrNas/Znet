const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Add resolver to handle socket.io-client .node.js files
config.resolver.sourceExts = [...config.resolver.sourceExts, 'cjs'];

// Resolve react-native-pager-view to stub on web
const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web' && moduleName === 'react-native-pager-view') {
    return {
      filePath: path.resolve(__dirname, 'web/react-native-pager-view-stub.js'),
      type: 'sourceFile',
    };
  }
  
  // Fix for socket.io-client / engine.io-client - resolve .node.js files to .js version
  // This is needed because React Native doesn't support Node.js specific files
  if (moduleName && moduleName.includes('.node.js')) {
    // Return the .js version instead for React Native
    const jsVersion = moduleName.replace(/\.node\.js/g, '.js');
    try {
      if (originalResolveRequest) {
        const result = originalResolveRequest(context, jsVersion, platform);
        if (result) return result;
      }
    } catch (e) {
      // Continue to default resolution - let Metro handle it
    }
  }
  
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};
  
module.exports = config;