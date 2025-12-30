const React = require('react');

const createIconMock = (name) => {
  return ({ ...props }) => React.createElement(name, props);
};

module.exports = {
  Ionicons: createIconMock('Ionicons'),
  MaterialIcons: createIconMock('MaterialIcons'),
  FontAwesome: createIconMock('FontAwesome'),
  MaterialCommunityIcons: createIconMock('MaterialCommunityIcons'),
};
