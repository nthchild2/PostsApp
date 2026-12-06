// Metro builds the themes in tokens/ into src/theme/generated/ when it starts,
// and rebuilds them whenever a token file changes. See docs/THEMING.md §5.
const { getDefaultConfig } = require('expo/metro-config');
const { withDtcgReactNative } = require('dtcg-react-native/metro');

module.exports = withDtcgReactNative(getDefaultConfig(__dirname));
