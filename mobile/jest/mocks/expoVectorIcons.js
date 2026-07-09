/**
 * Jest stub for `@expo/vector-icons`.
 *
 * The real package is resolved by Metro at runtime but is not present in
 * node_modules for the jest resolver. Icons are purely presentational, so we
 * render a lightweight `<Text>` placeholder for any icon set (Ionicons,
 * MaterialIcons, ...) accessed off the module.
 */
const React = require('react');
const { Text } = require('react-native');

function makeIcon(name) {
  const Icon = (props) => React.createElement(Text, { ...props, testID: props.testID }, null);
  Icon.displayName = name;
  return Icon;
}

// Any icon-set name (Ionicons, MaterialCommunityIcons, ...) resolves to a stub.
module.exports = new Proxy(
  {},
  {
    get: (_target, prop) => {
      if (prop === '__esModule') return true;
      return makeIcon(String(prop));
    },
  }
);
